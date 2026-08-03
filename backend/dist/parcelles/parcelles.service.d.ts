import { PrismaService } from '../prisma/prisma.service';
import { CreateParcelleDto, UpdateParcelleDto } from './dto/create-parcelle.dto';
export declare class ParcellesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(userId: string): Promise<{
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
    findOne(id: string, userId: string): Promise<{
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
    create(userId: string, dto: CreateParcelleDto): Promise<{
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
    update(id: string, userId: string, dto: UpdateParcelleDto): Promise<{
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
    remove(id: string, userId: string): Promise<{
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
