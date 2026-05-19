// src/data/repositories/irrigation.repository.ts
import { supabase } from '../../lib/supabase';
import { SessionIrrigation } from '../../domain/entities';
import { IrrigationRepository } from '../../domain/repositories';

function mapRow(row: any): SessionIrrigation {
  return {
    id: row.id,
    parcelleId: row.parcelle_id,
    userId: row.user_id,
    humiditeAvantPct: row.humidite_avant_pct ?? undefined,
    humiditeApresPct: row.humidite_apres_pct ?? undefined,
    volumeEauLitres: row.volume_eau_litres ?? undefined,
    dureeMinutes: row.duree_minutes ?? undefined,
    temperatureAir: row.temperature_air ?? undefined,
    typeSol: row.type_sol ?? undefined,
    methodeArrosage: row.methode_arrosage ?? undefined,
    recommandationProchainDate: row.recommandation_prochaine_date
      ? new Date(row.recommandation_prochaine_date) : undefined,
    recommandationVolumeLitres: row.recommandation_volume_litres ?? undefined,
    scoreUrgence: row.score_urgence ?? undefined,
    commandeIot: row.commande_iot,
    statut: row.statut,
    notes: row.notes ?? undefined,
    syncStatus: row.sync_status,
    dateIrrigation: new Date(row.date_irrigation),
  };
}

export class IrrigationRepositoryImpl implements IrrigationRepository {
  async listerSessions(parcelleId: string): Promise<SessionIrrigation[]> {
    const { data, error } = await supabase
      .from('sessions_irrigation')
      .select('*')
      .eq('parcelle_id', parcelleId)
      .order('date_irrigation', { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapRow);
  }

  async sauvegarderSession(
    session: Omit<SessionIrrigation, 'id' | 'syncStatus'>
  ): Promise<SessionIrrigation> {
    const { data, error } = await supabase
      .from('sessions_irrigation')
      .insert({
        parcelle_id: session.parcelleId,
        user_id: session.userId,
        humidite_avant_pct: session.humiditeAvantPct ?? null,
        humidite_apres_pct: session.humiditeApresPct ?? null,
        volume_eau_litres: session.volumeEauLitres ?? null,
        duree_minutes: session.dureeMinutes ?? null,
        temperature_air: session.temperatureAir ?? null,
        type_sol: session.typeSol ?? null,
        methode_arrosage: session.methodeArrosage ?? null,
        recommandation_prochaine_date: session.recommandationProchainDate?.toISOString() ?? null,
        recommandation_volume_litres: session.recommandationVolumeLitres ?? null,
        score_urgence: session.scoreUrgence ?? null,
        commande_iot: session.commandeIot,
        statut: session.statut,
        notes: session.notes ?? null,
        date_irrigation: session.dateIrrigation.toISOString(),
        sync_status: 'synced',
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return mapRow(data);
  }

  async mettreAJourSession(id: string, data: Partial<SessionIrrigation>): Promise<SessionIrrigation> {
    const { data: updated, error } = await supabase
      .from('sessions_irrigation')
      .update({ statut: data.statut, notes: data.notes })
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return mapRow(updated);
  }

  async supprimerSession(id: string): Promise<void> {
    const { error } = await supabase.from('sessions_irrigation').delete().eq('id', id);
    if (error) throw new Error(error.message);
  }
}
