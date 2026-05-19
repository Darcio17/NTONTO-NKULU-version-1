// src/presentation/hooks/useParcelles.ts
import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from './useStore';
import { chargerParcelles, creerParcelle, setParcelleActive } from '../store/slices/parcelleSlice';
import { Parcelle } from '../../domain/entities';

export function useParcelles() {
  const dispatch = useAppDispatch();
  const { parcelles, parcelleActive, chargement, erreur } = useAppSelector(s => s.parcelles);
  const userId = useAppSelector(s => s.auth.utilisateur?.id);

  useEffect(() => {
    if (userId) dispatch(chargerParcelles(userId));
  }, [userId]);

  const selectionnerParcelle = (p: Parcelle) => dispatch(setParcelleActive(p));

  const nouvelleParcelle = async (data: Omit<Parcelle, 'id' | 'createdAt'>) => {
    if (!userId) return;
    return dispatch(creerParcelle({ ...data, userId }));
  };

  return { parcelles, parcelleActive, chargement, erreur, selectionnerParcelle, nouvelleParcelle };
}
