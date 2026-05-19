// src/presentation/store/slices/meteoSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { DonneeMeteo } from '../../../domain/entities';

const meteoSlice = createSlice({
  name: 'meteo',
  initialState: {
    donneeActuelle: null as DonneeMeteo | null,
    chargement: false,
    derniereMAJ: null as string | null,
  },
  reducers: {
    setMeteo: (state, action: PayloadAction<DonneeMeteo>) => {
      state.donneeActuelle = action.payload;
      state.derniereMAJ = new Date().toISOString();
    },
    setChargementMeteo: (state, action: PayloadAction<boolean>) => { state.chargement = action.payload; },
  },
});
export const { setMeteo, setChargementMeteo } = meteoSlice.actions;
export default meteoSlice.reducer;
