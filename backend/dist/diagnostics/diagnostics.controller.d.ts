import { SupabaseUser } from '../auth/supabase.guard';
import { DiagnosticsService } from './diagnostics.service';
import { CreateDiagnosticDto } from './dto/create-diagnostic.dto';
export declare class DiagnosticsController {
    private readonly service;
    constructor(service: DiagnosticsService);
    findByParcelle(parcelleId: string, user: SupabaseUser): Promise<{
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
    create(dto: CreateDiagnosticDto, user: SupabaseUser): Promise<{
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
