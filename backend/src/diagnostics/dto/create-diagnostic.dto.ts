import { IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateDiagnosticDto {
  @ApiProperty()
  @IsString()
  parcelleId: string;

  @ApiProperty({ description: 'Image en base64 (JPEG/PNG)' })
  @IsString()
  imageBase64: string;

  @ApiPropertyOptional({ example: 'Manioc' })
  @IsOptional()
  @IsString()
  cultureConcernee?: string;

  @ApiPropertyOptional({ example: 'Feuille' })
  @IsOptional()
  @IsString()
  partiePlante?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}
