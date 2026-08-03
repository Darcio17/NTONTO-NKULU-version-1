import { Controller, Get, Patch, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { SupabaseGuard, SupabaseUser } from '../auth/supabase.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { AlertesService } from './alertes.service';

@ApiTags('Alertes')
@ApiBearerAuth()
@UseGuards(SupabaseGuard)
@Controller('alertes')
export class AlertesController {
  constructor(private readonly service: AlertesService) {}

  @Get()
  @ApiOperation({ summary: 'Mes alertes (20 dernières)' })
  findAll(@CurrentUser() user: SupabaseUser) {
    return this.service.findAll(user.id);
  }

  @Get('count')
  @ApiOperation({ summary: 'Nombre d\'alertes non lues' })
  async count(@CurrentUser() user: SupabaseUser) {
    const count = await this.service.countNonLues(user.id);
    return { count };
  }

  @Patch(':id/lue')
  @ApiOperation({ summary: 'Marquer une alerte comme lue' })
  marquerLue(@Param('id') id: string, @CurrentUser() user: SupabaseUser) {
    return this.service.marquerLue(id, user.id);
  }

  @Patch('tout-lire')
  @ApiOperation({ summary: 'Marquer toutes les alertes comme lues' })
  marquerToutesLues(@CurrentUser() user: SupabaseUser) {
    return this.service.marquerToutesLues(user.id);
  }
}
