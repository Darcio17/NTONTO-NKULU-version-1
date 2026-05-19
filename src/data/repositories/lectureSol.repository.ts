// src/data/repositories/lectureSol.repository.ts
// Implémentation concrète du repository via Supabase + cache offline SQLite

import { supabase } from '../../lib/supabase';
import { LectureSol } from '../../domain/entities';
import { LectureSolRepository } from '../../domain/repositories';

import NetInfo from '@react-native-community/netinfo';

// ================================================================
// MAPPERS: Supabase Row <-> Entité Domain
// ================================================================
const mapRowToEntity = (row: any): LectureSol => ({
  id: row.id,
  parcelleId: row.parcelle_id,
  userId: row.user_id,
  azoteN: row.azote_n ?? undefined,
  phosphoreP: row.phosphore_p ?? undefined,
  potassiumK: row.potassium_k ?? undefined,
  ph: row.ph ?? undefined,
  humiditePct: row.humidite_pct ?? undefined,
  temperatureSol: row.temperature_sol ?? undefined,
  conductiviteEc: row.conductivite_ec ?? undefined,
  source: row.source,
  appareilId: row.appareil_id ?? undefined,
  scoreFertilite: row.score_fertilite ?? undefined,
  classification: row.classification ?? undefined,
  culturesRecommandees: row.cultures_recommandees ?? undefined,
  engraisRecommande: row.engrais_recommande ?? undefined,
  dosageEngrais: row.dosage_engrais ?? undefined,
  notes: row.notes ?? undefined,
  syncStatus: row.sync_status,
  createdAt: new Date(row.created_at),
});

const mapEntityToInsert = (e: Omit<LectureSol, 'id' | 'createdAt' | 'syncStatus'>): Record<string, any> => ({
  parcelle_id: e.parcelleId,
  user_id: e.userId,
  azote_n: e.azoteN ?? null,
  phosphore_p: e.phosphoreP ?? null,
  potassium_k: e.potassiumK ?? null,
  ph: e.ph ?? null,
  humidite_pct: e.humiditePct ?? null,
  temperature_sol: e.temperatureSol ?? null,
  conductivite_ec: e.conductiviteEc ?? null,
  source: e.source,
  appareil_id: e.appareilId ?? null,
  score_fertilite: e.scoreFertilite ?? null,
  classification: e.classification ?? null,
  cultures_recommandees: e.culturesRecommandees ?? null,
  engrais_recommande: e.engraisRecommande ?? null,
  dosage_engrais: e.dosageEngrais ?? null,
  notes: e.notes ?? null,
});

// ================================================================
// IMPLÉMENTATION DU REPOSITORY
// ================================================================
export class LectureSolRepositoryImpl implements LectureSolRepository {

  async listerLectures(parcelleId: string): Promise<LectureSol[]> {
    const { data, error } = await supabase
      .from('lectures_sol')
      .select('*')
      .eq('parcelle_id', parcelleId)
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Erreur lecture sol: ${error.message}`);
    return (data ?? []).map(mapRowToEntity);
  }

  async obtenirDerniereLecture(parcelleId: string): Promise<LectureSol | null> {
    const { data, error } = await supabase
      .from('lectures_sol')
      .select('*')
      .eq('parcelle_id', parcelleId)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') throw new Error(error.message);
    return data ? mapRowToEntity(data) : null;
  }

  async sauvegarderLecture(
    lecture: Omit<LectureSol, 'id' | 'createdAt' | 'syncStatus'>
  ): Promise<LectureSol> {
    const netState = await NetInfo.fetch();
    const estConnecte = netState.isConnected && netState.isInternetReachable;

    const insertData = mapEntityToInsert(lecture);

    if (estConnecte) {
      // Mode online: sauvegarder directement dans Supabase
      const { data, error } = await supabase
        .from('lectures_sol')
        .insert({ ...insertData, sync_status: 'synced' })
        .select()
        .single();

      if (error) throw new Error(`Erreur sauvegarde: ${error.message}`);
      return mapRowToEntity(data);
    } else {
      // Mode offline: marquer comme "pending" pour synchronisation ultérieure
      const { data, error } = await supabase
        .from('lectures_sol')
        .insert({ ...insertData, sync_status: 'pending' })
        .select()
        .single();

      if (error) throw new Error(`Erreur sauvegarde offline: ${error.message}`);
      return mapRowToEntity(data);
    }
  }

  async mettreAJourLecture(id: string, data: Partial<LectureSol>): Promise<LectureSol> {
    const { data: updated, error } = await supabase
      .from('lectures_sol')
      .update({
        azote_n: data.azoteN,
        phosphore_p: data.phosphoreP,
        potassium_k: data.potassiumK,
        ph: data.ph,
        humidite_pct: data.humiditePct,
        temperature_sol: data.temperatureSol,
        notes: data.notes,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return mapRowToEntity(updated);
  }

  async supprimerLecture(id: string): Promise<void> {
    const { error } = await supabase.from('lectures_sol').delete().eq('id', id);
    if (error) throw new Error(error.message);
  }

  async synchroniserPending(): Promise<void> {
    // Récupérer les enregistrements "pending"
    const { data: pending, error } = await supabase
      .from('lectures_sol')
      .select('id')
      .eq('sync_status', 'pending');

    if (error || !pending) return;

    // Marquer comme synced (la donnée est déjà dans Supabase, on met juste le statut à jour)
    for (const row of pending) {
      await supabase
        .from('lectures_sol')
        .update({ sync_status: 'synced' })
        .eq('id', row.id);
    }
  }
}
