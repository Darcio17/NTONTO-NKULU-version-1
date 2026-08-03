import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { IaService } from '../ia/ia.service';
import { CreateDiagnosticDto } from './dto/create-diagnostic.dto';
export declare class DiagnosticsService {
    private readonly prisma;
    private readonly ia;
    private readonly config;
    constructor(prisma: PrismaService, ia: IaService, config: ConfigService);
    findByParcelle(parcelleId: string, userId: string): Promise<{
        id: string;
        userId: string;
        createdAt: Date;
        maladieNomLocal: string | null;
        parcelleId: string;
        notes: string | null;
        syncStatus: string;
        cultureConcernee: string | null;
        partiePlante: string | null;
        imageUrl: string | null;
        imageLocalePath: string | null;
        maladieDetectee: string | null;
        scoreConfiance: number | null;
        niveauGravite: string | null;
        traitementRecommande: string | null;
        sourceAnalyse: string;
    }[]>;
    create(userId: string, dto: CreateDiagnosticDto): Promise<{
        id: string;
        userId: string;
        createdAt: Date;
        maladieNomLocal: string | null;
        parcelleId: string;
        notes: string | null;
        syncStatus: string;
        cultureConcernee: string | null;
        partiePlante: string | null;
        imageUrl: string | null;
        imageLocalePath: string | null;
        maladieDetectee: string | null;
        scoreConfiance: number | null;
        niveauGravite: string | null;
        traitementRecommande: string | null;
        sourceAnalyse: string;
    }>;
}
