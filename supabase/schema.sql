-- ============================================================
-- NTOTO NKULU — Schéma de base de données Supabase (PostgreSQL)
-- Exécuter dans l'éditeur SQL du dashboard Supabase
-- ============================================================

-- Activer les extensions nécessaires
create extension if not exists "uuid-ossp";
create extension if not exists "postgis"; -- Pour les coordonnées GPS parcelles

-- ============================================================
-- TABLE: profiles
-- Profil utilisateur lié à auth.users
-- ============================================================
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  full_name text not null,
  phone text,
  localite text,           -- Ville/village de l'agriculteur
  avatar_url text,
  langue text default 'fr' check (langue in ('fr', 'ln')), -- Français ou Lingala
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- TABLE: parcelles
-- Parcelles agricoles appartenant à un utilisateur
-- ============================================================
create table public.parcelles (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  nom text not null,
  superficie_hectares numeric(10, 3),
  culture_principale text,      -- ex: "Manioc", "Maïs", "Arachide"
  latitude numeric(10, 7),
  longitude numeric(10, 7),
  description text,
  actif boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- TABLE: lectures_sol
-- Données de fertilité du sol (saisie manuelle ou capteur IoT)
-- ============================================================
create table public.lectures_sol (
  id uuid default uuid_generate_v4() primary key,
  parcelle_id uuid references public.parcelles(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,

  -- Paramètres NPK et physico-chimiques
  azote_n numeric(8, 3),           -- Azote (mg/kg)
  phosphore_p numeric(8, 3),       -- Phosphore (mg/kg)
  potassium_k numeric(8, 3),       -- Potassium (mg/kg)
  ph numeric(4, 2),                -- pH 0.00–14.00
  humidite_pct numeric(5, 2),      -- Humidité (%)
  temperature_sol numeric(5, 2),   -- Température sol (°C)
  conductivite_ec numeric(8, 3),   -- Conductivité électrique (dS/m)

  -- Source de la mesure
  source text default 'manuel' check (source in ('manuel', 'capteur_iot', 'importé')),
  appareil_id text,                -- Identifiant du capteur IoT si applicable

  -- Résultats d'analyse (remplis après traitement)
  score_fertilite integer,         -- 0–100
  classification text check (classification in ('fertile', 'moyen', 'pauvre', null)),
  cultures_recommandees text[],    -- ex: ['Manioc', 'Haricot']
  engrais_recommande text,
  dosage_engrais text,
  notes text,

  -- Synchronisation offline
  sync_status text default 'synced' check (sync_status in ('pending', 'synced', 'error')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- TABLE: diagnostics_plantes
-- Résultats de détection de maladies par photo
-- ============================================================
create table public.diagnostics_plantes (
  id uuid default uuid_generate_v4() primary key,
  parcelle_id uuid references public.parcelles(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,

  -- Image analysée
  image_url text,                  -- URL stockée dans Supabase Storage
  image_locale_path text,          -- Chemin local (offline)

  -- Résultats du diagnostic
  maladie_detectee text,           -- Nom de la maladie en français
  maladie_nom_local text,          -- Nom en Lingala si disponible
  score_confiance numeric(5, 2),   -- Pourcentage de confiance (0–100)
  niveau_gravite text check (niveau_gravite in ('faible', 'modéré', 'critique', 'sain', null)),
  traitement_recommande text,      -- Protocole de traitement
  partie_plante text,              -- Feuille, tige, racine, fruit...

  -- Source de l'analyse
  source_analyse text default 'local' check (source_analyse in ('local', 'cloud', 'hybride')),
  culture_concernee text,

  notes text,
  sync_status text default 'synced' check (sync_status in ('pending', 'synced', 'error')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- TABLE: sessions_irrigation
-- Données d'arrosage et recommandations d'irrigation
-- ============================================================
create table public.sessions_irrigation (
  id uuid default uuid_generate_v4() primary key,
  parcelle_id uuid references public.parcelles(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,

  -- Données mesurées
  humidite_avant_pct numeric(5, 2),   -- Humidité avant arrosage
  humidite_apres_pct numeric(5, 2),   -- Humidité après arrosage
  volume_eau_litres numeric(10, 2),   -- Volume d'eau utilisé
  duree_minutes integer,              -- Durée de l'arrosage

  -- Contexte
  temperature_air numeric(5, 2),
  type_sol text,                      -- Argileux, sableux, limoneux...
  methode_arrosage text,              -- Goutte-à-goutte, aspersion, manuel

  -- Recommandation IA
  recommandation_prochaine_date date,
  recommandation_volume_litres numeric(10, 2),
  score_urgence integer,              -- 0–100 (100 = irrigation critique)

  -- Contrôle IoT
  commande_iot boolean default false, -- Déclenchement automatique via IoT
  statut text default 'planifié' check (statut in ('planifié', 'en_cours', 'terminé', 'annulé')),

  notes text,
  sync_status text default 'synced' check (sync_status in ('pending', 'synced', 'error')),
  date_irrigation timestamptz default now(),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- TABLE: donnees_meteo
-- Cache météo local et historique OpenWeatherMap
-- ============================================================
create table public.donnees_meteo (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  latitude numeric(10, 7),
  longitude numeric(10, 7),
  ville text,
  temperature_c numeric(5, 2),
  temperature_ressenti numeric(5, 2),
  humidite_pct integer,
  pression_hpa numeric(8, 2),
  vitesse_vent_ms numeric(6, 2),
  direction_vent_deg integer,
  description_meteo text,
  icone_meteo text,
  precipitation_mm numeric(6, 2) default 0,
  visibilite_km numeric(6, 2),
  uv_index numeric(4, 2),
  enregistre_a timestamptz default now()
);

-- ============================================================
-- TABLE: alertes
-- Alertes intelligentes envoyées à l'utilisateur
-- ============================================================
create table public.alertes (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  parcelle_id uuid references public.parcelles(id) on delete set null,
  type_alerte text not null check (type_alerte in (
    'maladie_detectee',
    'irrigation_urgente',
    'fertilite_faible',
    'meteo_risque',
    'sol_acide',
    'carence_npk',
    'autre'
  )),
  titre text not null,
  message text not null,
  niveau text default 'info' check (niveau in ('info', 'warning', 'critical')),
  lue boolean default false,
  action_url text,    -- Lien vers l'écran concerné
  created_at timestamptz default now()
);

-- ============================================================
-- TABLE: sync_queue (offline queue locale — côté Supabase pour audit)
-- ============================================================
create table public.sync_queue (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  table_name text not null,
  record_id uuid not null,
  operation text check (operation in ('INSERT', 'UPDATE', 'DELETE')),
  payload jsonb,
  tentatives integer default 0,
  dernier_essai timestamptz,
  statut text default 'pending' check (statut in ('pending', 'success', 'failed')),
  created_at timestamptz default now()
);

-- ============================================================
-- VUES UTILES
-- ============================================================

-- Vue: résumé parcelle avec dernière lecture sol
create or replace view public.vue_parcelles_resume as
select
  p.id,
  p.user_id,
  p.nom,
  p.superficie_hectares,
  p.culture_principale,
  p.latitude,
  p.longitude,
  ls.score_fertilite,
  ls.classification as fertilite_classification,
  ls.created_at as derniere_lecture_sol,
  si.recommandation_prochaine_date as prochain_arrosage,
  si.score_urgence as urgence_irrigation
from public.parcelles p
left join lateral (
  select * from public.lectures_sol
  where parcelle_id = p.id
  order by created_at desc limit 1
) ls on true
left join lateral (
  select * from public.sessions_irrigation
  where parcelle_id = p.id
  order by created_at desc limit 1
) si on true
where p.actif = true;

-- ============================================================
-- ROW LEVEL SECURITY (RLS) — Sécurité par utilisateur
-- ============================================================

alter table public.profiles enable row level security;
alter table public.parcelles enable row level security;
alter table public.lectures_sol enable row level security;
alter table public.diagnostics_plantes enable row level security;
alter table public.sessions_irrigation enable row level security;
alter table public.donnees_meteo enable row level security;
alter table public.alertes enable row level security;
alter table public.sync_queue enable row level security;

-- Politique: chaque utilisateur voit uniquement ses propres données
create policy "Utilisateur voit ses profils" on public.profiles
  for all using (auth.uid() = id);

create policy "Utilisateur voit ses parcelles" on public.parcelles
  for all using (auth.uid() = user_id);

create policy "Utilisateur voit ses lectures sol" on public.lectures_sol
  for all using (auth.uid() = user_id);

create policy "Utilisateur voit ses diagnostics" on public.diagnostics_plantes
  for all using (auth.uid() = user_id);

create policy "Utilisateur voit ses irrigations" on public.sessions_irrigation
  for all using (auth.uid() = user_id);

create policy "Utilisateur voit sa météo" on public.donnees_meteo
  for all using (auth.uid() = user_id);

create policy "Utilisateur voit ses alertes" on public.alertes
  for all using (auth.uid() = user_id);

create policy "Utilisateur voit sa queue" on public.sync_queue
  for all using (auth.uid() = user_id);

-- ============================================================
-- BUCKET SUPABASE STORAGE
-- Créer manuellement dans le dashboard Supabase :
-- - Bucket "diagnostics" (public: false) pour images maladies
-- - Bucket "avatars" (public: true) pour photos de profil
-- ============================================================

-- Trigger: mettre à jour updated_at automatiquement
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_profiles_updated before update on public.profiles
  for each row execute function update_updated_at();
create trigger trg_parcelles_updated before update on public.parcelles
  for each row execute function update_updated_at();
create trigger trg_lectures_sol_updated before update on public.lectures_sol
  for each row execute function update_updated_at();
create trigger trg_diagnostics_updated before update on public.diagnostics_plantes
  for each row execute function update_updated_at();
create trigger trg_irrigation_updated before update on public.sessions_irrigation
  for each row execute function update_updated_at();



-- Fonction qui crée le profil automatiquement à l'inscription
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'telephone'
  );
  return new;
end;
$$ language plpgsql security definer;

-- Attacher le trigger sur auth.users
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'telephone'
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();