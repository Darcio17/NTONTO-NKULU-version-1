import { ConfigService } from '@nestjs/config';
interface DonneesSol {
    azoteN?: number;
    phosphoreP?: number;
    potassiumK?: number;
    ph?: number;
    humiditePct?: number;
    temperatureSol?: number;
    conductiviteEc?: number;
}
export interface ResultatFertilite {
    score: number;
    classification: 'fertile' | 'moyen' | 'pauvre';
    culturesRecommandees: string[];
    engraisRecommande?: string;
    dosageEngrais?: string;
}
export interface ResultatDetection {
    maladie?: string;
    maladieNomLocal?: string;
    confiance: number;
    gravite?: 'faible' | 'modéré' | 'critique' | 'sain';
    traitement?: string;
}
interface DonneesIrrigation {
    humiditePct?: number;
    temperatureAir?: number;
    typeSol?: string;
}
export interface ResultatIrrigation {
    volumeLitres: number;
    urgence: number;
    prochainDate: Date;
}
export declare class IaService {
    private readonly config;
    private readonly logger;
    private readonly iaUrl;
    constructor(config: ConfigService);
    analyserFertilite(donnees: DonneesSol): Promise<ResultatFertilite>;
    detecterMaladie(imageBase64: string, culture?: string): Promise<ResultatDetection>;
    recommanderIrrigation(donnees: DonneesIrrigation): Promise<ResultatIrrigation>;
    uploaderImage(imageBase64: string, userId: string): Promise<string>;
    private calculerFertiliteLocal;
    private recommanderIrrigationLocal;
}
export {};
