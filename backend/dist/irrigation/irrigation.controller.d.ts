import { SupabaseUser } from '../auth/supabase.guard';
import { IrrigationService } from './irrigation.service';
import { CreateIrrigationDto } from './dto/create-irrigation.dto';
export declare class IrrigationController {
    private readonly service;
    constructor(service: IrrigationService);
    findByParcelle(parcelleId: string, user: SupabaseUser): Promise<{
        id: string;
        userId: string;
        parcelleId: string;
        notes: string | null;
        syncStatus: string;
        humiditeAvantPct: number | null;
        humiditeApresPct: number | null;
        volumeEauLitres: number | null;
        dureeMinutes: number | null;
        temperatureAir: number | null;
        typeSol: string | null;
        methodeArrosage: string | null;
        commandeIot: boolean;
        recommandationProchainDate: Date | null;
        recommandationVolumeLitres: number | null;
        scoreUrgence: number | null;
        statut: string;
        dateIrrigation: Date;
    }[]>;
    create(dto: CreateIrrigationDto, user: SupabaseUser): Promise<{
        id: string;
        userId: string;
        parcelleId: string;
        notes: string | null;
        syncStatus: string;
        humiditeAvantPct: number | null;
        humiditeApresPct: number | null;
        volumeEauLitres: number | null;
        dureeMinutes: number | null;
        temperatureAir: number | null;
        typeSol: string | null;
        methodeArrosage: string | null;
        commandeIot: boolean;
        recommandationProchainDate: Date | null;
        recommandationVolumeLitres: number | null;
        scoreUrgence: number | null;
        statut: string;
        dateIrrigation: Date;
    }>;
}
