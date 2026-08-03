export declare class CreateIrrigationDto {
    parcelleId: string;
    humiditeAvantPct?: number;
    humiditeApresPct?: number;
    volumeEauLitres?: number;
    dureeMinutes?: number;
    temperatureAir?: number;
    typeSol?: string;
    methodeArrosage?: string;
    commandeIot?: boolean;
    notes?: string;
}
