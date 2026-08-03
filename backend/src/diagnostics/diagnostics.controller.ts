import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { SupabaseGuard, SupabaseUser } from '../auth/supabase.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { DiagnosticsService } from './diagnostics.service';
import { CreateDiagnosticDto } from './dto/create-diagnostic.dto';

@ApiTags('Diagnostics')
@ApiBearerAuth()
@UseGuards(SupabaseGuard)
@Controller('diagnostics')
export class DiagnosticsController {
  constructor(private readonly service: DiagnosticsService) {}

  @Get('parcelle/:parcelleId')
  @ApiOperation({ summary: 'Historique des diagnostics d\'une parcelle' })
  findByParcelle(
    @Param('parcelleId') parcelleId: string,
    @CurrentUser() user: SupabaseUser,
  ) {
    return this.service.findByParcelle(parcelleId, user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Analyser une photo de plante (détection maladie IA)' })
  create(@Body() dto: CreateDiagnosticDto, @CurrentUser() user: SupabaseUser) {
    return this.service.create(user.id, dto);
  }
}
