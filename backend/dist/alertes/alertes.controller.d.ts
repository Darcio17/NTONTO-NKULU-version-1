import { SupabaseUser } from '../auth/supabase.guard';
import { AlertesService } from './alertes.service';
export declare class AlertesController {
    private readonly service;
    constructor(service: AlertesService);
    findAll(user: SupabaseUser): Promise<{
        id: string;
        userId: string;
        createdAt: Date;
        parcelleId: string | null;
        typeAlerte: string;
        titre: string;
        message: string;
        niveau: string;
        lue: boolean;
        actionUrl: string | null;
    }[]>;
    count(user: SupabaseUser): Promise<{
        count: number;
    }>;
    marquerLue(id: string, user: SupabaseUser): Promise<import(".prisma/client").Prisma.BatchPayload>;
    marquerToutesLues(user: SupabaseUser): Promise<import(".prisma/client").Prisma.BatchPayload>;
}
