import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, QuoteStatus, RequestStatus, Role } from '@prisma/client';
import { CreateShipmentDto } from './dto/create-shipment.dto';
import { PrismaService } from '../prisma/prisma.service';

const QUOTABLE_STATUSES: RequestStatus[] = [
  RequestStatus.OPEN,
  RequestStatus.QUOTED,
];

const publicUserSelect = {
  id: true,
  name: true,
  companyName: true,
} as const;

@Injectable()
export class ShipmentsService {
  constructor(private prisma: PrismaService) {}

  async create(createShipmentDto: CreateShipmentDto, userId: string) {
    return this.prisma.shipmentRequest.create({
      data: {
        origin: createShipmentDto.origin,
        destination: createShipmentDto.destination,
        cargoDetails: createShipmentDto.cargoDetails as Prisma.InputJsonValue,
        preferredDate: new Date(createShipmentDto.preferredDate),
        shipperId: userId,
      },
    });
  }

  async findAll(userId: string, role: Role) {
    if (role === Role.SHIPPER) {
      return this.prisma.shipmentRequest.findMany({
        where: { shipperId: userId },
        include: {
          shipper: { select: publicUserSelect },
          _count: { select: { quotes: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    if (role === Role.FORWARDER) {
      return this.prisma.shipmentRequest.findMany({
        where: { status: { in: QUOTABLE_STATUSES } },
        include: {
          shipper: { select: publicUserSelect },
          _count: { select: { quotes: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    if (role === Role.ADMIN) {
      return this.prisma.shipmentRequest.findMany({
        include: {
          shipper: { select: publicUserSelect },
          _count: { select: { quotes: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    return [];
  }

  async findOne(id: string, userId: string, role: Role) {
    const request = await this.prisma.shipmentRequest.findUnique({
      where: { id },
      include: {
        shipper: { select: publicUserSelect },
        quotes: {
          include: { forwarder: { select: publicUserSelect } },
          orderBy: { createdAt: 'desc' },
        },
        shipment: {
          include: {
            forwarder: { select: publicUserSelect },
          },
        },
      },
    });

    if (!request) {
      throw new NotFoundException('Shipment request not found');
    }

    const isOwner = request.shipperId === userId;
    const hasQuoted = request.quotes.some(
      (quote) => quote.forwarderId === userId,
    );
    const isQuotableForwarder =
      role === Role.FORWARDER && QUOTABLE_STATUSES.includes(request.status);

    if (role !== Role.ADMIN && !isOwner && !hasQuoted && !isQuotableForwarder) {
      throw new ForbiddenException('You do not have access to this request');
    }

    if (role === Role.FORWARDER) {
      return {
        ...request,
        quotes: request.quotes.filter((quote) => quote.forwarderId === userId),
      };
    }

    return request;
  }

  async cancel(id: string, userId: string) {
    const request = await this.prisma.shipmentRequest.findUnique({
      where: { id },
    });

    if (!request) {
      throw new NotFoundException('Shipment request not found');
    }

    if (request.shipperId !== userId) {
      throw new ForbiddenException('You can only cancel your own requests');
    }

    if (!QUOTABLE_STATUSES.includes(request.status)) {
      throw new BadRequestException(
        'Only open or quoted requests can be cancelled',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.quote.updateMany({
        where: { requestId: id, status: QuoteStatus.OPEN },
        data: { status: QuoteStatus.DECLINED },
      });

      return tx.shipmentRequest.update({
        where: { id },
        data: { status: RequestStatus.CANCELLED },
      });
    });
  }
}
