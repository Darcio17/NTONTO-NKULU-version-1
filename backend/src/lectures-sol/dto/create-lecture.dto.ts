import { IsString, IsOptional, IsNumber, IsEnum, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateLectureDto {
  @ApiProperty()
  @IsString()
  parcelleId: string;

  @ApiPropertyOptional({ description: 'Azote en mg/kg', example: 45.2 })
  @IsOptional() @IsNumber() @Min(0)
  azoteN?: number;

  @ApiPropertyOptional({ description: 'Phosphore en mg/kg', example: 23.1 })
  @IsOptional() @IsNumber() @Min(0)
  phosphoreP?: number;

  @ApiPropertyOptional({ description: 'Potassium en mg/kg', example: 180.5 })
  @IsOptional() @IsNumber() @Min(0)
  potassiumK?: number;

  @ApiPropertyOptional({ description: 'pH du sol (0-14)', example: 6.5 })
  @IsOptional() @IsNumber() @Min(0) @Max(14)
  ph?: number;

  @ApiPropertyOptional({ description: 'Humidité sol en %', example: 68 })
  @IsOptional() @IsNumber() @Min(0) @Max(100)
  humiditePct?: number;

  @ApiPropertyOptional({ description: 'Température sol en °C', example: 28.5 })
  @IsOptional() @IsNumber()
  temperatureSol?: number;

  @ApiPropertyOptional({ description: 'Conductivité en dS/m', example: 0.8 })
  @IsOptional() @IsNumber() @Min(0)
  conductiviteEc?: number;

  @ApiPropertyOptional({ enum: ['manuel', 'capteur_iot', 'importé'], default: 'manuel' })
  @IsOptional()
  @IsEnum(['manuel', 'capteur_iot', 'importé'])
  source?: string;

  @ApiPropertyOptional({ description: 'ID du capteur ESP32/Arduino' })
  @IsOptional() @IsString()
  appareilId?: string;

  @ApiPropertyOptional()
  @IsOptional() @IsString()
  notes?: string;
}
