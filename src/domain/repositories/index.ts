// src/domain/repositories/index.ts
// Interfaces abstraites des repositories — contrats indépendants de l'implémentation

import {
  Alerte,
  DiagnosticPlante,
  DonneeMeteo,
  LectureSol,
  Parcelle,
  SessionIrrigation,
  Utilisateur,
} from '../entities';

// ===================== REPOSITORY AUTHENTIFICATION =====================
export interface AuthRepository {
  connexion(email: string, motDePasse: string): Promise<Utilisateur>;
  inscription(email: string, motDePasse: string, nomComplet: string): Promise<Utilisateur>;
  deconnexion(): Promise<void>;
  utilisateurCourant(): Promise<Utilisateur | null>;
  mettreAJourProfil(id: string, data: Partial<Utilisateur>): Promise<Utilisateur>;
}

// ===================== REPOSITORY PARCELLES =====================
export interface ParcelleRepository {
  listerParcelles(userId: string): Promise<Parcelle[]>;
  obtenirParcelle(id: string): Promise<Parcelle | null>;
  creerParcelle(parcelle: Omit<Parcelle, 'id' | 'createdAt'>): Promise<Parcelle>;
  mettreAJourParcelle(id: string, data: Partial<Parcelle>): Promise<Parcelle>;
  supprimerParcelle(id: string): Promise<void>;
}

// ===================== REPOSITORY LECTURES SOL =====================
export interface LectureSolRepository {
  listerLectures(parcelleId: string): Promise<LectureSol[]>;
  obtenirDerniereLecture(parcelleId: string): Promise<LectureSol | null>;
  sauvegarderLecture(lecture: Omit<LectureSol, 'id' | 'createdAt' | 'syncStatus'>): Promise<LectureSol>;
  mettreAJourLecture(id: string, data: Partial<LectureSol>): Promise<LectureSol>;
  supprimerLecture(id: string): Promise<void>;
  synchroniserPending(): Promise<void>;
}

// ===================== REPOSITORY DIAGNOSTICS =====================
export interface DiagnosticRepository {
  listerDiagnostics(parcelleId: string): Promise<DiagnosticPlante[]>;
  sauvegarderDiagnostic(diagnostic: Omit<DiagnosticPlante, 'id' | 'createdAt' | 'syncStatus'>): Promise<DiagnosticPlante>;
  supprimerDiagnostic(id: string): Promise<void>;
  uploaderImage(localPath: string, userId: string): Promise<string>;
}

// ===================== REPOSITORY IRRIGATION =====================
export interface IrrigationRepository {
  listerSessions(parcelleId: string): Promise<SessionIrrigation[]>;
  sauvegarderSession(session: Omit<SessionIrrigation, 'id' | 'syncStatus'>): Promise<SessionIrrigation>;
  mettreAJourSession(id: string, data: Partial<SessionIrrigation>): Promise<SessionIrrigation>;
  supprimerSession(id: string): Promise<void>;
}

// ===================== REPOSITORY MÉTÉO =====================
export interface MeteoRepository {
  obtenirMeteoActuelle(latitude: number, longitude: number): Promise<DonneeMeteo>;
  obtenirMeteoCache(userId: string): Promise<DonneeMeteo | null>;
}

// ===================== REPOSITORY ALERTES =====================
export interface AlerteRepository {
  listerAlertes(userId: string): Promise<Alerte[]>;
  marquerCommeLue(id: string): Promise<void>;
  creerAlerte(alerte: Omit<Alerte, 'id' | 'createdAt' | 'lue'>): Promise<Alerte>;
}
