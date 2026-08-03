import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { SupabaseGuard } from '../auth/supabase.guard';
import { IaService } from './ia.service';

class TestFertiliteDto {
  @ApiPropertyOptional() @IsOptional() @IsNumber() azoteN?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() phosphoreP?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() potassiumK?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() ph?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() humiditePct?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() temperatureSol?: number;
}

class TestDetectionDto {
  @ApiPropertyOptional() @IsOptional() @IsString() imageBase64?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() culture?: string;
}

// Endpoints de test directs (utiles pendant le développement)
@ApiTags('IA — Tests')
@ApiBearerAuth()
@UseGuards(SupabaseGuard)
@Controller('ia')
export class IaController {
  constructor(private readonly ia: IaService) {}

  @Post('fertilite')
  @ApiOperation({ summary: 'Tester l\'analyse de fertilité' })
  analyserFertilite(@Body() dto: TestFertiliteDto) {
    return this.ia.analyserFertilite(dto);
  }

  @Post('detection')
  @ApiOperation({ summary: 'Tester la détection de maladie' })
  detecterMaladie(@Body() dto: TestDetectionDto) {
    return this.ia.detecterMaladie(dto.imageBase64 ?? '', dto.culture);
  }
}
