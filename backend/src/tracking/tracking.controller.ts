import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { TrackingService } from './tracking.service';
import { CreateTrackingDto } from './dto/create-tracking.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

interface AuthenticatedRequest {
  user: { userId: string; email: string; role: Role };
}

@Controller('shipments/:id/tracking')
@UseGuards(JwtAuthGuard)
export class TrackingController {
  constructor(private readonly trackingService: TrackingService) {}

  @Post()
  create(
    @Request() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() createTrackingDto: CreateTrackingDto,
  ) {
    return this.trackingService.create(
      id,
      createTrackingDto,
      req.user.userId,
      req.user.role,
    );
  }

  @Get()
  findAll(@Request() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.trackingService.findAll(id, req.user.userId, req.user.role);
  }
}
