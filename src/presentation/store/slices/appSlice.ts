// src/presentation/store/slices/appSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

const appSlice = createSlice({
  name: 'app',
  initialState: {
    estConnecteInternet: true,
    onboardingTermine: false,
    langue: 'fr' as 'fr' | 'ln',
    syncEnCours: false,
    itemsEnAttente: 0,
  },
  reducers: {
    setConnexionInternet: (state, action: PayloadAction<boolean>) => { state.estConnecteInternet = action.payload; },
    setOnboardingTermine: (state) => { state.onboardingTermine = true; },
    setLangue: (state, action: PayloadAction<'fr' | 'ln'>) => { state.langue = action.payload; },
    setSyncEnCours: (state, action: PayloadAction<boolean>) => { state.syncEnCours = action.payload; },
    setItemsEnAttente: (state, action: PayloadAction<number>) => { state.itemsEnAttente = action.payload; },
  },
});
export const { setConnexionInternet, setOnboardingTermine, setLangue, setSyncEnCours, setItemsEnAttente } = appSlice.actions;
export default appSlice.reducer;
