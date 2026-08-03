import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { SupabaseGuard, SupabaseUser } from '../auth/supabase.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { IrrigationService } from './irrigation.service';
import { CreateIrrigationDto } from './dto/create-irrigation.dto';

@ApiTags('Irrigation')
@ApiBearerAuth()
@UseGuards(SupabaseGuard)
@Controller('irrigation')
export class IrrigationController {
  constructor(private readonly service: IrrigationService) {}

  @Get('parcelle/:parcelleId')
  @ApiOperation({ summary: 'Historique irrigation d\'une parcelle' })
  findByParcelle(
    @Param('parcelleId') parcelleId: string,
    @CurrentUser() user: SupabaseUser,
  ) {
    return this.service.findByParcelle(parcelleId, user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Enregistrer une session d\'irrigation' })
  create(@Body() dto: CreateIrrigationDto, @CurrentUser() user: SupabaseUser) {
    return this.service.create(user.id, dto);
  }
}
