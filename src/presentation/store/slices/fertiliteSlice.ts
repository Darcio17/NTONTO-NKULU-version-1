// src/presentation/store/slices/fertiliteSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { LectureSol, ParametresSolForm } from '../../../domain/entities';
import { LectureSolRepositoryImpl } from '../../../data/repositories/lectureSol.repository';
import { SauvegarderLectureSolUseCase } from '../../../domain/usecases/fertilite.usecase';

const repo = new LectureSolRepositoryImpl();
const useCase = new SauvegarderLectureSolUseCase(repo);

interface FertiliteState {
  lectures: LectureSol[];
  derniereLecture: LectureSol | null;
  chargement: boolean;
  sauvegarde: boolean;
  erreur: string | null;
}

export const chargerLectures = createAsyncThunk(
  'fertilite/charger',
  async (parcelleId: string) => repo.listerLectures(parcelleId)
);

export const sauvegarderLecture = createAsyncThunk(
  'fertilite/sauvegarder',
  async ({ form, userId }: { form: ParametresSolForm; userId: string }, { rejectWithValue }) => {
    try {
      return await useCase.executer(form, userId);
    } catch (e: any) {
      return rejectWithValue(e.message);
    }
  }
);

export const supprimerLecture = createAsyncThunk(
  'fertilite/supprimer',
  async (id: string) => { await repo.supprimerLecture(id); return id; }
);

const fertiliteSlice = createSlice({
  name: 'fertilite',
  initialState: {
    lectures: [],
    derniereLecture: null,
    chargement: false,
    sauvegarde: false,
    erreur: null,
  } as FertiliteState,
  reducers: {
    viderErreur: (state) => { state.erreur = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(chargerLectures.pending, (state) => { state.chargement = true; })
      .addCase(chargerLectures.fulfilled, (state, action) => {
        state.chargement = false;
        state.lectures = action.payload;
        state.derniereLecture = action.payload[0] ?? null;
      })
      .addCase(chargerLectures.rejected, (state, action) => {
        state.chargement = false;
        state.erreur = action.error.message ?? 'Erreur';
      })
      .addCase(sauvegarderLecture.pending, (state) => { state.sauvegarde = true; state.erreur = null; })
      .addCase(sauvegarderLecture.fulfilled, (state, action) => {
        state.sauvegarde = false;
        state.lectures.unshift(action.payload);
        state.derniereLecture = action.payload;
      })
      .addCase(sauvegarderLecture.rejected, (state, action) => {
        state.sauvegarde = false;
        state.erreur = action.payload as string;
      })
      .addCase(supprimerLecture.fulfilled, (state, action) => {
        state.lectures = state.lectures.filter(l => l.id !== action.payload);
      });
  },
});

export const { viderErreur: viderErreurFertilite } = fertiliteSlice.actions;
export default fertiliteSlice.reducer;
