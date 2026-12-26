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
import { QuotesService } from './quotes.service';
import { CreateQuoteDto } from './dto/create-quote.dto';
import { UpdateQuoteStatusDto } from './dto/update-quote-status.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

interface AuthenticatedRequest {
  user: { userId: string; email: string; role: Role };
}

@Controller('quotes')
@UseGuards(JwtAuthGuard)
export class QuotesController {
  constructor(private readonly quotesService: QuotesService) {}

  @Post()
  create(
    @Request() req: AuthenticatedRequest,
    @Body() createQuoteDto: CreateQuoteDto,
  ) {
    if (req.user.role !== Role.FORWARDER) {
      throw new ForbiddenException('Only forwarders can submit quotes');
    }
    return this.quotesService.create(createQuoteDto, req.user.userId);
  }

  @Get('request/:requestId')
  findAllByRequest(
    @Request() req: AuthenticatedRequest,
    @Param('requestId') requestId: string,
  ) {
    return this.quotesService.findAllByRequest(
      requestId,
      req.user.userId,
      req.user.role,
    );
  }

  @Patch(':id/status')
  updateStatus(
    @Request() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() updateQuoteStatusDto: UpdateQuoteStatusDto,
  ) {
    if (req.user.role !== Role.SHIPPER) {
      throw new ForbiddenException(
        'Only shippers can accept or decline quotes',
      );
    }
    return this.quotesService.updateStatus(
      id,
      updateQuoteStatusDto,
      req.user.userId,
    );
  }
}
