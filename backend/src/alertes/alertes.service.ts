import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AlertesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string) {
    return this.prisma.alerte.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
  }

  async marquerLue(id: string, userId: string) {
    return this.prisma.alerte.updateMany({
      where: { id, userId },
      data: { lue: true },
    });
  }

  async marquerToutesLues(userId: string) {
    return this.prisma.alerte.updateMany({
      where: { userId, lue: false },
      data: { lue: true },
    });
  }

  async countNonLues(userId: string): Promise<number> {
    return this.prisma.alerte.count({ where: { userId, lue: false } });
  }
}
