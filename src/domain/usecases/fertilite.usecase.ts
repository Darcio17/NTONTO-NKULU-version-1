// src/domain/usecases/fertilite.usecase.ts
// Logique métier pour l'analyse de fertilité du sol

import { LectureSol, ParametresSolForm } from '../entities';
import { LectureSolRepository } from '../repositories';

// ====================================================================
// CALCUL DU SCORE DE FERTILITÉ (règles agro-locales Congo-Brazzaville)
// Remplace temporairement le modèle ML TFLite
// ====================================================================
export function calculerScoreFertilite(lecture: Partial<LectureSol>): {
  score: number;
  classification: 'fertile' | 'moyen' | 'pauvre';
  culturesRecommandees: string[];
  engraisRecommande: string;
  dosageEngrais: string;
} {
  let score = 0;
  let points = 0;

  // Azote N (idéal: 30–60 mg/kg)
  if (lecture.azoteN !== undefined) {
    if (lecture.azoteN >= 30 && lecture.azoteN <= 60) score += 25;
    else if (lecture.azoteN >= 15 && lecture.azoteN < 30) score += 15;
    else if (lecture.azoteN > 60) score += 18;
    else score += 5;
    points++;
  }

  // Phosphore P (idéal: 15–30 mg/kg)
  if (lecture.phosphoreP !== undefined) {
    if (lecture.phosphoreP >= 15 && lecture.phosphoreP <= 30) score += 25;
    else if (lecture.phosphoreP >= 8 && lecture.phosphoreP < 15) score += 15;
    else score += 5;
    points++;
  }

  // Potassium K (idéal: 150–250 mg/kg)
  if (lecture.potassiumK !== undefined) {
    if (lecture.potassiumK >= 150 && lecture.potassiumK <= 250) score += 25;
    else if (lecture.potassiumK >= 80 && lecture.potassiumK < 150) score += 15;
    else score += 5;
    points++;
  }

  // pH (idéal: 6.0–7.0 pour la plupart des cultures tropicales)
  if (lecture.ph !== undefined) {
    if (lecture.ph >= 6.0 && lecture.ph <= 7.0) score += 25;
    else if (lecture.ph >= 5.5 && lecture.ph < 6.0) score += 15;
    else if (lecture.ph > 7.0 && lecture.ph <= 7.5) score += 15;
    else score += 5;
    points++;
  }

  // Normaliser le score sur 100
  const scoreNormalise = points > 0 ? Math.round((score / (points * 25)) * 100) : 0;

  // Classification
  let classification: 'fertile' | 'moyen' | 'pauvre';
  if (scoreNormalise >= 70) classification = 'fertile';
  else if (scoreNormalise >= 40) classification = 'moyen';
  else classification = 'pauvre';

  // Recommandations cultures selon le profil sol congolais
  const culturesRecommandees = recommanderCultures(lecture, scoreNormalise);
  const { engrais, dosage } = recommanderEngrais(lecture, classification);

  return {
    score: scoreNormalise,
    classification,
    culturesRecommandees,
    engraisRecommande: engrais,
    dosageEngrais: dosage,
  };
}

function recommanderCultures(lecture: Partial<LectureSol>, score: number): string[] {
  const cultures: string[] = [];
  const ph = lecture.ph ?? 6.5;
  const n = lecture.azoteN ?? 0;

  if (score >= 70) {
    cultures.push('Manioc', 'Maïs', 'Arachide', 'Haricot');
    if (ph >= 6.0 && ph <= 7.0) cultures.push('Tomate', 'Piment');
  } else if (score >= 40) {
    cultures.push('Manioc', 'Patate douce', 'Niébé');
    if (n >= 20) cultures.push('Maïs');
  } else {
    cultures.push('Manioc', 'Igname'); // Cultures résistantes
    if (ph < 5.5) cultures.push('Ananas'); // Tolère l'acidité
  }
  return cultures;
}

function recommanderEngrais(
  lecture: Partial<LectureSol>,
  classification: string
): { engrais: string; dosage: string } {
  const n = lecture.azoteN ?? 0;
  const p = lecture.phosphoreP ?? 0;
  const k = lecture.potassiumK ?? 0;
  const ph = lecture.ph ?? 7;

  if (classification === 'pauvre') {
    if (ph < 5.5) {
      return {
        engrais: 'Chaux agricole + NPK 15-15-15',
        dosage: 'Chaux: 2 t/ha, NPK: 300 kg/ha',
      };
    }
    return {
      engrais: 'NPK 20-10-10 + Fumier organique',
      dosage: 'NPK: 250 kg/ha, Fumier: 5 t/ha',
    };
  }
  if (classification === 'moyen') {
    if (n < 20) return { engrais: 'Urée (46%N)', dosage: '100 kg/ha en 2 apports' };
    if (p < 10) return { engrais: 'Superphosphate triple (46%P)', dosage: '80 kg/ha' };
    if (k < 100) return { engrais: 'Chlorure de potassium', dosage: '60 kg/ha' };
    return { engrais: 'NPK 15-15-15 (entretien)', dosage: '150 kg/ha' };
  }
  return {
    engrais: 'Matière organique (compost)',
    dosage: 'Compost: 3 t/ha — maintien de la fertilité',
  };
}

// ====================================================================
// USE CASE: Sauvegarder une lecture sol
// ====================================================================
export class SauvegarderLectureSolUseCase {
  constructor(private repository: LectureSolRepository) {}

  async executer(
    form: ParametresSolForm,
    userId: string
  ): Promise<LectureSol> {
    // Convertir le formulaire en entité
    const lectureData: Omit<LectureSol, 'id' | 'createdAt' | 'syncStatus'> = {
      parcelleId: form.parcelleId,
      userId,
      azoteN: form.azoteN ? parseFloat(form.azoteN) : undefined,
      phosphoreP: form.phosphoreP ? parseFloat(form.phosphoreP) : undefined,
      potassiumK: form.potassiumK ? parseFloat(form.potassiumK) : undefined,
      ph: form.ph ? parseFloat(form.ph) : undefined,
      humiditePct: form.humiditePct ? parseFloat(form.humiditePct) : undefined,
      temperatureSol: form.temperatureSol ? parseFloat(form.temperatureSol) : undefined,
      conductiviteEc: form.conductiviteEc ? parseFloat(form.conductiviteEc) : undefined,
      source: form.source,
      notes: form.notes || undefined,
    };

    // Calculer le score si les données sont suffisantes
    const analyse = calculerScoreFertilite(lectureData);
    if (lectureData.azoteN || lectureData.ph || lectureData.phosphoreP) {
      lectureData.scoreFertilite = analyse.score;
      lectureData.classification = analyse.classification;
      lectureData.culturesRecommandees = analyse.culturesRecommandees;
      lectureData.engraisRecommande = analyse.engraisRecommande;
      lectureData.dosageEngrais = analyse.dosageEngrais;
    }

    return this.repository.sauvegarderLecture(lectureData);
  }
}

// ====================================================================
// USE CASE: Calculer la recommandation d'irrigation
// ====================================================================
export function calculerRecommandationIrrigation(params: {
  humiditePct: number;
  typeSol: string;
  temperatureC: number;
  culture: string;
  precipitationsMm: number;
}): {
  irriguerAujourdhui: boolean;
  volumeRecommandeLitres: number;
  prochaineDateJours: number;
  scoreUrgence: number;
  justification: string;
} {
  const { humiditePct, typeSol, temperatureC, culture, precipitationsMm } = params;

  // Seuils d'humidité par type de sol
  const seuilsHumidite: Record<string, { critique: number; optimal: number }> = {
    'Argileux': { critique: 35, optimal: 60 },
    'Sableux': { critique: 20, optimal: 45 },
    'Limoneux': { critique: 30, optimal: 55 },
    'Argilo-limoneux': { critique: 32, optimal: 58 },
    'Autre': { critique: 28, optimal: 52 },
  };

  const seuil = seuilsHumidite[typeSol] ?? seuilsHumidite['Autre'];
  const manque = Math.max(0, seuil.optimal - humiditePct);

  // Score urgence 0–100
  let scoreUrgence = 0;
  if (humiditePct < seuil.critique) scoreUrgence = 90 + Math.min(10, (seuil.critique - humiditePct) * 2);
  else if (humiditePct < seuil.optimal) scoreUrgence = Math.round(((seuil.optimal - humiditePct) / (seuil.optimal - seuil.critique)) * 80);
  else scoreUrgence = 0;

  // Réduction si pluie récente
  if (precipitationsMm > 10) scoreUrgence = Math.max(0, scoreUrgence - 30);
  if (precipitationsMm > 25) scoreUrgence = Math.max(0, scoreUrgence - 50);

  // Volume estimé (litres par m²)
  const volumeM2 = (manque / 100) * 100; // 1% humidité ≈ 1mm ≈ 1L/m²
  const volumeTotal = volumeM2 * 10000; // Pour 1 hectare

  // Jours avant prochain arrosage
  const prochaineDateJours = scoreUrgence > 70 ? 1 : scoreUrgence > 40 ? 2 : 4;

  const justification = scoreUrgence > 70
    ? `Sol critique (${humiditePct}% humidité). Irrigation urgente nécessaire.`
    : scoreUrgence > 40
    ? `Humidité (${humiditePct}%) sous le niveau optimal (${seuil.optimal}%). Irrigation recommandée.`
    : `Sol bien hydraté (${humiditePct}%). Irrigation non nécessaire maintenant.`;

  return {
    irriguerAujourdhui: scoreUrgence >= 60,
    volumeRecommandeLitres: Math.round(volumeTotal),
    prochaineDateJours,
    scoreUrgence: Math.min(100, scoreUrgence),
    justification,
  };
}
