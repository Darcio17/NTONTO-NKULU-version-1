import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { IaService } from '../ia/ia.service';
import { CreateLectureDto } from './dto/create-lecture.dto';

@Injectable()
export class LecturesSolService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ia: IaService,
  ) {}

  async findByParcelle(parcelleId: string, userId: string) {
    return this.prisma.lectureSol.findMany({
      where: { parcelleId, userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
  }

  async findDerniere(parcelleId: string, userId: string) {
    return this.prisma.lectureSol.findFirst({
      where: { parcelleId, userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(userId: string, dto: CreateLectureDto) {
    // 1. Analyse IA de la fertilité
    const analyse = await this.ia.analyserFertilite({
      azoteN: dto.azoteN,
      phosphoreP: dto.phosphoreP,
      potassiumK: dto.potassiumK,
      ph: dto.ph,
      humiditePct: dto.humiditePct,
      temperatureSol: dto.temperatureSol,
      conductiviteEc: dto.conductiviteEc,
    });

    // 2. Sauvegarde avec les résultats IA
    const lecture = await this.prisma.lectureSol.create({
      data: {
        ...dto,
        userId,
        source: dto.source ?? 'manuel',
        syncStatus: 'synced',
        // Résultats IA
        scoreFertilite: analyse.score,
        classification: analyse.classification,
        culturesRecommandees: analyse.culturesRecommandees,
        engraisRecommande: analyse.engraisRecommande,
        dosageEngrais: analyse.dosageEngrais,
      },
    });

    // 3. Créer une alerte si sol pauvre ou pH critique
    if (analyse.classification === 'pauvre' || (dto.ph && dto.ph < 5.0)) {
      await this.prisma.alerte.create({
        data: {
          userId,
          parcelleId: dto.parcelleId,
          typeAlerte: analyse.classification === 'pauvre' ? 'fertilite_faible' : 'sol_acide',
          titre: analyse.classification === 'pauvre'
            ? 'Fertilité faible détectée'
            : `pH acide critique (${dto.ph})`,
          message: analyse.classification === 'pauvre'
            ? `Score NPK : ${analyse.score}% — ${analyse.engraisRecommande ?? 'Apport urgent recommandé'}`
            : `pH ${dto.ph} — Chaulage recommandé (2 t/ha)`,
          niveau: 'warning',
        },
      });
    }

    return lecture;
  }
}
