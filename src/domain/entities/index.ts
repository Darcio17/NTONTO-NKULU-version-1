// src/domain/entities/index.ts
// Entités métier pures — indépendantes de Supabase, Redux, ou React Native
// NOTE: Tous les champs date sont en string (ISO 8601) pour compatibilité Redux

// ===================== UTILISATEUR =====================
export interface Utilisateur {
  id: string;
  nomComplet: string;
  telephone?: string;
  localite?: string;
  avatarUrl?: string;
  langue: 'fr' | 'ln';
}

// ===================== PARCELLE =====================
export interface Parcelle {
  id: string;
  userId: string;
  nom: string;
  superficieHectares?: number;
  culturePrincipale?: string;
  latitude?: number;
  longitude?: number;
  description?: string;
  actif: boolean;
  createdAt: string; // ← string au lieu de Date (Redux ne sérialise pas Date)
}

// ===================== LECTURE SOL =====================
export interface LectureSol {
  id: string;
  parcelleId: string;
  userId: string;

  // Paramètres physico-chimiques mesurés par les capteurs IoT (ESP32/Arduino)
  azoteN?: number;        // Azote en mg/kg
  phosphoreP?: number;    // Phosphore en mg/kg
  potassiumK?: number;    // Potassium en mg/kg
  ph?: number;            // pH du sol (0-14)
  humiditePct?: number;   // Humidité du sol en %
  temperatureSol?: number;// Température du sol en °C
  conductiviteEc?: number;// Conductivité électrique en dS/m

  // Source de la mesure
  source: 'manuel' | 'capteur_iot' | 'importé';
  appareilId?: string;    // ID du capteur IoT si applicable

  // Résultats d'analyse (calculés après réception des données)
  scoreFertilite?: number;                          // Score 0-100
  classification?: 'fertile' | 'moyen' | 'pauvre'; // Classification ML
  culturesRecommandees?: string[];                  // Cultures adaptées
  engraisRecommande?: string;                       // Engrais conseillé
  dosageEngrais?: string;                           // Dosage recommandé
  notes?: string;

  // Synchronisation offline
  syncStatus: 'pending' | 'synced' | 'error';
  createdAt: string; // ← string au lieu de Date
}

// ===================== DIAGNOSTIC PLANTE =====================
export interface DiagnosticPlante {
  id: string;
  parcelleId: string;
  userId: string;

  // Image analysée
  imageUrl?: string;         // URL Supabase Storage
  imageLocalePath?: string;  // Chemin local (mode offline)

  // Résultats du diagnostic IA
  maladieDetectee?: string;  // Nom de la maladie en français
  maladieNomLocal?: string;  // Nom en Lingala si disponible
  scoreConfiance?: number;   // Confiance du modèle ML (0-100%)
  niveauGravite?: 'faible' | 'modéré' | 'critique' | 'sain';
  traitementRecommande?: string;
  partiePlante?: string;     // Feuille, tige, racine, fruit...
  sourceAnalyse: 'local' | 'cloud' | 'hybride';
  cultureConcernee?: string;
  notes?: string;

  syncStatus: 'pending' | 'synced' | 'error';
  createdAt: string; // ← string au lieu de Date
}

// ===================== SESSION IRRIGATION =====================
export interface SessionIrrigation {
  id: string;
  parcelleId: string;
  userId: string;

  // Données mesurées avant/après arrosage
  humiditeAvantPct?: number;  // Humidité avant arrosage
  humiditeApresPct?: number;  // Humidité après arrosage
  volumeEauLitres?: number;   // Volume utilisé
  dureeMinutes?: number;      // Durée de l'arrosage

  // Contexte environnemental
  temperatureAir?: number;
  typeSol?: string;           // Argileux, sableux, limoneux...
  methodeArrosage?: string;   // Goutte-à-goutte, aspersion, manuel

  // Recommandations IA
  recommandationProchainDate?: string; // ← string au lieu de Date
  recommandationVolumeLitres?: number;
  scoreUrgence?: number;      // 0-100 (100 = irrigation critique)

  // Contrôle IoT
  commandeIot: boolean;       // Déclenchement automatique via ESP32
  statut: 'planifié' | 'en_cours' | 'terminé' | 'annulé';
  notes?: string;

  syncStatus: 'pending' | 'synced' | 'error';
  dateIrrigation: string; // ← string au lieu de Date
}

// ===================== DONNEE METEO =====================
export interface DonneeMeteo {
  id: string;
  ville?: string;
  temperatureC?: number;
  temperatureRessenti?: number;
  humiditePct?: number;
  pressionHpa?: number;
  vitesseVentMs?: number;
  descriptionMeteo?: string;
  iconeMeteo?: string;
  precipitationMm?: number;
  uvIndex?: number;
  enregistreA: string; // ← string au lieu de Date — fixes l'erreur Redux
  previsions?: { jour: string; temp: number }[]; // ← nouveau champ prévisions 5 jours
}

// ===================== ALERTE =====================
export interface Alerte {
  id: string;
  userId: string;
  parcelleId?: string;
  typeAlerte:
    | 'maladie_detectee'
    | 'irrigation_urgente'
    | 'fertilite_faible'
    | 'meteo_risque'
    | 'sol_acide'
    | 'carence_npk'
    | 'autre';
  titre: string;
  message: string;
  niveau: 'info' | 'warning' | 'critical';
  lue: boolean;
  actionUrl?: string;
  createdAt: string; // ← string au lieu de Date
}

// ===================== RÉSUMÉ PARCELLE =====================
export interface ResumeParcelle {
  id: string;
  nom: string;
  culturePrincipale?: string;
  scoreFertilite?: number;
  fertiliteClassification?: string;
  derniereLetureSol?: string;  // ← string au lieu de Date
  prochainArrosage?: string;   // ← string au lieu de Date
  urgenceIrrigation?: number;
}

// ===================== PARAMÈTRES SOL (formulaire) =====================
// Utilisé pour la saisie manuelle ou l'envoi depuis ESP32/Arduino
export interface ParametresSolForm {
  parcelleId: string;
  azoteN: string;       // Valeur N en mg/kg
  phosphoreP: string;   // Valeur P en mg/kg
  potassiumK: string;   // Valeur K en mg/kg
  ph: string;           // pH du sol
  humiditePct: string;  // Humidité en %
  temperatureSol: string; // Température en °C
  conductiviteEc: string; // Conductivité en dS/m
  source: 'manuel' | 'capteur_iot';
  notes: string;
}