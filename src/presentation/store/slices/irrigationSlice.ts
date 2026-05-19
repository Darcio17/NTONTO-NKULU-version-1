// src/presentation/store/slices/irrigationSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { SessionIrrigation } from '../../../domain/entities';

const irrigationSlice = createSlice({
  name: 'irrigation',
  initialState: { sessions: [] as SessionIrrigation[], chargement: false, erreur: null as string | null },
  reducers: {
    setSessions: (state, action: PayloadAction<SessionIrrigation[]>) => { state.sessions = action.payload; },
    ajouterSession: (state, action: PayloadAction<SessionIrrigation>) => { state.sessions.unshift(action.payload); },
    viderErreurIrrigation: (state) => { state.erreur = null; },
  },
});
export const { setSessions, ajouterSession, viderErreurIrrigation } = irrigationSlice.actions;
export default irrigationSlice.reducer;
