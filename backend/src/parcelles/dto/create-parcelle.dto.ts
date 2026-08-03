import { IsString, IsOptional, IsNumber, IsBoolean, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateParcelleDto {
  @ApiProperty({ example: 'Parcelle A1' })
  @IsString()
  @MinLength(1)
  nom: string;

  @ApiPropertyOptional({ example: 2.5 })
  @IsOptional()
  @IsNumber()
  superficieHectares?: number;

  @ApiPropertyOptional({ example: 'Manioc' })
  @IsOptional()
  @IsString()
  culturePrincipale?: string;

  @ApiPropertyOptional({ example: -4.2634 })
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiPropertyOptional({ example: 15.2832 })
  @IsOptional()
  @IsNumber()
  longitude?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateParcelleDto extends CreateParcelleDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  actif?: boolean;
}
