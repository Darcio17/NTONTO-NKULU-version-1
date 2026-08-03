import { PrismaService } from '../prisma/prisma.service';
import { IaService } from '../ia/ia.service';
import { CreateIrrigationDto } from './dto/create-irrigation.dto';
export declare class IrrigationService {
    private readonly prisma;
    private readonly ia;
    constructor(prisma: PrismaService, ia: IaService);
    findByParcelle(parcelleId: string, userId: string): Promise<{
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
    create(userId: string, dto: CreateIrrigationDto): Promise<{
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
