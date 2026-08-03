import { ConfigService } from '@nestjs/config';
import { LecturesSolService } from '../lectures-sol/lectures-sol.service';
declare class DonneesIotDto {
    parcelleId: string;
    userId: string;
    appareilId: string;
    azoteN?: number;
    phosphoreP?: number;
    potassiumK?: number;
    ph?: number;
    humiditePct?: number;
    temperatureSol?: number;
    conductiviteEc?: number;
}
export declare class IotController {
    private readonly lecturesSol;
    private readonly config;
    constructor(lecturesSol: LecturesSolService, config: ConfigService);
    recevoirDonnees(dto: DonneesIotDto, deviceKey: string): Promise<{
        ok: boolean;
        lectureId: string;
    }>;
}
export {};
