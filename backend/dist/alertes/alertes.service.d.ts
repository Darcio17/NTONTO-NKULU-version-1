import { PrismaService } from '../prisma/prisma.service';
export declare class AlertesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(userId: string): Promise<{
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
    marquerLue(id: string, userId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
    marquerToutesLues(userId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
    countNonLues(userId: string): Promise<number>;
}
