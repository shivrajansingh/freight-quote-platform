import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { ShipmentsService } from './shipments.service';
import { CreateShipmentDto } from './dto/create-shipment.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

interface AuthenticatedRequest {
  user: { userId: string; email: string; role: Role };
}

@Controller('shipments')
@UseGuards(JwtAuthGuard)
export class ShipmentsController {
  constructor(private readonly shipmentsService: ShipmentsService) {}

  @Post('requests')
  create(
    @Request() req: AuthenticatedRequest,
    @Body() createShipmentDto: CreateShipmentDto,
  ) {
    if (req.user.role !== Role.SHIPPER) {
      throw new ForbiddenException(
        'Only shippers can create shipment requests',
      );
    }
    return this.shipmentsService.create(createShipmentDto, req.user.userId);
  }

  @Get('requests')
  findAll(@Request() req: AuthenticatedRequest) {
    return this.shipmentsService.findAll(req.user.userId, req.user.role);
  }

  @Get('requests/:id')
  findOne(@Request() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.shipmentsService.findOne(id, req.user.userId, req.user.role);
  }

  @Patch('requests/:id/cancel')
  cancel(@Request() req: AuthenticatedRequest, @Param('id') id: string) {
    if (req.user.role !== Role.SHIPPER) {
      throw new ForbiddenException(
        'Only shippers can cancel shipment requests',
      );
    }
    return this.shipmentsService.cancel(id, req.user.userId);
  }
}
