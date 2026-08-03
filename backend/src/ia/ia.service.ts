import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

// ── Types ─────────────────────────────────────────────────────────
interface DonneesSol {
  azoteN?: number;
  phosphoreP?: number;
  potassiumK?: number;
  ph?: number;
  humiditePct?: number;
  temperatureSol?: number;
  conductiviteEc?: number;
}

export interface ResultatFertilite {
  score: number;
  classification: 'fertile' | 'moyen' | 'pauvre';
  culturesRecommandees: string[];
  engraisRecommande?: string;
  dosageEngrais?: string;
}

export interface ResultatDetection {
  maladie?: string;
  maladieNomLocal?: string;
  confiance: number;
  gravite?: 'faible' | 'modéré' | 'critique' | 'sain';
  traitement?: string;
}

interface DonneesIrrigation {
  humiditePct?: number;
  temperatureAir?: number;
  typeSol?: string;
}

export interface ResultatIrrigation {
  volumeLitres: number;
  urgence: number;
  prochainDate: Date;
}

// ── Service ────────────────────────────────────────────────────────
@Injectable()
export class IaService {
  private readonly logger = new Logger(IaService.name);
  private readonly iaUrl: string;

  constructor(private readonly config: ConfigService) {
    this.iaUrl = this.config.get<string>('IA_SERVICE_URL') ?? 'http://localhost:8000';
  }

  // ── Analyse fertilité sol (NPK + pH) ────────────────────────────
  async analyserFertilite(donnees: DonneesSol): Promise<ResultatFertilite> {
    try {
      // Appel vers le microservice Python IA (quand il sera prêt)
      const res = await fetch(`${this.iaUrl}/predict/fertilite`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(donnees),
        signal: AbortSignal.timeout(10_000),
      });
      if (res.ok) return res.json();
    } catch {
      this.logger.warn('Microservice IA indisponible — calcul local activé');
    }
    // Fallback : algorithme déterministe local (opérationnel sans Python)
    return this.calculerFertiliteLocal(donnees);
  }

  // ── Détection maladie plante (image) ────────────────────────────
  async detecterMaladie(imageBase64: string, culture?: string): Promise<ResultatDetection> {
    try {
      const res = await fetch(`${this.iaUrl}/predict/maladie`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: imageBase64, culture }),
        signal: AbortSignal.timeout(30_000),
      });
      if (res.ok) return res.json();
    } catch {
      this.logger.warn('Microservice IA indisponible — analyse non disponible');
    }
    // Fallback : résultat neutre si Python non disponible
    return {
      confiance: 0,
      gravite: 'sain',
      traitement: 'Microservice IA non disponible — analyse manuelle recommandée',
    };
  }

  // ── Recommandation irrigation ─────────────────────────────────
  async recommanderIrrigation(donnees: DonneesIrrigation): Promise<ResultatIrrigation> {
    try {
      const res = await fetch(`${this.iaUrl}/predict/irrigation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(donnees),
        signal: AbortSignal.timeout(10_000),
      });
      if (res.ok) return res.json();
    } catch {
      this.logger.warn('Microservice IA indisponible — recommandation locale');
    }
    return this.recommanderIrrigationLocal(donnees);
  }

  // ── Upload image vers Supabase Storage ──────────────────────────
  async uploaderImage(imageBase64: string, userId: string): Promise<string> {
    const supabaseUrl = this.config.get<string>('SUPABASE_URL');
    const serviceKey  = this.config.get<string>('SUPABASE_SERVICE_ROLE_KEY');

    if (!supabaseUrl || !serviceKey) return '';

    const buffer   = Buffer.from(imageBase64, 'base64');
    const filename = `${userId}/${Date.now()}.jpg`;

    const res = await fetch(
      `${supabaseUrl}/storage/v1/object/diagnostics/${filename}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${serviceKey}`,
          'Content-Type': 'image/jpeg',
        },
        body: buffer,
      },
    );

    if (!res.ok) {
      this.logger.error('Upload image échoué');
      return '';
    }

    return `${supabaseUrl}/storage/v1/object/public/diagnostics/${filename}`;
  }

  // ── Calcul fertilité local (fallback sans Python) ───────────────
  private calculerFertiliteLocal(d: DonneesSol): ResultatFertilite {
    let score = 50;

    // NPK — chaque nutriment contribue au score
    if (d.azoteN !== undefined)    score += d.azoteN >= 40 ? 10 : d.azoteN >= 20 ? 5 : -10;
    if (d.phosphoreP !== undefined) score += d.phosphoreP >= 20 ? 10 : d.phosphoreP >= 10 ? 5 : -8;
    if (d.potassiumK !== undefined) score += d.potassiumK >= 150 ? 10 : d.potassiumK >= 80 ? 5 : -8;

    // pH — optimal entre 5.5 et 7.0 pour la plupart des cultures tropicales
    if (d.ph !== undefined) {
      if (d.ph >= 5.5 && d.ph <= 7.0) score += 10;
      else if (d.ph < 4.5 || d.ph > 8.0) score -= 15;
      else score -= 5;
    }

    // Humidité
    if (d.humiditePct !== undefined) {
      if (d.humiditePct >= 40 && d.humiditePct <= 80) score += 5;
      else score -= 5;
    }

    score = Math.max(0, Math.min(100, score));

    const classification: ResultatFertilite['classification'] =
      score >= 65 ? 'fertile' : score >= 35 ? 'moyen' : 'pauvre';

    const tableauEngrais: Record<string, { engrais: string; dosage: string }> = {
      pauvre: { engrais: 'NPK 15-15-15', dosage: '300 kg/ha' },
      moyen:  { engrais: 'Urée 46%',     dosage: '150 kg/ha' },
      fertile:{ engrais: 'Compost organique', dosage: '3 t/ha' },
    };

    const culturesTropicales: Record<string, string[]> = {
      fertile: ['Manioc', 'Maïs', 'Plantain', 'Igname', 'Tomate'],
      moyen:   ['Manioc', 'Arachide', 'Soja', 'Patate douce'],
      pauvre:  ['Manioc', 'Arachide', 'Mil'],
    };

    return {
      score,
      classification,
      culturesRecommandees: culturesTropicales[classification],
      engraisRecommande: tableauEngrais[classification].engrais,
      dosageEngrais: tableauEngrais[classification].dosage,
    };
  }

  // ── Recommandation irrigation locale ────────────────────────────
  private recommanderIrrigationLocal(d: DonneesIrrigation): ResultatIrrigation {
    const hum     = d.humiditePct ?? 50;
    const temp    = d.temperatureAir ?? 28;
    const urgence = Math.max(0, Math.min(100, (60 - hum) * 2 + (temp - 25) * 2));

    // Volume de base selon type de sol
    const baseVolume: Record<string, number> = {
      'Argileux': 15, 'Limoneux': 20, 'Sableux': 30,
    };
    const volumeLitres = (baseVolume[d.typeSol ?? ''] ?? 20) * (1 + urgence / 100);

    const prochainDate = new Date();
    prochainDate.setHours(prochainDate.getHours() + (urgence > 70 ? 12 : urgence > 40 ? 24 : 48));

    return { volumeLitres: Math.round(volumeLitres), urgence, prochainDate };
  }
}
