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

export const connexion = createAsyncThunk(
  'auth/connexion',
  async ({ email, motDePasse }: { email: string; motDePasse: string }, { rejectWithValue }) => {

    console.log('🔐 [CONNEXION] Tentative avec:', email);

    const { data, error } = await supabase.auth.signInWithPassword({ email, password: motDePasse });

    if (error) {
      console.error('❌ [CONNEXION] Erreur Auth:', error.message);
      return rejectWithValue(error.message);
    }

    console.log('✅ [CONNEXION] Auth réussie, user ID:', data.user?.id);

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, full_name, phone, localite, avatar_url, langue') // ← colonnes réelles
      .eq('id', data.user.id)
      .maybeSingle(); // ← ne plante pas si absent

    if (profileError) {
      console.error('❌ [CONNEXION] Erreur profil:', profileError.message);
    } else {
      console.log('✅ [CONNEXION] Profil récupéré:', profile);
    }

    return profile;
  }
);

export const chargerSession = createAsyncThunk('auth/chargerSession', async () => {
  console.log('🔄 [SESSION] Chargement session...');

  const { data: { session } } = await supabase.auth.getSession();

  if (!session?.user) {
    console.log('ℹ️ [SESSION] Aucune session active');
    return null;
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('id, full_name, phone, localite, avatar_url, langue')
    .eq('id', session.user.id)
    .maybeSingle(); // ← idem

  if (error) {
    console.error('❌ [SESSION] Erreur profil:', error.message);
  } else {
    console.log('✅ [SESSION] Profil chargé:', profile);
  }

  return profile;
});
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

    console.log('📝 [INSCRIPTION] Données reçues par le thunk:');
    console.log('   - email     :', email);
    console.log('   - nomComplet:', nomComplet);
    console.log('   - telephone :', telephone ?? '(vide)');
    console.log('   - motDePasse: [masqué, longueur:', motDePasse.length, ']');

    console.log('🚀 [INSCRIPTION] Envoi vers Supabase Auth...');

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

    if (error) {
      console.error('❌ [INSCRIPTION] Erreur Supabase Auth signUp:', error.message);
      console.error('   Code erreur:', error.status);
      return rejectWithValue(error.message);
    }

    if (!data.user) {
      console.error('❌ [INSCRIPTION] Aucun utilisateur retourné par Supabase');
      return rejectWithValue('Erreur création compte');
    }

    console.log('✅ [INSCRIPTION] Compte Auth créé avec succès !');
    console.log('   - User ID   :', data.user.id);
    console.log('   - Email     :', data.user.email);
    console.log('   - Metadata  :', data.user.user_metadata);
    console.log('   - Session   :', data.session ? 'active' : 'null (email confirmation requise?)');

    // Vérification si le trigger a créé le profil
    console.log('🔍 [INSCRIPTION] Vérification du profil en base...');

    const { data: profil, error: profilError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    if (profilError) {
      console.warn('⚠️ [INSCRIPTION] Profil introuvable en base (trigger absent ?):', profilError.message);
      console.log('   → Tentative d\'insertion manuelle du profil...');

      const { data: insertData, error: insertError } = await supabase
        .from('profiles')
        .insert({
          id: data.user.id,
          full_name: nomComplet,
          email,
          telephone: telephone ?? '',
        })
        .select()
        .single();

      if (insertError) {
        console.error('❌ [INSCRIPTION] Échec insertion manuelle:', insertError.message);
        console.error('   Détails:', insertError.details);
        console.error('   Hint   :', insertError.hint);
        // On ne bloque pas — le compte Auth est créé
      } else {
        console.log('✅ [INSCRIPTION] Profil inséré manuellement:', insertData);
      }
    } else {
      console.log('✅ [INSCRIPTION] Profil trouvé en base (trigger OK):', profil);
    }

    return { id: data.user.id, full_name: nomComplet, telephone };
  }
);

export const deconnexion = createAsyncThunk('auth/deconnexion', async () => {
  console.log('🚪 [DECONNEXION] Déconnexion en cours...');
  await supabase.auth.signOut();
  console.log('✅ [DECONNEXION] Déconnecté avec succès');
});

export const chargerSession = createAsyncThunk('auth/chargerSession', async () => {
  console.log('🔄 [SESSION] Chargement de la session...');

  const { data: { session } } = await supabase.auth.getSession();

  if (!session?.user) {
    console.log('ℹ️ [SESSION] Aucune session active');
    return null;
  }

  console.log('✅ [SESSION] Session trouvée, user ID:', session.user.id);

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', session.user.id)
    .single();

  if (error) {
    console.error('❌ [SESSION] Erreur récupération profil:', error.message);
  } else {
    console.log('✅ [SESSION] Profil chargé:', profile);
  }

  return profile;
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    viderErreur: (state) => { state.erreur = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(connexion.pending, (state) => {
        console.log('⏳ [REDUX] connexion.pending');
        state.chargement = true; state.erreur = null;
      })
      .addCase(connexion.fulfilled, (state, action) => {
        console.log('✅ [REDUX] connexion.fulfilled, payload:', action.payload);
        state.chargement = false;
        state.utilisateur = action.payload;
        state.estConnecte = true;
      })
      .addCase(connexion.rejected, (state, action) => {
        console.error('❌ [REDUX] connexion.rejected, erreur:', action.payload);
        state.chargement = false;
        state.erreur = action.payload as string;
      })
      .addCase(inscription.pending, (state) => {
        console.log('⏳ [REDUX] inscription.pending');
        state.chargement = true; state.erreur = null;
      })
      .addCase(inscription.fulfilled, (state, action) => {
        console.log('✅ [REDUX] inscription.fulfilled, payload:', action.payload);
        state.chargement = false;
        state.utilisateur = action.payload as any;
        state.estConnecte = true;
      })
      .addCase(inscription.rejected, (state, action) => {
        console.error('❌ [REDUX] inscription.rejected, erreur:', action.payload);
        state.chargement = false;
        state.erreur = action.payload as string;
      })
      .addCase(deconnexion.fulfilled, (state) => {
        console.log('✅ [REDUX] deconnexion.fulfilled');
        state.utilisateur = null;
        state.estConnecte = false;
      })
      .addCase(chargerSession.fulfilled, (state, action) => {
        console.log('✅ [REDUX] chargerSession.fulfilled, connecté:', !!action.payload);
        state.utilisateur = action.payload;
        state.estConnecte = !!action.payload;
      });
  },
});

export const { viderErreur } = authSlice.actions;
export default authSlice.reducer;