// src/presentation/store/slices/alerteSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Alerte } from '../../../domain/entities';

const alerteSlice = createSlice({
  name: 'alertes',
  initialState: { alertes: [] as Alerte[], nonLues: 0 },
  reducers: {
    setAlertes: (state, action: PayloadAction<Alerte[]>) => {
      state.alertes = action.payload;
      state.nonLues = action.payload.filter(a => !a.lue).length;
    },
    marquerLue: (state, action: PayloadAction<string>) => {
      const idx = state.alertes.findIndex(a => a.id === action.payload);
      if (idx !== -1) { state.alertes[idx].lue = true; state.nonLues = Math.max(0, state.nonLues - 1); }
    },
    ajouterAlerte: (state, action: PayloadAction<Alerte>) => {
      state.alertes.unshift(action.payload);
      if (!action.payload.lue) state.nonLues++;
    },
  },
});
export const { setAlertes, marquerLue, ajouterAlerte } = alerteSlice.actions;
export default alerteSlice.reducer;
