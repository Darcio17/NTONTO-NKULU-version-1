import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateParcelleDto, UpdateParcelleDto } from './dto/create-parcelle.dto';

@Injectable()
export class ParcellesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string) {
    return this.prisma.parcelle.findMany({
      where: { userId, actif: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    const parcelle = await this.prisma.parcelle.findFirst({
      where: { id, userId },
    });
    if (!parcelle) throw new NotFoundException('Parcelle introuvable');
    return parcelle;
  }

  async create(userId: string, dto: CreateParcelleDto) {
    return this.prisma.parcelle.create({
      data: { ...dto, userId },
    });
  }

  async update(id: string, userId: string, dto: UpdateParcelleDto) {
    await this.findOne(id, userId);
    return this.prisma.parcelle.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId);
    return this.prisma.parcelle.update({
      where: { id },
      data: { actif: false },
    });
  }
}
