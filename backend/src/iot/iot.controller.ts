import { Controller, Post, Body, Headers, UnauthorizedException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber } from 'class-validator';
import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { LecturesSolService } from '../lectures-sol/lectures-sol.service';

// Les capteurs ESP32 s'authentifient avec une clé d'appareil
// (pas de JWT Supabase — ils ne sont pas des utilisateurs humains)
class DonneesIotDto {
  @ApiProperty({ description: 'ID de la parcelle à laquelle est rattaché le capteur' })
  @IsString()
  parcelleId: string;

  @ApiProperty({ description: 'ID Supabase de l\'agriculteur propriétaire' })
  @IsString()
  userId: string;

  @ApiProperty({ description: 'ID unique du capteur ESP32' })
  @IsString()
  appareilId: string;

  @ApiPropertyOptional() @IsOptional() @IsNumber() azoteN?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() phosphoreP?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() potassiumK?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() ph?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() humiditePct?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() temperatureSol?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() conductiviteEc?: number;
}

@ApiTags('IoT — Capteurs')
@Controller('iot')
export class IotController {
  constructor(
    private readonly lecturesSol: LecturesSolService,
    private readonly config: ConfigService,
  ) {}

  @Post('sync')
  @ApiOperation({ summary: 'Réception des données d\'un capteur ESP32/Arduino' })
  @ApiHeader({ name: 'x-device-key', description: 'Clé d\'authentification du capteur' })
  async recevoirDonnees(
    @Body() dto: DonneesIotDto,
    @Headers('x-device-key') deviceKey: string,
  ) {
    // Vérification clé capteur (partagée avec l'ESP32 au moment de la configuration)
    const clefAttendue = this.config.get<string>('IOT_DEVICE_KEY');
    if (clefAttendue && deviceKey !== clefAttendue) {
      throw new UnauthorizedException('Clé capteur invalide');
    }

    const lecture = await this.lecturesSol.create(dto.userId, {
      parcelleId: dto.parcelleId,
      appareilId: dto.appareilId,
      source: 'capteur_iot',
      azoteN: dto.azoteN,
      phosphoreP: dto.phosphoreP,
      potassiumK: dto.potassiumK,
      ph: dto.ph,
      humiditePct: dto.humiditePct,
      temperatureSol: dto.temperatureSol,
      conductiviteEc: dto.conductiviteEc,
    });

    return { ok: true, lectureId: lecture.id };
  }
}
