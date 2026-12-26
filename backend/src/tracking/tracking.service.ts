import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTrackingDto } from './dto/create-tracking.dto';

@Injectable()
export class TrackingService {
  constructor(private prisma: PrismaService) {}

  async create(
    shipmentId: string,
    createTrackingDto: CreateTrackingDto,
    userId: string,
    role: Role,
  ) {
    const shipment = await this.prisma.shipment.findUnique({
      where: { id: shipmentId },
    });

    if (!shipment) {
      throw new NotFoundException('Shipment not found');
    }

    if (role !== Role.ADMIN && shipment.forwarderId !== userId) {
      throw new ForbiddenException(
        'Only the assigned forwarder or an admin can add tracking updates',
      );
    }

    const [trackingUpdate] = await this.prisma.$transaction([
      this.prisma.trackingUpdate.create({
        data: {
          shipmentId,
          status: createTrackingDto.status,
          location: createTrackingDto.location,
          notes: createTrackingDto.notes,
        },
      }),
      this.prisma.shipment.update({
        where: { id: shipmentId },
        data: { currentStatus: createTrackingDto.status },
      }),
    ]);

    return trackingUpdate;
  }

  async findAll(shipmentId: string, userId: string, role: Role) {
    const shipment = await this.prisma.shipment.findUnique({
      where: { id: shipmentId },
    });

    if (!shipment) {
      throw new NotFoundException('Shipment not found');
    }

    if (
      role !== Role.ADMIN &&
      shipment.shipperId !== userId &&
      shipment.forwarderId !== userId
    ) {
      throw new ForbiddenException(
        'You do not have access to this shipment tracking history',
      );
    }

    return this.prisma.trackingUpdate.findMany({
      where: { shipmentId },
      orderBy: { timestamp: 'desc' },
    });
  }
}
