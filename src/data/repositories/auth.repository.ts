// src/data/repositories/auth.repository.ts
import { supabase } from '../../lib/supabase';
import { Utilisateur } from '../../domain/entities';
import { AuthRepository } from '../../domain/repositories';

function mapProfile(row: any): Utilisateur {
  return {
    id: row.id,
    nomComplet: row.full_name,
    telephone: row.phone ?? undefined,
    localite: row.localite ?? undefined,
    avatarUrl: row.avatar_url ?? undefined,
    langue: row.langue ?? 'fr',
  };
}

export class AuthRepositoryImpl implements AuthRepository {
  async connexion(email: string, motDePasse: string): Promise<Utilisateur> {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password: motDePasse });
    if (error) throw new Error(error.message);
    const { data: profile, error: pErr } = await supabase
      .from('profiles').select('*').eq('id', data.user.id).single();
    if (pErr) throw new Error(pErr.message);
    return mapProfile(profile);
  }

  async inscription(email: string, motDePasse: string, nomComplet: string): Promise<Utilisateur> {
    const { data, error } = await supabase.auth.signUp({ email, password: motDePasse });
    if (error) throw new Error(error.message);
    if (!data.user) throw new Error('Utilisateur non créé');
    const { data: profile, error: pErr } = await supabase
      .from('profiles').insert({ id: data.user.id, full_name: nomComplet }).select().single();
    if (pErr) throw new Error(pErr.message);
    return mapProfile(profile);
  }

  async deconnexion(): Promise<void> {
    await supabase.auth.signOut();
  }

  async utilisateurCourant(): Promise<Utilisateur | null> {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return null;
    const { data: profile } = await supabase
      .from('profiles').select('*').eq('id', session.user.id).single();
    return profile ? mapProfile(profile) : null;
  }

  async mettreAJourProfil(id: string, data: Partial<Utilisateur>): Promise<Utilisateur> {
    const { data: updated, error } = await supabase
      .from('profiles')
      .update({
        full_name: data.nomComplet,
        phone: data.telephone,
        localite: data.localite,
        langue: data.langue,
      })
      .eq('id', id).select().single();
    if (error) throw new Error(error.message);
    return mapProfile(updated);
  }
}
