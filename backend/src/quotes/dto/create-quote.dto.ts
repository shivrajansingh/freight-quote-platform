import { Type } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';

export const SUPPORTED_CURRENCIES = ['USD', 'EUR', 'GBP'] as const;

export class CreateQuoteDto {
  @IsString()
  @IsNotEmpty()
  requestId: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  price: number;

  @IsOptional()
  @IsString()
  @IsIn(SUPPORTED_CURRENCIES, {
    message: `currency must be one of: ${SUPPORTED_CURRENCIES.join(', ')}`,
  })
  currency?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  transitTime?: string;

  @IsDateString()
  @IsNotEmpty()
  validUntil: string;
}
