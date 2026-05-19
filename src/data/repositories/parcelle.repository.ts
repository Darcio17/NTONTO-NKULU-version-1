// src/data/repositories/parcelle.repository.ts
// Gestion CRUD des parcelles agricoles via Supabase

import { supabase } from '../../lib/supabase';
import { Parcelle } from '../../domain/entities';
import { ParcelleRepository } from '../../domain/repositories';

// ================================================================
// MAPPER
// ================================================================
const mapRowToEntity = (row: any): Parcelle => ({
  id: row.id,
  userId: row.user_id,
  nom: row.nom,
  superficieHectares: row.superficie_hectares ?? undefined,
  culturePrincipale: row.culture_principale ?? undefined,
  latitude: row.latitude ?? undefined,
  longitude: row.longitude ?? undefined,
  description: row.description ?? undefined,
  actif: row.actif,
  createdAt: new Date(row.created_at),
});

// ================================================================
// IMPLÉMENTATION
// ================================================================
export class ParcelleRepositoryImpl implements ParcelleRepository {

  async listerParcelles(userId: string): Promise<Parcelle[]> {
    const { data, error } = await supabase
      .from('parcelles')
      .select('*')
      .eq('user_id', userId)
      .eq('actif', true)
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Erreur lister parcelles: ${error.message}`);
    return (data ?? []).map(mapRowToEntity);
  }

  async obtenirParcelle(id: string): Promise<Parcelle | null> {
    const { data, error } = await supabase
      .from('parcelles')
      .select('*')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') throw new Error(error.message);
    return data ? mapRowToEntity(data) : null;
  }

  async creerParcelle(parcelle: Omit<Parcelle, 'id' | 'createdAt'>): Promise<Parcelle> {
    const { data, error } = await supabase
      .from('parcelles')
      .insert({
        user_id: parcelle.userId,
        nom: parcelle.nom,
        superficie_hectares: parcelle.superficieHectares ?? null,
        culture_principale: parcelle.culturePrincipale ?? null,
        latitude: parcelle.latitude ?? null,
        longitude: parcelle.longitude ?? null,
        description: parcelle.description ?? null,
        actif: true,
      })
      .select()
      .single();

    if (error) throw new Error(`Erreur création parcelle: ${error.message}`);
    return mapRowToEntity(data);
  }

  async mettreAJourParcelle(id: string, data: Partial<Parcelle>): Promise<Parcelle> {
    const { data: updated, error } = await supabase
      .from('parcelles')
      .update({
        nom: data.nom,
        superficie_hectares: data.superficieHectares,
        culture_principale: data.culturePrincipale,
        latitude: data.latitude,
        longitude: data.longitude,
        description: data.description,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return mapRowToEntity(updated);
  }

  async supprimerParcelle(id: string): Promise<void> {
    // Soft delete — on marque comme inactif plutôt que supprimer
    const { error } = await supabase
      .from('parcelles')
      .update({ actif: false })
      .eq('id', id);

    if (error) throw new Error(error.message);
  }
}
