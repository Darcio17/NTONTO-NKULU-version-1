import { SupabaseUser } from '../auth/supabase.guard';
import { ParcellesService } from './parcelles.service';
import { CreateParcelleDto, UpdateParcelleDto } from './dto/create-parcelle.dto';
export declare class ParcellesController {
    private readonly service;
    constructor(service: ParcellesService);
    findAll(user: SupabaseUser): Promise<{
        id: string;
        description: string | null;
        nom: string;
        superficieHectares: number | null;
        culturePrincipale: string | null;
        latitude: number | null;
        longitude: number | null;
        actif: boolean;
        userId: string;
        createdAt: Date;
    }[]>;
    findOne(id: string, user: SupabaseUser): Promise<{
        id: string;
        description: string | null;
        nom: string;
        superficieHectares: number | null;
        culturePrincipale: string | null;
        latitude: number | null;
        longitude: number | null;
        actif: boolean;
        userId: string;
        createdAt: Date;
    }>;
    create(dto: CreateParcelleDto, user: SupabaseUser): Promise<{
        id: string;
        description: string | null;
        nom: string;
        superficieHectares: number | null;
        culturePrincipale: string | null;
        latitude: number | null;
        longitude: number | null;
        actif: boolean;
        userId: string;
        createdAt: Date;
    }>;
    update(id: string, dto: UpdateParcelleDto, user: SupabaseUser): Promise<{
        id: string;
        description: string | null;
        nom: string;
        superficieHectares: number | null;
        culturePrincipale: string | null;
        latitude: number | null;
        longitude: number | null;
        actif: boolean;
        userId: string;
        createdAt: Date;
    }>;
    remove(id: string, user: SupabaseUser): Promise<{
        id: string;
        description: string | null;
        nom: string;
        superficieHectares: number | null;
        culturePrincipale: string | null;
        latitude: number | null;
        longitude: number | null;
        actif: boolean;
        userId: string;
        createdAt: Date;
    }>;
}
