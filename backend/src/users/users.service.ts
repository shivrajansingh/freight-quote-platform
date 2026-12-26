import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, Role, Status, User } from '@prisma/client';
import { UpdateProfileDto } from './dto/update-profile.dto';

const publicUserOmit = { passwordHash: true } as const;

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  findOne(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      omit: publicUserOmit,
    });
  }

  create(data: Prisma.UserCreateInput): Promise<User> {
    return this.prisma.user.create({
      data,
    });
  }

  async updateProfile(id: string, data: UpdateProfileDto) {
    await this.ensureExists(id);
    return this.prisma.user.update({
      where: { id },
      data,
      omit: publicUserOmit,
    });
  }

  findAll(params: { role?: Role; status?: Status }) {
    const { role, status } = params;
    return this.prisma.user.findMany({
      where: { role, status },
      omit: publicUserOmit,
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: string, status: Status) {
    await this.ensureExists(id);
    return this.prisma.user.update({
      where: { id },
      data: { status },
      omit: publicUserOmit,
    });
  }

  private async ensureExists(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
  }
}
