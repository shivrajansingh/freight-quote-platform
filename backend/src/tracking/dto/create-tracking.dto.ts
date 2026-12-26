import { IsString, IsOptional, IsNotEmpty, MaxLength } from 'class-validator';

export class CreateTrackingDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  status: string;

  @IsString()
  @IsOptional()
  @MaxLength(150)
  location?: string;

  @IsString()
  @IsOptional()
  @MaxLength(1000)
  notes?: string;
}
