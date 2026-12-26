import { IsIn } from 'class-validator';
import { QuoteStatus } from '@prisma/client';

export const DECISION_STATUSES = [
  QuoteStatus.ACCEPTED,
  QuoteStatus.DECLINED,
] as const;

export class UpdateQuoteStatusDto {
  @IsIn(DECISION_STATUSES, {
    message: 'status must be either ACCEPTED or DECLINED',
  })
  status: (typeof DECISION_STATUSES)[number];
}
