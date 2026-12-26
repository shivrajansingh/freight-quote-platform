import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  Patch,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { Role, Status } from '@prisma/client';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';

interface AuthenticatedRequest {
  user: { userId: string; email: string; role: Role };
}

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getProfile(@Request() req: AuthenticatedRequest) {
    const user = await this.usersService.findById(req.user.userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  @UseGuards(JwtAuthGuard)
  @Patch('me')
  async updateProfile(
    @Request() req: AuthenticatedRequest,
    @Body() body: UpdateProfileDto,
  ) {
    return this.usersService.updateProfile(req.user.userId, body);
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin')
  async findAll(
    @Request() req: AuthenticatedRequest,
    @Query('role') role?: string,
    @Query('status') status?: string,
  ) {
    this.assertAdmin(req);

    if (role && !Object.values(Role).includes(role as Role)) {
      throw new BadRequestException(
        `role must be one of: ${Object.values(Role).join(', ')}`,
      );
    }
    if (status && !Object.values(Status).includes(status as Status)) {
      throw new BadRequestException(
        `status must be one of: ${Object.values(Status).join(', ')}`,
      );
    }

    return this.usersService.findAll({
      role: role as Role | undefined,
      status: status as Status | undefined,
    });
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/:id/status')
  async updateStatus(
    @Request() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() body: UpdateUserStatusDto,
  ) {
    this.assertAdmin(req);

    if (id === req.user.userId && body.status !== Status.ACTIVE) {
      throw new BadRequestException('You cannot deactivate your own account');
    }

    return this.usersService.updateStatus(id, body.status);
  }

  private assertAdmin(req: AuthenticatedRequest) {
    if (req.user.role !== Role.ADMIN) {
      throw new ForbiddenException('Admin access required');
    }
  }
}
