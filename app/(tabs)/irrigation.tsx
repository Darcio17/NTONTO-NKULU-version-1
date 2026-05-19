// app/(tabs)/irrigation.tsx
// Module gestion irrigation — saisie humidité, recommandations, historique
// Style glassmorphism avec dégradé NTOTO NKULU

import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Modal, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSelector, useDispatch } from 'react-redux';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { format, addDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import { RootState, AppDispatch } from '../../src/presentation/store';
import { setSessions, ajouterSession } from '../../src/presentation/store/slices/irrigationSlice';
import { IrrigationRepositoryImpl } from '../../src/data/repositories/irrigation.repository';
import { calculerRecommandationIrrigation } from '../../src/domain/usecases/fertilite.usecase';
import { Colors, Spacing, BorderRadius, Shadows } from '../../src/presentation/theme';
import { SessionIrrigation } from '../../src/domain/entities';

const irrigRepo = new IrrigationRepositoryImpl();

// Types de sol disponibles
const TYPES_SOL = ['Argileux', 'Sableux', 'Limoneux', 'Argilo-limoneux', 'Autre'];

// Méthodes d'arrosage disponibles
const METHODES = ['Manuel', 'Goutte-à-goutte', 'Aspersion', 'Submersion'];

// ================================================================
// BARRE D'URGENCE
// ================================================================
function UrgenceBar({ score }: { score: number }) {
  // Couleur selon le niveau d'urgence
  const couleur = score >= 70 ? Colors.critique
    : score >= 40 ? Colors.modere
    : Colors.sain;

  return (
    <View>
      {/* Barre de progression */}
      <View style={styles.urgenceBarre}>
        <View style={[
          styles.urgenceRemplissage,
          { width: `${score}%`, backgroundColor: couleur }
        ]} />
      </View>
      {/* Label urgence */}
      <Text style={[styles.urgenceLabel, { color: couleur }]}>
        {score >= 70 ? '🚨 Urgence critique'
          : score >= 40 ? '⚠️ Irrigation recommandée'
          : '✅ Sol bien hydraté'}
      </Text>
    </View>
  );
}

// ================================================================
// CARTE SESSION D'IRRIGATION
// ================================================================
function CarteSession({ session }: { session: SessionIrrigation }) {
  const estTermine = session.statut === 'terminé';
  return (
    <View style={styles.carteSession}>
      {/* En-tête session */}
      <View style={styles.carteSessionEntete}>
        {/* Icône eau */}
        <View style={styles.carteSessionIcon}>
          <MaterialCommunityIcons name="water" size={22} color={Colors.bleu[700]} />
        </View>

        {/* Date et statut */}
        <View style={styles.carteSessionInfo}>
          <Text style={styles.carteSessionDate}>
            {format(new Date(session.dateIrrigation), 'EEEE dd MMM yyyy', { locale: fr })}
          </Text>
          <Text style={styles.carteSessionStatut}>{session.statut}</Text>
        </View>

        {/* Badge statut */}
        <View style={[
          styles.statutBadge,
          { backgroundColor: estTermine ? Colors.fertile + '22' : Colors.avertissement + '22' }
        ]}>
          <Text style={[
            styles.statutBadgeText,
            { color: estTermine ? Colors.fertile : Colors.avertissement }
          ]}>
            {session.statut}
          </Text>
        </View>
      </View>

      {/* Statistiques de la session */}
      <View style={styles.carteSessionStats}>
        {session.humiditeAvantPct !== undefined && (
          <View style={styles.statItem}>
            <Text style={styles.statValeur}>{session.humiditeAvantPct}%</Text>
            <Text style={styles.statLabel}>Humidité avant</Text>
          </View>
        )}
        {session.volumeEauLitres !== undefined && (
          <View style={styles.statItem}>
            <Text style={styles.statValeur}>{session.volumeEauLitres}L</Text>
            <Text style={styles.statLabel}>Volume utilisé</Text>
          </View>
        )}
        {session.dureeMinutes !== undefined && (
          <View style={styles.statItem}>
            <Text style={styles.statValeur}>{session.dureeMinutes}min</Text>
            <Text style={styles.statLabel}>Durée</Text>
          </View>
        )}
      </View>
    </View>
  );
}

// ================================================================
// ÉCRAN PRINCIPAL IRRIGATION
// ================================================================
export default function IrrigationScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { utilisateur } = useSelector((s: RootState) => s.auth);
  const { parcelleActive } = useSelector((s: RootState) => s.parcelles);
  const { sessions } = useSelector((s: RootState) => s.irrigation);
  const { donneeActuelle: meteo } = useSelector((s: RootState) => s.meteo);

  const [modalVisible, setModalVisible] = useState(false);
  const [recommandation, setRecommandation] = useState<any>(null);

  // Formulaire de la session
  const [form, setForm] = useState({
    humiditeAvant: '',
    volumeEau: '',
    duree: '',
    typeSol: 'Argileux',
    methode: 'Manuel',
    temperatureAir: '',
    notes: '',
  });

  // Charger les sessions au démarrage
  useEffect(() => {
    if (parcelleActive?.id) chargerSessions();
  }, [parcelleActive]);

  const chargerSessions = async () => {
    if (!parcelleActive?.id) return;
    try {
      const liste = await irrigRepo.listerSessions(parcelleActive.id);
      dispatch(setSessions(liste));
    } catch { /* offline */ }
  };

  // Calculer la recommandation d'irrigation
  const calculerRecom = useCallback(() => {
    if (!form.humiditeAvant) {
      Alert.alert('Requis', 'Entrez le taux d\'humidité du sol.');
      return;
    }
    const recom = calculerRecommandationIrrigation({
      humiditePct: parseFloat(form.humiditeAvant),
      typeSol: form.typeSol,
      temperatureC: meteo?.temperatureC ?? 28,
      culture: parcelleActive?.culturePrincipale ?? 'Manioc',
      precipitationsMm: meteo?.precipitationMm ?? 0,
    });
    setRecommandation(recom);
  }, [form, meteo, parcelleActive]);

  // Sauvegarder la session d'irrigation
  const sauvegarderSession = async () => {
    if (!parcelleActive?.id || !utilisateur?.id) return;
    try {
      const session = await irrigRepo.sauvegarderSession({
        parcelleId: parcelleActive.id,
        userId: utilisateur.id,
        humiditeAvantPct: form.humiditeAvant ? parseFloat(form.humiditeAvant) : undefined,
        volumeEauLitres: form.volumeEau ? parseFloat(form.volumeEau) : undefined,
        dureeMinutes: form.duree ? parseInt(form.duree) : undefined,
        temperatureAir: form.temperatureAir
          ? parseFloat(form.temperatureAir)
          : meteo?.temperatureC ?? undefined,
        typeSol: form.typeSol,
        methodeArrosage: form.methode,
        recommandationProchainDate: recommandation
          ? addDays(new Date(), recommandation.prochaineDateJours).toISOString()
          : undefined,
        recommandationVolumeLitres: recommandation?.volumeRecommandeLitres,
        scoreUrgence: recommandation?.scoreUrgence,
        commandeIot: false,
        statut: 'terminé',
        notes: form.notes || undefined,
        dateIrrigation: new Date().toISOString(),
      });
      dispatch(ajouterSession(session));
      setModalVisible(false);
      setRecommandation(null);
      setForm({
        humiditeAvant: '', volumeEau: '', duree: '',
        typeSol: 'Argileux', methode: 'Manuel',
        temperatureAir: '', notes: '',
      });
      Alert.alert('Enregistré ✅', 'Session d\'irrigation sauvegardée.');
    } catch (e: any) {
      Alert.alert('Erreur', e.message);
    }
  };

  // Score urgence de la dernière session
  const derniereUrgence = sessions[0]?.scoreUrgence;

  return (
    <View style={styles.container}>

      {/* ── En-tête avec dégradé ── */}
      <LinearGradient
        colors={['#0A2342', '#1B5E20', '#0D47A1']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.entete}
      >
        <View>
          <Text style={styles.enteteTitre}>Gestion irrigation</Text>
          <Text style={styles.enteteSubTitre}>Suivi et recommandations d'arrosage</Text>
        </View>

        {/* Bouton Nouvelle session — glass */}
        <TouchableOpacity
          style={styles.btnNouvelle}
          onPress={() => setModalVisible(true)}
        >
          <MaterialCommunityIcons name="plus" size={22} color="#fff" />
          <Text style={styles.btnNouvelleText}>Nouvelle</Text>
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Niveau d'urgence ── */}
        {derniereUrgence !== undefined && (
          <View style={styles.section}>
            <Text style={styles.sectionTitre}>Niveau d'urgence</Text>
            <View style={styles.carteBlanche}>
              <UrgenceBar score={derniereUrgence} />
              {sessions[0]?.recommandationProchainDate && (
                <View style={styles.prochainArrosage}>
                  <MaterialCommunityIcons name="calendar" size={18} color={Colors.bleu[700]} />
                  <Text style={styles.prochainArrosageText}>
                    Prochain arrosage:{' '}
                    {format(new Date(sessions[0].recommandationProchainDate), 'EEEE dd MMM', { locale: fr })}
                  </Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* ── Conseils d'irrigation ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitre}>Conseils d'irrigation</Text>
          {[
            {
              icone: 'clock-morning', couleur: Colors.vert[700],
              texte: 'Arrosez tôt le matin (6h–9h) pour réduire l\'évaporation de 40%.',
            },
            {
              icone: 'thermometer', couleur: Colors.avertissement,
              texte: `Température actuelle: ${meteo?.temperatureC ? Math.round(meteo.temperatureC) + '°C' : 'N/D'}. ${(meteo?.temperatureC ?? 0) > 32 ? 'Chaleur élevée — augmentez la fréquence.' : 'Température modérée.'}`,
            },
            {
              icone: 'water-check', couleur: Colors.bleu[700],
              texte: 'Le goutte-à-goutte économise 50% d\'eau vs l\'arrosage manuel.',
            },
          ].map((c, i) => (
            <View key={i} style={styles.conseilItem}>
              <MaterialCommunityIcons name={c.icone as any} size={20} color={c.couleur} />
              <Text style={styles.conseilTexte}>{c.texte}</Text>
            </View>
          ))}
        </View>

        {/* ── Historique sessions ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitre}>Historique ({sessions.length})</Text>
          {sessions.length === 0 ? (
            <View style={styles.etatVide}>
              <MaterialCommunityIcons name="water-off" size={48} color={Colors.gris[300]} />
              <Text style={styles.etatVideTitre}>Aucune session enregistrée</Text>
              <TouchableOpacity
                style={styles.btnVideActionWrap}
                onPress={() => setModalVisible(true)}
              >
                <LinearGradient
                  colors={['#42A5F5', '#1565C0']}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={styles.btnVideAction}
                >
                  <Text style={styles.btnVideActionText}>Enregistrer une session</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          ) : (
            sessions.map(s => <CarteSession key={s.id} session={s} />)
          )}
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* ── Modal saisie session ── */}
      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet">
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {/* En-tête modal */}
          <View style={styles.modalEntete}>
            <TouchableOpacity onPress={() => { setModalVisible(false); setRecommandation(null); }}>
              <MaterialCommunityIcons name="close" size={24} color={Colors.gris[700]} />
            </TouchableOpacity>
            <Text style={styles.modalTitre}>Session d'irrigation</Text>
            <View style={{ width: 32 }} />
          </View>

          <ScrollView
            style={styles.modalCorps}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Mesures du sol */}
            <Text style={styles.groupeTitre}>Mesures du sol</Text>
            {[
              {
                label: 'Humidité du sol *', key: 'humiditeAvant',
                unite: '%', aide: '0–100%',
              },
              {
                label: 'Température de l\'air', key: 'temperatureAir',
                unite: '°C',
                aide: `Météo: ${meteo?.temperatureC ? Math.round(meteo.temperatureC) + '°C' : 'N/D'}`,
              },
            ].map(f => (
              <View key={f.key} style={styles.champ}>
                <Text style={styles.champLabel}>{f.label}</Text>
                {f.aide && <Text style={styles.champAide}>{f.aide}</Text>}
                <View style={styles.champInputWrap}>
                  <TextInput
                    style={styles.champInput}
                    value={(form as any)[f.key]}
                    onChangeText={v => setForm(p => ({ ...p, [f.key]: v }))}
                    keyboardType="decimal-pad"
                    placeholder="0.0"
                    placeholderTextColor={Colors.gris[400]}
                  />
                  <Text style={styles.champUnite}>{f.unite}</Text>
                </View>
              </View>
            ))}

            {/* Type de sol */}
            <Text style={styles.groupeTitre}>Type de sol</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 16 }}
            >
              {TYPES_SOL.map(t => (
                <TouchableOpacity
                  key={t}
                  style={[styles.chipBtn, form.typeSol === t && styles.chipBtnActif]}
                  onPress={() => setForm(p => ({ ...p, typeSol: t }))}
                >
                  <Text style={[
                    styles.chipBtnText,
                    form.typeSol === t && { color: '#fff' }
                  ]}>
                    {t}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Bouton calculer recommandation */}
            <TouchableOpacity
              style={styles.btnCalculerWrap}
              onPress={calculerRecom}
            >
              <LinearGradient
                colors={['#42A5F5', '#1565C0']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={styles.btnCalculer}
              >
                <MaterialCommunityIcons name="calculator" size={20} color="#fff" />
                <Text style={styles.btnCalculerText}>Calculer la recommandation</Text>
              </LinearGradient>
            </TouchableOpacity>

            {/* Résultat recommandation */}
            {recommandation && (
              <View style={[
                styles.recomBox,
                { borderColor: recommandation.scoreUrgence >= 70 ? Colors.critique : Colors.vert[600] }
              ]}>
                <UrgenceBar score={recommandation.scoreUrgence} />
                <Text style={styles.recomJustif}>{recommandation.justification}</Text>
                <View style={styles.recomStats}>
                  <View style={styles.recomStat}>
                    <Text style={styles.recomStatVal}>
                      {recommandation.volumeRecommandeLitres.toLocaleString()}L
                    </Text>
                    <Text style={styles.recomStatLabel}>Volume recommandé/ha</Text>
                  </View>
                  <View style={styles.recomStat}>
                    <Text style={styles.recomStatVal}>J+{recommandation.prochaineDateJours}</Text>
                    <Text style={styles.recomStatLabel}>Prochain arrosage</Text>
                  </View>
                </View>
              </View>
            )}

            {/* Données de la session */}
            <Text style={styles.groupeTitre}>Données de la session</Text>
            {[
              { label: 'Volume d\'eau utilisé', key: 'volumeEau', unite: 'litres' },
              { label: 'Durée de l\'arrosage', key: 'duree', unite: 'min' },
            ].map(f => (
              <View key={f.key} style={styles.champ}>
                <Text style={styles.champLabel}>{f.label}</Text>
                <View style={styles.champInputWrap}>
                  <TextInput
                    style={styles.champInput}
                    value={(form as any)[f.key]}
                    onChangeText={v => setForm(p => ({ ...p, [f.key]: v }))}
                    keyboardType="decimal-pad"
                    placeholder="0"
                    placeholderTextColor={Colors.gris[400]}
                  />
                  <Text style={styles.champUnite}>{f.unite}</Text>
                </View>
              </View>
            ))}

            {/* Méthode d'arrosage */}
            <Text style={styles.groupeTitre}>Méthode d'arrosage</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 16 }}
            >
              {METHODES.map(m => (
                <TouchableOpacity
                  key={m}
                  style={[styles.chipBtn, form.methode === m && styles.chipBtnActif]}
                  onPress={() => setForm(p => ({ ...p, methode: m }))}
                >
                  <Text style={[
                    styles.chipBtnText,
                    form.methode === m && { color: '#fff' }
                  ]}>
                    {m}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Notes */}
            <TextInput
              style={styles.notesInput}
              value={form.notes}
              onChangeText={v => setForm(p => ({ ...p, notes: v }))}
              placeholder="Notes et observations..."
              placeholderTextColor={Colors.gris[400]}
              multiline
              numberOfLines={3}
            />

            {/* Bouton sauvegarder */}
            <TouchableOpacity
              style={styles.btnSauvegarderWrap}
              onPress={sauvegarderSession}
            >
              <LinearGradient
                colors={['#42A5F5', '#1565C0']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={styles.btnSauvegarder}
              >
                <MaterialCommunityIcons name="content-save" size={20} color="#fff" />
                <Text style={styles.btnSauvegarderText}>Sauvegarder la session</Text>
              </LinearGradient>
            </TouchableOpacity>

            <View style={{ height: 50 }} />
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

// ================================================================
// STYLES COMPLETS
// ================================================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },

  // En-tête dégradé
  entete: {
    paddingTop: 54, paddingBottom: 20,
    paddingHorizontal: Spacing.base,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  enteteTitre: { fontSize: 22, fontWeight: '700', color: '#fff' },
  enteteSubTitre: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 2 },

  // Bouton Nouvelle — glass
  btnNouvelle: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 100,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
  },
  btnNouvelleText: { fontSize: 14, color: '#fff', fontWeight: '500' },

  // Sections
  section: { marginTop: 16, paddingHorizontal: Spacing.base },
  sectionTitre: {
    fontSize: 15, fontWeight: '700',
    color: '#212121', marginBottom: 10,
  },

  // Carte blanche
  carteBlanche: {
    backgroundColor: '#fff', borderRadius: 14,
    padding: Spacing.base, ...Shadows.sm,
  },

  // Barre urgence
  urgenceBarre: {
    height: 12, backgroundColor: Colors.gris[200],
    borderRadius: 6, overflow: 'hidden', marginBottom: 6,
  },
  urgenceRemplissage: { height: '100%', borderRadius: 6 },
  urgenceLabel: { fontSize: 14, fontWeight: '600', marginBottom: 8 },

  // Prochain arrosage
  prochainArrosage: {
    flexDirection: 'row', alignItems: 'center',
    gap: 6, marginTop: 10,
  },
  prochainArrosageText: {
    fontSize: 14, color: Colors.bleu[700],
    textTransform: 'capitalize',
  },

  // Conseils
  conseilItem: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10,
    backgroundColor: '#fff', borderRadius: 10,
    padding: Spacing.sm, marginBottom: 8, ...Shadows.sm,
  },
  conseilTexte: { fontSize: 13, color: Colors.noir, flex: 1, lineHeight: 20 },

  // Carte session
  carteSession: {
    backgroundColor: '#fff', borderRadius: 14,
    padding: Spacing.sm, marginBottom: Spacing.sm, ...Shadows.sm,
  },
  carteSessionEntete: {
    flexDirection: 'row', alignItems: 'center',
    gap: Spacing.sm, marginBottom: 8,
  },
  carteSessionIcon: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.bleu[50],
    alignItems: 'center', justifyContent: 'center',
  },
  carteSessionInfo: { flex: 1 },
  carteSessionDate: {
    fontSize: 14, fontWeight: '600',
    color: Colors.noir, textTransform: 'capitalize',
  },
  carteSessionStatut: { fontSize: 12, color: Colors.gris[500] },
  statutBadge: { borderRadius: 100, paddingHorizontal: 10, paddingVertical: 4 },
  statutBadgeText: { fontSize: 12, fontWeight: '600' },
  carteSessionStats: {
    flexDirection: 'row', justifyContent: 'space-around',
    paddingTop: 8, borderTopWidth: 1, borderTopColor: Colors.gris[200],
  },
  statItem: { alignItems: 'center' },
  statValeur: { fontSize: 18, fontWeight: '700', color: Colors.bleu[700] },
  statLabel: { fontSize: 11, color: Colors.gris[500] },

  // État vide
  etatVide: { alignItems: 'center', paddingVertical: 40 },
  etatVideTitre: {
    fontSize: 16, fontWeight: '600',
    color: Colors.gris[600], marginTop: 12,
  },
  btnVideActionWrap: { marginTop: 14, borderRadius: 100, overflow: 'hidden' },
  btnVideAction: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 100 },
  btnVideActionText: { fontSize: 14, color: '#fff', fontWeight: '600' },

  // Modal
  modalEntete: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.base,
    paddingTop: Platform.OS === 'ios' ? 56 : Spacing.base,
    borderBottomWidth: 1, borderBottomColor: Colors.gris[200],
    backgroundColor: '#fff',
  },
  modalTitre: { fontSize: 18, fontWeight: '600', color: Colors.noir },
  modalCorps: { flex: 1, padding: Spacing.base, backgroundColor: Colors.gris[50] },

  // Groupes et champs
  groupeTitre: {
    fontSize: 15, fontWeight: '700',
    color: Colors.noir, marginTop: 16, marginBottom: 8,
  },
  champ: { marginBottom: 12 },
  champLabel: { fontSize: 14, fontWeight: '500', color: Colors.noir, marginBottom: 4 },
  champAide: { fontSize: 11, color: Colors.gris[500], marginBottom: 4 },
  champInputWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 10,
    borderWidth: 1.5, borderColor: Colors.gris[300],
    paddingHorizontal: 12,
  },
  champInput: { flex: 1, fontSize: 17, color: Colors.noir, paddingVertical: 12 },
  champUnite: { fontSize: 13, color: Colors.gris[500] },

  // Chips type sol / méthode
  chipBtn: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 100, borderWidth: 1.5,
    borderColor: Colors.gris[300],
    marginRight: 8, backgroundColor: '#fff',
  },
  chipBtnActif: {
    backgroundColor: Colors.vert[800],
    borderColor: Colors.vert[800],
  },
  chipBtnText: { fontSize: 13, fontWeight: '500', color: Colors.gris[700] },

  // Bouton calculer
  btnCalculerWrap: { borderRadius: 100, overflow: 'hidden', marginBottom: 12 },
  btnCalculer: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 8, paddingVertical: 14,
  },
  btnCalculerText: { fontSize: 15, fontWeight: '600', color: '#fff' },

  // Box recommandation
  recomBox: {
    borderWidth: 2, borderRadius: 14,
    padding: Spacing.base, marginBottom: 16,
    backgroundColor: '#fff',
  },
  recomJustif: {
    fontSize: 14, color: Colors.noir,
    marginVertical: 10, lineHeight: 20,
  },
  recomStats: { flexDirection: 'row', justifyContent: 'space-around' },
  recomStat: { alignItems: 'center' },
  recomStatVal: { fontSize: 20, fontWeight: '700', color: Colors.bleu[700] },
  recomStatLabel: { fontSize: 11, color: Colors.gris[500] },

  // Notes
  notesInput: {
    backgroundColor: '#fff', borderRadius: 10,
    borderWidth: 1.5, borderColor: Colors.gris[300],
    padding: 12, fontSize: 14, color: Colors.noir,
    minHeight: 80, textAlignVertical: 'top', marginBottom: 16,
  },

  // Bouton sauvegarder
  btnSauvegarderWrap: { borderRadius: 100, overflow: 'hidden' },
  btnSauvegarder: {
    paddingVertical: 16, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  btnSauvegarderText: { fontSize: 16, fontWeight: '600', color: '#fff' },
});