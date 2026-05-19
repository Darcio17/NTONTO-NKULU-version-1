// src/presentation/store/index.ts
// Configuration Redux Toolkit avec persist

import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { combineReducers } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import parcelleReducer from './slices/parcelleSlice';
import fertiliteReducer from './slices/fertiliteSlice';
import diagnosticReducer from './slices/diagnosticSlice';
import irrigationReducer from './slices/irrigationSlice';
import meteoReducer from './slices/meteoSlice';
import alerteReducer from './slices/alerteSlice';
import appReducer from './slices/appSlice';

const rootReducer = combineReducers({
  auth: authReducer,
  parcelles: parcelleReducer,
  fertilite: fertiliteReducer,
  diagnostic: diagnosticReducer,
  irrigation: irrigationReducer,
  meteo: meteoReducer,
  alertes: alerteReducer,
  app: appReducer,
});

// Persister: auth + meteo en cache local
const persistConfig = {
  key: 'ntoto-nkulu-root',
  storage: AsyncStorage,
  whitelist: ['auth', 'meteo', 'app'],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
