<<<<<<< HEAD
# 🌱 NTOTO NKULU — Application Mobile AgriTech

> Projet de Fin d'Études (PFE) — Génie Logiciel, CFI-CIRAS, Congo-Brazzaville  
> Application mobile d'analyse agricole intelligente pour agriculteurs congolais

---

## 🏗️ Architecture

```
NTOTO_NKULU/
├── app/                          # Expo Router (pages/screens)
│   ├── _layout.tsx               # Layout racine (Redux + Paper)
│   ├── index.tsx                 # Garde de navigation
│   ├── (auth)/                   # Authentification
│   │   ├── connexion.tsx
│   │   └── inscription.tsx
│   ├── (onboarding)/             # 3 écrans d'introduction
│   │   └── index.tsx
│   └── (tabs)/                   # Navigation principale (4 onglets)
│       ├── _layout.tsx           # Bottom Tab Navigator
│       ├── dashboard.tsx         # Tableau de bord
│       ├── diagnostic.tsx        # Diagnostic maladies
│       ├── fertilite.tsx         # Analyse sol NPK
│       ├── irrigation.tsx        # Gestion irrigation
│       └── profil.tsx            # Profil & paramètres
│
├── src/
│   ├── domain/                   # Couche Domaine (Clean Architecture)
│   │   ├── entities/             # Entités métier pures
│   │   ├── repositories/         # Interfaces (contrats)
│   │   └── usecases/             # Logique métier
│   │
│   ├── data/                     # Couche Données
│   │   └── repositories/         # Implémentations Supabase
│   │       ├── auth.repository.ts
│   │       ├── parcelle.repository.ts
│   │       ├── lectureSol.repository.ts
│   │       ├── diagnostic.repository.ts
│   │       └── irrigation.repository.ts
│   │
│   └── presentation/             # Couche Présentation
│       ├── theme/                # Couleurs, typographie, espacements
│       ├── store/                # Redux Toolkit + persist
│       │   └── slices/           # auth, parcelle, fertilite, diagnostic,
│       │                         # irrigation, meteo, alertes, app
│       ├── components/           # Composants réutilisables
│       │   ├── common/           # NetInfoMonitor, BanniereOffline, CarteParcelle
│       │   └── forms/            # ModalCreerParcelle
│       └── hooks/                # useStore, useParcelles, useMeteo
│
├── supabase/
│   ├── client.ts                 # Client Supabase unique
│   ├── schema.sql                # Schéma PostgreSQL complet
│   └── types.ts                  # Types TypeScript du schéma
│
├── assets/
│   └── fonts/                    # Poppins + Roboto (à télécharger)
│
├── app.json                      # Config Expo
├── package.json                  # Dépendances
├── tsconfig.json                 # TypeScript + alias de chemins
├── babel.config.js               # Babel + module-resolver
└── .env.example                  # Variables d'environnement
```

---

## 🚀 Installation et démarrage

### 1. Cloner et installer les dépendances

```bash
cd NTOTO_NKULU
npm install
```

### 2. Configurer les variables d'environnement

```bash
cp .env.example .env
# Éditer .env et remplir:
# - EXPO_PUBLIC_SUPABASE_URL
# - EXPO_PUBLIC_SUPABASE_ANON_KEY
# - EXPO_PUBLIC_WEATHER_API_KEY
```

### 3. Configurer Supabase

1. Créer un projet sur [supabase.com](https://supabase.com)
2. Aller dans **SQL Editor**
3. Copier-coller tout le contenu de `supabase/schema.sql` et exécuter
4. Créer deux buckets Storage : `diagnostics` (privé) et `avatars` (public)
5. Récupérer l'URL et la clé anon dans **Settings > API**

### 4. Télécharger les fonts

Télécharger depuis Google Fonts et placer dans `assets/fonts/`:
- `Poppins-Bold.ttf`, `Poppins-SemiBold.ttf`, `Poppins-Regular.ttf`
- `Roboto-Regular.ttf`, `Roboto-Medium.ttf`, `Roboto-Bold.ttf`

### 5. Lancer l'application

```bash
npx expo start
# Appuyer sur 'a' pour Android, 'i' pour iOS
```

---

## 📱 Fonctionnalités

| Module | Fonctionnalités |
|--------|----------------|
| **Auth** | Inscription, connexion, session persistante via Supabase |
| **Dashboard** | KPIs fertilité/humidité, météo temps réel, alertes, graphique évolution |
| **Diagnostic** | Capture photo, analyse heuristique locale, historique, traitement recommandé |
| **Fertilité** | Saisie NPK/pH, calcul score 0-100, cultures et engrais recommandés |
| **Irrigation** | Calcul urgence, volume recommandé, historique sessions |
| **Offline** | Sauvegarde Supabase avec statut sync (pending/synced), sync auto au retour en ligne |

---

## 🗄️ Base de données Supabase

Tables principales :
- `profiles` — Profils utilisateurs (liés à auth.users)
- `parcelles` — Parcelles agricoles avec coordonnées GPS
- `lectures_sol` — Mesures NPK, pH, humidité avec scores calculés
- `diagnostics_plantes` — Résultats analyses maladies + images
- `sessions_irrigation` — Historique arrosages et recommandations
- `donnees_meteo` — Cache météo OpenWeatherMap
- `alertes` — Alertes intelligentes

RLS (Row Level Security) activé — chaque utilisateur ne voit que ses données.

---

## 🔧 Configuration technique

- **Framework**: Expo SDK 54 + Expo Router v4
- **Langage**: TypeScript strict
- **Architecture**: Clean Architecture (Domain / Data / Presentation)
- **State**: Redux Toolkit + redux-persist (AsyncStorage)
- **Base de données**: Supabase (PostgreSQL + Storage + Auth)
- **UI**: React Native Paper (Material Design 3) + @expo/vector-icons
- **Graphiques**: react-native-chart-kit
- **Cible Android**: SDK 24+ (Android 7.0), 4 Go RAM, écrans 5–6"

---

## 📚 Étapes suivantes (hors PFE)

- [ ] Intégration TFLite pour diagnostic maladies (Random Forest exporté)
- [ ] Connectivité Bluetooth IoT (capteur NPK ESP32)
- [ ] Carte des parcelles (react-native-maps)
- [ ] Export rapport PDF (expo-print)
- [ ] Dashboard web admin (React/Vite)
- [ ] Mode Lingala complet

---

*Développé dans le cadre du PFE — Génie Logiciel, CFI-CIRAS — Congo-Brazzaville, 2025*
=======
# NTONTO-NKULU-version-1
Application de collecte des données du sol
>>>>>>> 2c7820b8696a4eaf2982790cf63cb062f9a03e16
