import { IsString, IsNotEmpty, IsDateString, IsObject } from 'class-validator';

export class CreateShipmentDto {
  @IsString()
  @IsNotEmpty()
  origin: string;

  @IsString()
  @IsNotEmpty()
  destination: string;

  @IsObject()
  @IsNotEmpty()
  cargoDetails: Record<string, unknown>;

  @IsDateString()
  @IsNotEmpty()
  preferredDate: string;
}
