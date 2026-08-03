import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { IaService } from '../ia/ia.service';
import { CreateDiagnosticDto } from './dto/create-diagnostic.dto';

@Injectable()
export class DiagnosticsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ia: IaService,
    private readonly config: ConfigService,
  ) {}

  async findByParcelle(parcelleId: string, userId: string) {
    return this.prisma.diagnosticPlante.findMany({
      where: { parcelleId, userId },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });
  }

  async create(userId: string, dto: CreateDiagnosticDto) {
    // 1. Upload image sur Supabase Storage via IaService
    const imageUrl = await this.ia.uploaderImage(dto.imageBase64, userId);

    // 2. Analyse IA — détection maladie
    const detection = await this.ia.detecterMaladie(dto.imageBase64, dto.cultureConcernee);

    // 3. Sauvegarde
    const diagnostic = await this.prisma.diagnosticPlante.create({
      data: {
        parcelleId: dto.parcelleId,
        userId,
        imageUrl,
        partiePlante: dto.partiePlante,
        cultureConcernee: dto.cultureConcernee,
        notes: dto.notes,
        sourceAnalyse: 'cloud',
        syncStatus: 'synced',
        // Résultats IA
        maladieDetectee: detection.maladie,
        maladieNomLocal: detection.maladieNomLocal,
        scoreConfiance: detection.confiance,
        niveauGravite: detection.gravite,
        traitementRecommande: detection.traitement,
      },
    });

    // 4. Alerte si maladie détectée avec gravité élevée
    if (detection.maladie && detection.gravite !== 'sain' && detection.confiance > 60) {
      await this.prisma.alerte.create({
        data: {
          userId,
          parcelleId: dto.parcelleId,
          typeAlerte: 'maladie_detectee',
          titre: `${detection.maladie} détecté${detection.gravite === 'critique' ? ' — URGENT' : ''}`,
          message: `Confiance : ${detection.confiance}% · ${detection.traitement ?? 'Consulter un agronome'}`,
          niveau: detection.gravite === 'critique' ? 'critical' : 'warning',
        },
      });
    }

    return diagnostic;
  }
}
