// src/presentation/store/slices/diagnosticSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { DiagnosticPlante } from '../../../domain/entities';

interface DiagnosticState {
  diagnostics: DiagnosticPlante[];
  chargement: boolean;
  analyse: boolean;
  erreur: string | null;
}

const diagnosticSlice = createSlice({
  name: 'diagnostic',
  initialState: { diagnostics: [], chargement: false, analyse: false, erreur: null } as DiagnosticState,
  reducers: {
    ajouterDiagnostic: (state, action: PayloadAction<DiagnosticPlante>) => {
      state.diagnostics.unshift(action.payload);
    },
    setDiagnostics: (state, action: PayloadAction<DiagnosticPlante[]>) => {
      state.diagnostics = action.payload;
    },
    supprimerDiagnostic: (state, action: PayloadAction<string>) => {
      state.diagnostics = state.diagnostics.filter(d => d.id !== action.payload);
    },
    setAnalyse: (state, action: PayloadAction<boolean>) => { state.analyse = action.payload; },
    viderErreurDiag: (state) => { state.erreur = null; },
  },
});
export const { ajouterDiagnostic, setDiagnostics, supprimerDiagnostic, setAnalyse, viderErreurDiag } = diagnosticSlice.actions;
export default diagnosticSlice.reducer;
