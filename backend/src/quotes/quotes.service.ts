import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, QuoteStatus, RequestStatus, Role } from '@prisma/client';
import { CreateQuoteDto } from './dto/create-quote.dto';
import { UpdateQuoteStatusDto } from './dto/update-quote-status.dto';
import { PrismaService } from '../prisma/prisma.service';

const QUOTABLE_REQUEST_STATUSES: RequestStatus[] = [
  RequestStatus.OPEN,
  RequestStatus.QUOTED,
];

const forwarderSelect = {
  id: true,
  name: true,
  companyName: true,
} as const;

@Injectable()
export class QuotesService {
  constructor(private prisma: PrismaService) {}

  async create(createQuoteDto: CreateQuoteDto, forwarderId: string) {
    const { requestId, price, currency, transitTime, validUntil } =
      createQuoteDto;

    const request = await this.prisma.shipmentRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException('Shipment request not found');
    }

    if (!QUOTABLE_REQUEST_STATUSES.includes(request.status)) {
      throw new BadRequestException(
        'This request is no longer accepting quotes',
      );
    }

    if (new Date(validUntil).getTime() <= Date.now()) {
      throw new BadRequestException('validUntil must be a future date');
    }

    const existingQuote = await this.prisma.quote.findFirst({
      where: {
        requestId,
        forwarderId,
        status: QuoteStatus.OPEN,
      },
    });

    if (existingQuote) {
      throw new BadRequestException(
        'You already have an open quote for this request',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const quote = await tx.quote.create({
        data: {
          requestId,
          forwarderId,
          price,
          currency: currency ?? 'USD',
          transitTime,
          validUntil: new Date(validUntil),
        },
        include: { forwarder: { select: forwarderSelect } },
      });

      if (request.status === RequestStatus.OPEN) {
        await tx.shipmentRequest.update({
          where: { id: requestId },
          data: { status: RequestStatus.QUOTED },
        });
      }

      return quote;
    });
  }

  async findAllByRequest(requestId: string, userId: string, role: Role) {
    const request = await this.prisma.shipmentRequest.findUnique({
      where: { id: requestId },
      select: { id: true, shipperId: true },
    });

    if (!request) {
      throw new NotFoundException('Shipment request not found');
    }

    if (role === Role.SHIPPER && request.shipperId !== userId) {
      throw new ForbiddenException('You do not have access to these quotes');
    }

    const where: Prisma.QuoteWhereInput = { requestId };
    if (role === Role.FORWARDER) {
      where.forwarderId = userId;
    }

    return this.prisma.quote.findMany({
      where,
      include: { forwarder: { select: forwarderSelect } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(
    id: string,
    updateQuoteStatusDto: UpdateQuoteStatusDto,
    userId: string,
  ) {
    const { status } = updateQuoteStatusDto;
    const quote = await this.prisma.quote.findUnique({
      where: { id },
      include: { request: true },
    });

    if (!quote) {
      throw new NotFoundException('Quote not found');
    }

    if (quote.request.shipperId !== userId) {
      throw new ForbiddenException(
        'Only the shipper who owns the request can respond to this quote',
      );
    }

    if (quote.status !== QuoteStatus.OPEN) {
      throw new BadRequestException(
        `This quote has already been ${quote.status.toLowerCase()}`,
      );
    }

    if (new Date(quote.validUntil).getTime() <= Date.now()) {
      await this.prisma.quote.update({
        where: { id },
        data: { status: QuoteStatus.EXPIRED },
      });
      throw new BadRequestException('This quote has expired');
    }

    if (status === QuoteStatus.DECLINED) {
      return this.prisma.quote.update({
        where: { id },
        data: { status: QuoteStatus.DECLINED },
      });
    }

    if (!QUOTABLE_REQUEST_STATUSES.includes(quote.request.status)) {
      throw new BadRequestException(
        'This request is no longer open for quote acceptance',
      );
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
        const updatedQuote = await tx.quote.update({
          where: { id },
          data: { status: QuoteStatus.ACCEPTED },
        });

        await tx.shipmentRequest.update({
          where: { id: quote.requestId },
          data: { status: RequestStatus.BOOKED },
        });

        await tx.quote.updateMany({
          where: {
            requestId: quote.requestId,
            id: { not: id },
            status: QuoteStatus.OPEN,
          },
          data: { status: QuoteStatus.DECLINED },
        });

        const shipment = await tx.shipment.create({
          data: {
            requestId: quote.requestId,
            quoteId: quote.id,
            shipperId: quote.request.shipperId,
            forwarderId: quote.forwarderId,
            currentStatus: 'BOOKED',
          },
        });

        return { ...updatedQuote, shipmentId: shipment.id };
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new BadRequestException('This request has already been booked');
      }
      throw error;
    }
  }
}
