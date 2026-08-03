import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { SupabaseGuard, SupabaseUser } from '../auth/supabase.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { LecturesSolService } from './lectures-sol.service';
import { CreateLectureDto } from './dto/create-lecture.dto';

@ApiTags('Lectures Sol')
@ApiBearerAuth()
@UseGuards(SupabaseGuard)
@Controller('lectures-sol')
export class LecturesSolController {
  constructor(private readonly service: LecturesSolService) {}

  @Get('parcelle/:parcelleId')
  @ApiOperation({ summary: 'Historique des lectures d\'une parcelle' })
  findByParcelle(
    @Param('parcelleId') parcelleId: string,
    @CurrentUser() user: SupabaseUser,
  ) {
    return this.service.findByParcelle(parcelleId, user.id);
  }

  @Get('parcelle/:parcelleId/derniere')
  @ApiOperation({ summary: 'Dernière lecture d\'une parcelle' })
  findDerniere(
    @Param('parcelleId') parcelleId: string,
    @CurrentUser() user: SupabaseUser,
  ) {
    return this.service.findDerniere(parcelleId, user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Enregistrer une lecture sol (analyse IA automatique)' })
  create(@Body() dto: CreateLectureDto, @CurrentUser() user: SupabaseUser) {
    return this.service.create(user.id, dto);
  }
}
