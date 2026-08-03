import {
  Controller, Get, Post, Put, Delete,
  Body, Param, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { SupabaseGuard, SupabaseUser } from '../auth/supabase.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { ParcellesService } from './parcelles.service';
import { CreateParcelleDto, UpdateParcelleDto } from './dto/create-parcelle.dto';

@ApiTags('Parcelles')
@ApiBearerAuth()
@UseGuards(SupabaseGuard)
@Controller('parcelles')
export class ParcellesController {
  constructor(private readonly service: ParcellesService) {}

  @Get()
  @ApiOperation({ summary: 'Lister mes parcelles' })
  findAll(@CurrentUser() user: SupabaseUser) {
    return this.service.findAll(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Détail d\'une parcelle' })
  findOne(@Param('id') id: string, @CurrentUser() user: SupabaseUser) {
    return this.service.findOne(id, user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Créer une parcelle' })
  create(@Body() dto: CreateParcelleDto, @CurrentUser() user: SupabaseUser) {
    return this.service.create(user.id, dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Modifier une parcelle' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateParcelleDto,
    @CurrentUser() user: SupabaseUser,
  ) {
    return this.service.update(id, user.id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Archiver une parcelle' })
  remove(@Param('id') id: string, @CurrentUser() user: SupabaseUser) {
    return this.service.remove(id, user.id);
  }
}
