// src/presentation/store/slices/parcelleSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Parcelle } from '../../../domain/entities';
import { ParcelleRepositoryImpl } from '../../../data/repositories/parcelle.repository';

const parcelleRepo = new ParcelleRepositoryImpl();

interface ParcelleState {
  parcelles: Parcelle[];
  parcelleActive: Parcelle | null;
  chargement: boolean;
  erreur: string | null;
}

export const chargerParcelles = createAsyncThunk(
  'parcelles/charger',
  async (userId: string) => parcelleRepo.listerParcelles(userId)
);

export const creerParcelle = createAsyncThunk(
  'parcelles/creer',
  async (parcelle: Omit<Parcelle, 'id' | 'createdAt'>, { rejectWithValue }) => {
    try { return await parcelleRepo.creerParcelle(parcelle); }
    catch (e: any) { return rejectWithValue(e.message); }
  }
);

export const mettreAJourParcelle = createAsyncThunk(
  'parcelles/mettreAJour',
  async ({ id, data }: { id: string; data: Partial<Parcelle> }) =>
    parcelleRepo.mettreAJourParcelle(id, data)
);

export const supprimerParcelle = createAsyncThunk(
  'parcelles/supprimer',
  async (id: string) => { await parcelleRepo.supprimerParcelle(id); return id; }
);

const parcelleSlice = createSlice({
  name: 'parcelles',
  initialState: { parcelles: [], parcelleActive: null, chargement: false, erreur: null } as ParcelleState,
  reducers: {
    setParcelleActive: (state, action: PayloadAction<Parcelle | null>) => {
      state.parcelleActive = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(chargerParcelles.pending, (state) => { state.chargement = true; })
      .addCase(chargerParcelles.fulfilled, (state, action) => {
        state.chargement = false;
        state.parcelles = action.payload;
        if (!state.parcelleActive && action.payload.length > 0) {
          state.parcelleActive = action.payload[0];
        }
      })
      .addCase(chargerParcelles.rejected, (state, action) => {
        state.chargement = false;
        state.erreur = action.error.message ?? 'Erreur';
      })
      .addCase(creerParcelle.fulfilled, (state, action) => {
        state.parcelles.unshift(action.payload);
        state.parcelleActive = action.payload;
      })
      .addCase(mettreAJourParcelle.fulfilled, (state, action) => {
        const idx = state.parcelles.findIndex(p => p.id === action.payload.id);
        if (idx !== -1) state.parcelles[idx] = action.payload;
      })
      .addCase(supprimerParcelle.fulfilled, (state, action) => {
        state.parcelles = state.parcelles.filter(p => p.id !== action.payload);
        if (state.parcelleActive?.id === action.payload) {
          state.parcelleActive = state.parcelles[0] ?? null;
        }
      });
  },
});

export const { setParcelleActive } = parcelleSlice.actions;
export default parcelleSlice.reducer;
