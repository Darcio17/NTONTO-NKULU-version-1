// supabase/types.ts
// Types TypeScript correspondant au schéma PostgreSQL Supabase

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: ProfileInsert;
        Update: ProfileUpdate;
      };
      parcelles: {
        Row: Parcelle;
        Insert: ParcelleInsert;
        Update: ParcelleUpdate;
      };
      lectures_sol: {
        Row: LectureSol;
        Insert: LectureSolInsert;
        Update: LectureSolUpdate;
      };
      diagnostics_plantes: {
        Row: DiagnosticPlante;
        Insert: DiagnostiquePlanteInsert;
        Update: DiagnostiquePlanteUpdate;
      };
      sessions_irrigation: {
        Row: SessionIrrigation;
        Insert: SessionIrrigationInsert;
        Update: SessionIrrigationUpdate;
      };
      donnees_meteo: {
        Row: DonneeMeteo;
        Insert: DonneeMeteoInsert;
        Update: Partial<DonneeMeteoInsert>;
      };
      alertes: {
        Row: Alerte;
        Insert: AlerteInsert;
        Update: Partial<AlerteInsert>;
      };
    };
    Views: {
      vue_parcelles_resume: {
        Row: VueParcelle;
      };
    };
  };
};

// ===================== PROFILES =====================
export interface Profile {
  id: string;
  full_name: string;
  phone: string | null;
  localite: string | null;
  avatar_url: string | null;
  langue: 'fr' | 'ln';
  created_at: string;
  updated_at: string;
}
export type ProfileInsert = Omit<Profile, 'created_at' | 'updated_at'>;
export type ProfileUpdate = Partial<ProfileInsert>;

// ===================== PARCELLES =====================
export interface Parcelle {
  id: string;
  user_id: string;
  nom: string;
  superficie_hectares: number | null;
  culture_principale: string | null;
  latitude: number | null;
  longitude: number | null;
  description: string | null;
  actif: boolean;
  created_at: string;
  updated_at: string;
}
export type ParcelleInsert = Omit<Parcelle, 'id' | 'created_at' | 'updated_at' | 'actif'>;
export type ParcelleUpdate = Partial<ParcelleInsert>;

// ===================== LECTURES SOL =====================
export interface LectureSol {
  id: string;
  parcelle_id: string;
  user_id: string;
  azote_n: number | null;
  phosphore_p: number | null;
  potassium_k: number | null;
  ph: number | null;
  humidite_pct: number | null;
  temperature_sol: number | null;
  conductivite_ec: number | null;
  source: 'manuel' | 'capteur_iot' | 'importé';
  appareil_id: string | null;
  score_fertilite: number | null;
  classification: 'fertile' | 'moyen' | 'pauvre' | null;
  cultures_recommandees: string[] | null;
  engrais_recommande: string | null;
  dosage_engrais: string | null;
  notes: string | null;
  sync_status: 'pending' | 'synced' | 'error';
  created_at: string;
  updated_at: string;
}
export type LectureSolInsert = Omit<LectureSol, 'id' | 'created_at' | 'updated_at' | 'sync_status'>;
export type LectureSolUpdate = Partial<LectureSolInsert>;

// ===================== DIAGNOSTICS PLANTES =====================
export interface DiagnosticPlante {
  id: string;
  parcelle_id: string;
  user_id: string;
  image_url: string | null;
  image_locale_path: string | null;
  maladie_detectee: string | null;
  maladie_nom_local: string | null;
  score_confiance: number | null;
  niveau_gravite: 'faible' | 'modéré' | 'critique' | 'sain' | null;
  traitement_recommande: string | null;
  partie_plante: string | null;
  source_analyse: 'local' | 'cloud' | 'hybride';
  culture_concernee: string | null;
  notes: string | null;
  sync_status: 'pending' | 'synced' | 'error';
  created_at: string;
  updated_at: string;
}
export type DiagnostiquePlanteInsert = Omit<DiagnosticPlante, 'id' | 'created_at' | 'updated_at' | 'sync_status'>;
export type DiagnostiquePlanteUpdate = Partial<DiagnostiquePlanteInsert>;

// ===================== SESSIONS IRRIGATION =====================
export interface SessionIrrigation {
  id: string;
  parcelle_id: string;
  user_id: string;
  humidite_avant_pct: number | null;
  humidite_apres_pct: number | null;
  volume_eau_litres: number | null;
  duree_minutes: number | null;
  temperature_air: number | null;
  type_sol: string | null;
  methode_arrosage: string | null;
  recommandation_prochaine_date: string | null;
  recommandation_volume_litres: number | null;
  score_urgence: number | null;
  commande_iot: boolean;
  statut: 'planifié' | 'en_cours' | 'terminé' | 'annulé';
  notes: string | null;
  sync_status: 'pending' | 'synced' | 'error';
  date_irrigation: string;
  created_at: string;
  updated_at: string;
}
export type SessionIrrigationInsert = Omit<SessionIrrigation, 'id' | 'created_at' | 'updated_at' | 'sync_status'>;
export type SessionIrrigationUpdate = Partial<SessionIrrigationInsert>;

// ===================== METEO =====================
export interface DonneeMeteo {
  id: string;
  user_id: string;
  latitude: number | null;
  longitude: number | null;
  ville: string | null;
  temperature_c: number | null;
  temperature_ressenti: number | null;
  humidite_pct: number | null;
  pression_hpa: number | null;
  vitesse_vent_ms: number | null;
  direction_vent_deg: number | null;
  description_meteo: string | null;
  icone_meteo: string | null;
  precipitation_mm: number | null;
  visibilite_km: number | null;
  uv_index: number | null;
  enregistre_a: string;
}
export type DonneeMeteoInsert = Omit<DonneeMeteo, 'id' | 'enregistre_a'>;

// ===================== ALERTES =====================
export interface Alerte {
  id: string;
  user_id: string;
  parcelle_id: string | null;
  type_alerte: 'maladie_detectee' | 'irrigation_urgente' | 'fertilite_faible' | 'meteo_risque' | 'sol_acide' | 'carence_npk' | 'autre';
  titre: string;
  message: string;
  niveau: 'info' | 'warning' | 'critical';
  lue: boolean;
  action_url: string | null;
  created_at: string;
}
export type AlerteInsert = Omit<Alerte, 'id' | 'created_at' | 'lue'>;

// ===================== VUE PARCELLE RÉSUMÉ =====================
export interface VueParcelle {
  id: string;
  user_id: string;
  nom: string;
  superficie_hectares: number | null;
  culture_principale: string | null;
  latitude: number | null;
  longitude: number | null;
  score_fertilite: number | null;
  fertilite_classification: string | null;
  derniere_lecture_sol: string | null;
  prochain_arrosage: string | null;
  urgence_irrigation: number | null;
}
