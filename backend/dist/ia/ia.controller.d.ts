import { IaService } from './ia.service';
declare class TestFertiliteDto {
    azoteN?: number;
    phosphoreP?: number;
    potassiumK?: number;
    ph?: number;
    humiditePct?: number;
    temperatureSol?: number;
}
declare class TestDetectionDto {
    imageBase64?: string;
    culture?: string;
}
export declare class IaController {
    private readonly ia;
    constructor(ia: IaService);
    analyserFertilite(dto: TestFertiliteDto): Promise<import("./ia.service").ResultatFertilite>;
    detecterMaladie(dto: TestDetectionDto): Promise<import("./ia.service").ResultatDetection>;
}
export {};
