import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { IaService } from '../ia/ia.service';
import { CreateIrrigationDto } from './dto/create-irrigation.dto';

@Injectable()
export class IrrigationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ia: IaService,
  ) {}

  async findByParcelle(parcelleId: string, userId: string) {
    return this.prisma.sessionIrrigation.findMany({
      where: { parcelleId, userId },
      orderBy: { dateIrrigation: 'desc' },
      take: 15,
    });
  }

  async create(userId: string, dto: CreateIrrigationDto) {
    // Calcul recommandation IA
    const reco = await this.ia.recommanderIrrigation({
      humiditePct: dto.humiditeAvantPct,
      temperatureAir: dto.temperatureAir,
      typeSol: dto.typeSol,
    });

    const session = await this.prisma.sessionIrrigation.create({
      data: {
        ...dto,
        userId,
        commandeIot: dto.commandeIot ?? false,
        statut: 'terminé',
        syncStatus: 'synced',
        recommandationVolumeLitres: reco.volumeLitres,
        scoreUrgence: reco.urgence,
        recommandationProchainDate: reco.prochainDate,
      },
    });

    // Alerte si urgence critique
    if (reco.urgence > 80) {
      await this.prisma.alerte.create({
        data: {
          userId,
          parcelleId: dto.parcelleId,
          typeAlerte: 'irrigation_urgente',
          titre: 'Irrigation urgente requise',
          message: `Humidité ${dto.humiditeAvantPct ?? '?'}% — Score urgence ${reco.urgence}/100`,
          niveau: 'critical',
        },
      });
    }

    return session;
  }
}
