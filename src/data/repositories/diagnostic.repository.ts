// src/data/repositories/diagnostic.repository.ts
import { supabase } from '../../lib/supabase';
import { DiagnosticPlante } from '../../domain/entities';
import { DiagnosticRepository } from '../../domain/repositories';
import * as FileSystem from 'expo-file-system';

function mapRow(row: any): DiagnosticPlante {
  return {
    id: row.id,
    parcelleId: row.parcelle_id,
    userId: row.user_id,
    imageUrl: row.image_url ?? undefined,
    imageLocalePath: row.image_locale_path ?? undefined,
    maladieDetectee: row.maladie_detectee ?? undefined,
    maladieNomLocal: row.maladie_nom_local ?? undefined,
    scoreConfiance: row.score_confiance ?? undefined,
    niveauGravite: row.niveau_gravite ?? undefined,
    traitementRecommande: row.traitement_recommande ?? undefined,
    partiePlante: row.partie_plante ?? undefined,
    sourceAnalyse: row.source_analyse,
    cultureConcernee: row.culture_concernee ?? undefined,
    notes: row.notes ?? undefined,
    syncStatus: row.sync_status,
    createdAt: new Date(row.created_at),
  };
}

export class DiagnosticRepositoryImpl implements DiagnosticRepository {
  async listerDiagnostics(parcelleId: string): Promise<DiagnosticPlante[]> {
    const { data, error } = await supabase
      .from('diagnostics_plantes')
      .select('*')
      .eq('parcelle_id', parcelleId)
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapRow);
  }

  async sauvegarderDiagnostic(
    diagnostic: Omit<DiagnosticPlante, 'id' | 'createdAt' | 'syncStatus'>
  ): Promise<DiagnosticPlante> {
    const { data, error } = await supabase
      .from('diagnostics_plantes')
      .insert({
        parcelle_id: diagnostic.parcelleId,
        user_id: diagnostic.userId,
        image_url: diagnostic.imageUrl ?? null,
        image_locale_path: diagnostic.imageLocalePath ?? null,
        maladie_detectee: diagnostic.maladieDetectee ?? null,
        maladie_nom_local: diagnostic.maladieNomLocal ?? null,
        score_confiance: diagnostic.scoreConfiance ?? null,
        niveau_gravite: diagnostic.niveauGravite ?? null,
        traitement_recommande: diagnostic.traitementRecommande ?? null,
        partie_plante: diagnostic.partiePlante ?? null,
        source_analyse: diagnostic.sourceAnalyse,
        culture_concernee: diagnostic.cultureConcernee ?? null,
        notes: diagnostic.notes ?? null,
        sync_status: 'synced',
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return mapRow(data);
  }

  async supprimerDiagnostic(id: string): Promise<void> {
    const { error } = await supabase.from('diagnostics_plantes').delete().eq('id', id);
    if (error) throw new Error(error.message);
  }

  async uploaderImage(localPath: string, userId: string): Promise<string> {
    const base64 = await FileSystem.readAsStringAsync(localPath, {
      encoding: FileSystem.EncodingType.Base64,
    });
    // Conversion base64 → ArrayBuffer sans dépendance externe
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

    const nomFichier = `${userId}/${Date.now()}.jpg`;
    const { data, error } = await supabase.storage
      .from('diagnostics')
      .upload(nomFichier, bytes.buffer, { contentType: 'image/jpeg', upsert: false });
    if (error) throw new Error(`Upload: ${error.message}`);

    const { data: urlData } = supabase.storage.from('diagnostics').getPublicUrl(data.path);
    return urlData.publicUrl;
  }
}
