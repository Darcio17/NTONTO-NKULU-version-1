export declare class CreateParcelleDto {
    nom: string;
    superficieHectares?: number;
    culturePrincipale?: string;
    latitude?: number;
    longitude?: number;
    description?: string;
}
export declare class UpdateParcelleDto extends CreateParcelleDto {
    actif?: boolean;
}
