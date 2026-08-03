import { IsString, IsOptional, IsNumber, IsBoolean, IsEnum, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateIrrigationDto {
  @ApiProperty()
  @IsString()
  parcelleId: string;

  @ApiPropertyOptional({ example: 42 })
  @IsOptional() @IsNumber() @Min(0) @Max(100)
  humiditeAvantPct?: number;

  @ApiPropertyOptional({ example: 75 })
  @IsOptional() @IsNumber() @Min(0) @Max(100)
  humiditeApresPct?: number;

  @ApiPropertyOptional({ example: 120 })
  @IsOptional() @IsNumber() @Min(0)
  volumeEauLitres?: number;

  @ApiPropertyOptional({ example: 30 })
  @IsOptional() @IsNumber() @Min(0)
  dureeMinutes?: number;

  @ApiPropertyOptional({ example: 28.5 })
  @IsOptional() @IsNumber()
  temperatureAir?: number;

  @ApiPropertyOptional({ example: 'Argileux' })
  @IsOptional() @IsString()
  typeSol?: string;

  @ApiPropertyOptional({ enum: ['goutte-à-goutte', 'aspersion', 'manuel'] })
  @IsOptional()
  @IsEnum(['goutte-à-goutte', 'aspersion', 'manuel'])
  methodeArrosage?: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional() @IsBoolean()
  commandeIot?: boolean;

  @ApiPropertyOptional()
  @IsOptional() @IsString()
  notes?: string;
}
