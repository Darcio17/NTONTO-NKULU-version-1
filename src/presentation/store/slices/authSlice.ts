// src/presentation/store/slices/authSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { supabase } from '../../../lib/supabase';
import { Utilisateur } from '../../../domain/entities';

interface AuthState {
  utilisateur: Utilisateur | null;
  chargement: boolean;
  erreur: string | null;
  estConnecte: boolean;
}

const initialState: AuthState = {
  utilisateur: null,
  chargement: false,
  erreur: null,
  estConnecte: false,
};

const mapProfil = (profile: any): Utilisateur => ({
  id: profile.id,
  nomComplet: profile.full_name ?? '',
  telephone: profile.phone ?? '',
  localite: profile.localite ?? '',
  avatarUrl: profile.avatar_url ?? '',
  langue: profile.langue ?? 'fr',
});

// ── Connexion ─────────────────────────────────────────────
export const connexion = createAsyncThunk(
  'auth/connexion',
  async ({ email, motDePasse }: { email: string; motDePasse: string }, { rejectWithValue }) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: motDePasse,
    });

    if (error) return rejectWithValue(error.message);

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, full_name, phone, localite, avatar_url, langue')
      .eq('id', data.user.id)
      .maybeSingle();

    if (profileError) return rejectWithValue(profileError.message);

    return profile ? mapProfil(profile) : null;
  }
);

// ── Inscription ───────────────────────────────────────────
export const inscription = createAsyncThunk(
  'auth/inscription',
  async (
    { email, motDePasse, nomComplet, telephone }: {
      email: string;
      motDePasse: string;
      nomComplet: string;
      telephone?: string;
    },
    { rejectWithValue }
  ) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password: motDePasse,
      options: {
        data: {
          full_name: nomComplet,
          telephone: telephone ?? '',
        },
      },
    });

    if (error) return rejectWithValue(error.message);
    if (!data.user) return rejectWithValue('Erreur création compte');

    const { data: profil, error: profilError } = await supabase
      .from('profiles')
      .select('id, full_name, phone, localite, avatar_url, langue')
      .eq('id', data.user.id)
      .maybeSingle();

    if (profilError || !profil) {
      // Trigger handle_new_user() absent → insertion manuelle
      const { data: insertData, error: insertError } = await supabase
        .from('profiles')
        .insert({
          id: data.user.id,
          full_name: nomComplet,
          phone: telephone ?? '',
        })
        .select('id, full_name, phone, localite, avatar_url, langue')
        .single();

      if (insertError) {
        // Fallback minimal pour ne pas bloquer l'utilisateur
        return {
          id: data.user.id,
          nomComplet,
          telephone: telephone ?? '',
          localite: '',
          avatarUrl: '',
          langue: 'fr',
        } as Utilisateur;
      }

      return mapProfil(insertData);
    }

    return mapProfil(profil);
  }
);

// ── Déconnexion ───────────────────────────────────────────
export const deconnexion = createAsyncThunk('auth/deconnexion', async () => {
  await supabase.auth.signOut();
});

// ── Charger session ───────────────────────────────────────
export const chargerSession = createAsyncThunk('auth/chargerSession', async () => {
  const { data: { session } } = await supabase.auth.getSession();

  if (!session?.user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, full_name, phone, localite, avatar_url, langue')
    .eq('id', session.user.id)
    .maybeSingle();

  return profile ? mapProfil(profile) : null;
});

// ── Slice ─────────────────────────────────────────────────
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    viderErreur: (state) => { state.erreur = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(connexion.pending, (state) => {
        state.chargement = true;
        state.erreur = null;
      })
      .addCase(connexion.fulfilled, (state, action) => {
        state.chargement = false;
        state.utilisateur = action.payload;
        state.estConnecte = true;
      })
      .addCase(connexion.rejected, (state, action) => {
        state.chargement = false;
        state.erreur = action.payload as string;
      })
      .addCase(inscription.pending, (state) => {
        state.chargement = true;
        state.erreur = null;
      })
      .addCase(inscription.fulfilled, (state, action) => {
        state.chargement = false;
        state.utilisateur = action.payload as Utilisateur;
        state.estConnecte = false;
      })
      .addCase(inscription.rejected, (state, action) => {
        state.chargement = false;
        state.erreur = action.payload as string;
      })
      .addCase(deconnexion.fulfilled, (state) => {
        state.utilisateur = null;
        state.estConnecte = false;
      })
      .addCase(chargerSession.fulfilled, (state, action) => {
        state.utilisateur = action.payload;
        state.estConnecte = !!action.payload;
      });
  },
});

export const { viderErreur } = authSlice.actions;
export default authSlice.reducer;
