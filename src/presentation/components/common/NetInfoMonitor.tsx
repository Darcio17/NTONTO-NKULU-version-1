// src/presentation/components/common/NetInfoMonitor.tsx
// Surveille la connexion internet et met à jour Redux + synchronise les données pending
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import NetInfo from '@react-native-community/netinfo';
import { setConnexionInternet } from '../../store/slices/appSlice';
import { LectureSolRepositoryImpl } from '../../../data/repositories/lectureSol.repository';

const repo = new LectureSolRepositoryImpl();

export default function NetInfoMonitor() {
  const dispatch = useDispatch();
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(async (state) => {
      const connecte = !!(state.isConnected && state.isInternetReachable);
      dispatch(setConnexionInternet(connecte));
      // Synchroniser les données en attente quand on retrouve la connexion
      if (connecte) {
        try { await repo.synchroniserPending(); } catch { /* silencieux */ }
      }
    });
    return unsubscribe;
  }, []);
  return null;
}
