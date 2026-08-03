// app/(tabs)/irrigation.tsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Modal, KeyboardAvoidingView, Platform, Alert, Dimensions,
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
import { Colors, Spacing, Shadows } from '../../src/presentation/theme';
import { SessionIrrigation } from '../../src/domain/entities';

const { width: SW } = Dimensions.get('window');
const irrigRepo = new IrrigationRepositoryImpl();

const TYPES_SOL = ['Argileux', 'Sableux', 'Limoneux', 'Argilo-limoneux'];
const METHODES = ['Manuel', 'Goutte-à-goutte', 'Aspersion', 'Submersion'];

// ================================================================
// ÉCRAN PRINCIPAL
// ================================================================
export default function IrrigationScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { utilisateur } = useSelector((s: RootState) => s.auth);
  const { parcelleActive } = useSelector((s: RootState) => s.parcelles);
  const { sessions } = useSelector((s: RootState) => s.irrigation);
  const { donneeActuelle: meteo } = useSelector((s: RootState) => s.meteo);

  const [modalVisible, setModalVisible] = useState(false);
  const [recommandation, setRecommandation] = useState<any>(null);
  const [pompeActive, setPompeActive] = useState(false);
  const [modeActif, setModeActif] = useState<'Manuel' | 'Auto' | 'Planifié'>('Manuel');

  const [form, setForm] = useState({
    humiditeAvant: '',
    volumeEau: '',
    duree: '',
    typeSol: 'Argileux',
    methode: 'Manuel',
    temperatureAir: '',
    notes: '',
  });

  useEffect(() => {
    if (parcelleActive?.id) chargerSessions();
  }, [parcelleActive]);

  const chargerSessions = async () => {
    if (!parcelleActive?.id) return;
    try {
      const liste = await irrigRepo.listerSessions(parcelleActive.id);
      dispatch(setSessions(liste));
    } catch {}
  };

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

  const sauvegarderSession = async () => {
    if (!parcelleActive?.id || !utilisateur?.id) return;
    try {
      const session = await irrigRepo.sauvegarderSession({
        parcelleId: parcelleActive.id,
        userId: utilisateur.id,
        humiditeAvantPct: form.humiditeAvant ? parseFloat(form.humiditeAvant) : undefined,
        volumeEauLitres: form.volumeEau ? parseFloat(form.volumeEau) : undefined,
        dureeMinutes: form.duree ? parseInt(form.duree) : undefined,
        temperatureAir: form.temperatureAir ? parseFloat(form.temperatureAir) : meteo?.temperatureC,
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
      setForm({ humiditeAvant: '', volumeEau: '', duree: '', typeSol: 'Argileux', methode: 'Manuel', temperatureAir: '', notes: '' });
      Alert.alert('✅ Enregistré', 'Session d\'irrigation sauvegardée.');
    } catch (e: any) {
      Alert.alert('Erreur', e.message);
    }
  };

  const sessionTerminees = sessions.filter(s => s.statut === 'terminé');
  const sessionAVenir = sessions.filter(s => s.statut === 'planifié');

  return (
    <View style={styles.container}>

      {/* ── En-tête ── */}
      <View style={styles.entete}>
        <View style={{ flex: 1 }}>
          <Text style={styles.enteteTitre}>Irrigation</Text>
          <Text style={styles.enteteSubTitre}>
            {parcelleActive
              ? `${parcelleActive.nom} · ${parcelleActive.culturePrincipale ?? 'Culture'} · ${meteo?.ville ?? 'Inga'}`
              : 'Aucune parcelle sélectionnée'
            }
          </Text>
        </View>
        <TouchableOpacity onPress={() => setModalVisible(true)} style={styles.btnNouvelle}>
          <MaterialCommunityIcons name="plus" size={20} color="#1976D2" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>

        {/* ── Carte contrôle pompe ── */}
        <View style={styles.corps}>
          <LinearGradient
            colors={['#0D2137', '#0A3D7C']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={styles.cartePompe}
          >
            {/* En-tête pompe */}
            <View style={styles.cartePompeEntete}>
              <View>
                <Text style={styles.cartePompeType}>MOTO-POMPE</Text>
                <Text style={styles.cartePompeNom}>Pompe principale</Text>
              </View>
              <View style={[styles.badgeStatut, { backgroundColor: pompeActive ? 'rgba(76,175,80,0.2)' : 'rgba(255,255,255,0.1)' }]}>
                <View style={[styles.badgeStatutPoint, { backgroundColor: pompeActive ? '#4CAF50' : '#9E9E9E' }]} />
                <Text style={[styles.badgeStatutTexte, { color: pompeActive ? '#4CAF50' : '#9E9E9E' }]}>
                  {pompeActive ? 'Active' : 'Inactive'}
                </Text>
              </View>
            </View>

            {/* Bouton MARCHE/ARRÊT */}
            <TouchableOpacity
              style={[styles.btnPompe, { backgroundColor: pompeActive ? '#00ACC1' : 'rgba(255,255,255,0.1)' }]}
              onPress={() => setPompeActive(v => !v)}
            >
              <MaterialCommunityIcons
                name="lightning-bolt"
                size={32}
                color={pompeActive ? '#fff' : 'rgba(255,255,255,0.5)'}
              />
              <Text style={[styles.btnPompeText, { color: pompeActive ? '#fff' : 'rgba(255,255,255,0.5)' }]}>
                {pompeActive ? 'MARCHE' : 'ARRÊT'}
              </Text>
            </TouchableOpacity>

            <Text style={styles.cartePompeConsigne}>
              {pompeActive
                ? 'Appuyer pour arrêter · Arrosage en cours'
                : 'Appuyer pour démarrer · En attente'
              }
            </Text>

            {/* Modes */}
            <View style={styles.modesRow}>
              {(['Manuel', 'Auto', 'Planifié'] as const).map(m => (
                <TouchableOpacity
                  key={m}
                  style={[styles.modeBtn, modeActif === m && styles.modeBtnActif]}
                  onPress={() => setModeActif(m)}
                >
                  {m === 'Auto' && (
                    <MaterialCommunityIcons
                      name="lightning-bolt"
                      size={14}
                      color={modeActif === m ? '#fff' : 'rgba(255,255,255,0.6)'}
                    />
                  )}
                  <Text style={[styles.modeBtnTexte, modeActif === m && { color: '#fff', fontWeight: '700' }]}>
                    {m}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </LinearGradient>

          {/* ── Notification automatique ── */}
          {pompeActive && (
            <View style={styles.notifAuto}>
              <MaterialCommunityIcons name="information-outline" size={18} color="#E65100" />
              <View style={{ flex: 1 }}>
                <Text style={styles.notifAutoTitre}>Démarrage automatique — 06h00</Text>
                <Text style={styles.notifAutoTexte}>
                  Aucun arrosage manuel détecté à l'heure planifiée. La pompe a été activée automatiquement par le système.
                </Text>
              </View>
            </View>
          )}

          {/* ── Stats en cours ── */}
          <View style={styles.statsEnCours}>
            <View style={styles.statEnCoursItem}>
              <Text style={styles.statEnCoursValeur}>--</Text>
              <Text style={styles.statEnCoursUnite}>min</Text>
              <Text style={styles.statEnCoursLabel}>Temps restant</Text>
            </View>
            <View style={styles.statEnCoursSep} />
            <View style={styles.statEnCoursItem}>
              <Text style={styles.statEnCoursValeur}>--</Text>
              <Text style={styles.statEnCoursUnite}>L</Text>
              <Text style={styles.statEnCoursLabel}>Distribués</Text>
            </View>
            <View style={styles.statEnCoursSep} />
            <View style={styles.statEnCoursItem}>
              <Text style={styles.statEnCoursValeur}>--</Text>
              <Text style={styles.statEnCoursUnite}>%</Text>
              <Text style={styles.statEnCoursLabel}>Humidité sol</Text>
            </View>
            <TouchableOpacity style={styles.btnRecalculer} onPress={calculerRecom}>
              <Text style={styles.btnRecalculerTexte}>Recalculer</Text>
            </TouchableOpacity>
          </View>

          {/* ── Section Analyse IA ── */}
          <LinearGradient
            colors={['#0A3D7C', '#0D2137']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={styles.carteIA}
          >
            <View style={styles.carteIAEntete}>
              <MaterialCommunityIcons name="cog-outline" size={18} color="rgba(255,255,255,0.7)" />
              <Text style={styles.carteIATitre}>Analyse IA · Aujourd'hui</Text>
              <View style={styles.badgeLive}>
                <Text style={styles.badgeLiveTexte}>LIVE</Text>
              </View>
            </View>

            {/* Grille cultures */}
            <View style={styles.culturesGrille}>
              {[
                { culture: 'MAÏS', valeur: '--', unite: 'L/plante' },
                { culture: 'ARACHIDE', valeur: '--', unite: 'L/plante' },
                { culture: 'TOMATE', valeur: '--', unite: 'L/plante' },
                { culture: 'MANIOC', valeur: '--', unite: 'L/plante' },
              ].map((item, i) => (
                <View key={i} style={styles.cultureItem}>
                  <Text style={styles.cultureLabel}>{item.culture}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
                    <Text style={styles.cultureValeur}>{item.valeur}</Text>
                    <Text style={styles.cultureUnite}>{item.unite}</Text>
                  </View>
                  <View style={styles.cultureBarre} />
                </View>
              ))}
            </View>

            <TouchableOpacity style={styles.btnModifier}>
              <Text style={styles.btnModifierTexte}>Modifier</Text>
            </TouchableOpacity>
          </LinearGradient>

          {/* ── Historique sessions ── */}
          <Text style={styles.sectionTitre}>Historique sessions</Text>

          {sessions.length === 0 ? (
            <View style={styles.etatVide}>
              <MaterialCommunityIcons name="water-off" size={48} color="#E0E0E0" />
              <Text style={styles.etatVideTitre}>Aucune session enregistrée</Text>
              <TouchableOpacity style={styles.btnVideAction} onPress={() => setModalVisible(true)}>
                <Text style={styles.btnVideActionTexte}>Enregistrer une session</Text>
              </TouchableOpacity>
            </View>
          ) : (
            sessions.map(s => <CarteSession key={s.id} session={s} />)
          )}

        </View>
      </ScrollView>

      {/* ── Modal saisie ── */}
      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet">
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.modalEntete}>
            <TouchableOpacity onPress={() => { setModalVisible(false); setRecommandation(null); }} style={styles.modalBtnFermer}>
              <MaterialCommunityIcons name="close" size={20} color="#616161" />
            </TouchableOpacity>
            <Text style={styles.modalTitre}>Nouvelle session</Text>
            <View style={{ width: 36 }} />
          </View>

          <ScrollView style={styles.modalCorps} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

            <Text style={styles.groupeTitre}>Mesures du sol</Text>
            {[
              { label: 'Humidité du sol *', key: 'humiditeAvant', unite: '%' },
              { label: 'Température de l\'air', key: 'temperatureAir', unite: '°C' },
            ].map(f => (
              <View key={f.key} style={styles.champ}>
                <Text style={styles.champLabel}>{f.label}</Text>
                <View style={styles.champInputWrap}>
                  <TextInput
                    style={styles.champInput}
                    value={(form as any)[f.key]}
                    onChangeText={v => setForm(p => ({ ...p, [f.key]: v }))}
                    keyboardType="decimal-pad"
                    placeholder="0.0"
                    placeholderTextColor="#BDBDBD"
                  />
                  <Text style={styles.champUnite}>{f.unite}</Text>
                </View>
              </View>
            ))}

            <Text style={styles.groupeTitre}>Type de sol</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
              {TYPES_SOL.map(t => (
                <TouchableOpacity
                  key={t}
                  style={[styles.chipBtn, form.typeSol === t && styles.chipBtnActif]}
                  onPress={() => setForm(p => ({ ...p, typeSol: t }))}
                >
                  <Text style={[styles.chipBtnText, form.typeSol === t && { color: '#fff' }]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity style={styles.btnCalculerWrap} onPress={calculerRecom}>
              <LinearGradient
                colors={['#00ACC1', '#00838F']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={styles.btnCalculer}
              >
                <MaterialCommunityIcons name="calculator" size={18} color="#fff" />
                <Text style={styles.btnCalculerTexte}>Calculer la recommandation IA</Text>
              </LinearGradient>
            </TouchableOpacity>

            {recommandation && (
              <View style={styles.recomBox}>
                <Text style={styles.recomTitre}>
                  {recommandation.scoreUrgence >= 70 ? '🚨 Irrigation urgente'
                    : recommandation.scoreUrgence >= 40 ? '⚠️ Irrigation recommandée'
                    : '✅ Sol bien hydraté'}
                </Text>
                <Text style={styles.recomTexte}>{recommandation.justification}</Text>
                <View style={styles.recomStats}>
                  <View style={styles.recomStat}>
                    <Text style={styles.recomStatVal}>{recommandation.volumeRecommandeLitres?.toLocaleString()}L</Text>
                    <Text style={styles.recomStatLabel}>Volume/ha</Text>
                  </View>
                  <View style={styles.recomStat}>
                    <Text style={styles.recomStatVal}>J+{recommandation.prochaineDateJours}</Text>
                    <Text style={styles.recomStatLabel}>Prochain</Text>
                  </View>
                </View>
              </View>
            )}

            <Text style={styles.groupeTitre}>Données session</Text>
            {[
              { label: 'Volume d\'eau utilisé', key: 'volumeEau', unite: 'L' },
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
                    placeholderTextColor="#BDBDBD"
                  />
                  <Text style={styles.champUnite}>{f.unite}</Text>
                </View>
              </View>
            ))}

            <Text style={styles.groupeTitre}>Méthode d'arrosage</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
              {METHODES.map(m => (
                <TouchableOpacity
                  key={m}
                  style={[styles.chipBtn, form.methode === m && styles.chipBtnActif]}
                  onPress={() => setForm(p => ({ ...p, methode: m }))}
                >
                  <Text style={[styles.chipBtnText, form.methode === m && { color: '#fff' }]}>{m}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TextInput
              style={styles.notesInput}
              value={form.notes}
              onChangeText={v => setForm(p => ({ ...p, notes: v }))}
              placeholder="Notes et observations..."
              placeholderTextColor="#BDBDBD"
              multiline numberOfLines={3}
            />

            <TouchableOpacity style={styles.btnSauvegarderWrap} onPress={sauvegarderSession}>
              <LinearGradient
                colors={['#1976D2', '#0D47A1']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={styles.btnSauvegarder}
              >
                <MaterialCommunityIcons name="content-save" size={18} color="#fff" />
                <Text style={styles.btnSauvegarderTexte}>Sauvegarder la session</Text>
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
// CARTE SESSION
// ================================================================
function CarteSession({ session }: { session: SessionIrrigation }) {
  const estTermine = session.statut === 'terminé';
  const estAVenir = session.statut === 'planifié';

  return (
    <View style={styles.carteSession}>
      <View style={styles.carteSessionGauche}>
        <Text style={styles.carteSessionHeure}>
          {format(new Date(session.dateIrrigation), 'HH', { locale: fr })}h
        </Text>
        <Text style={styles.carteSessionMinutes}>
          {format(new Date(session.dateIrrigation), 'mm', { locale: fr })}
        </Text>
      </View>
      <View style={styles.carteSessionMilieu}>
        <Text style={styles.carteSessionCulture}>
          {session.methodeArrosage ?? 'Irrigation'}
        </Text>
        <Text style={styles.carteSessionMethode} numberOfLines={1}>
          {session.typeSol ?? 'Sol standard'} · {session.commandeIot ? 'Auto-activé' : 'Manuel'}
        </Text>
      </View>
      <View style={styles.carteSessionDroite}>
        <Text style={[styles.carteSessionBadge, {
          color: estTermine ? '#4CAF50' : estAVenir ? '#1976D2' : '#FF9800'
        }]}>
          {estTermine ? '✓ Terminé' : estAVenir ? 'À venir' : session.statut}
        </Text>
        {session.volumeEauLitres && (
          <Text style={styles.carteSessionVolume}>
            {session.volumeEauLitres.toLocaleString()} L
          </Text>
        )}
      </View>
    </View>
  );
}

// ================================================================
// STYLES
// ================================================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4F8' },

  // En-tête
  entete: {
    flexDirection: 'row', alignItems: 'center',
    paddingTop: 54, paddingBottom: 14,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1, borderBottomColor: '#F0F0F0',
  },
  enteteTitre: { fontSize: 20, fontWeight: '800', color: '#1A1A2E' },
  enteteSubTitre: { fontSize: 12, color: '#9E9E9E', marginTop: 2 },
  btnNouvelle: {
    width: 38, height: 38, borderRadius: 10,
    backgroundColor: '#EEF6FF',
    alignItems: 'center', justifyContent: 'center',
  },

  corps: { padding: 16 },

  // Carte pompe
  cartePompe: {
    borderRadius: 18, padding: 20, marginBottom: 14,
  },
  cartePompeEntete: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'flex-start', marginBottom: 20,
  },
  cartePompeType: { fontSize: 11, color: '#00BCD4', fontWeight: '700', letterSpacing: 1 },
  cartePompeNom: { fontSize: 20, fontWeight: '700', color: '#fff', marginTop: 2 },
  badgeStatut: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  badgeStatutPoint: { width: 8, height: 8, borderRadius: 4 },
  badgeStatutTexte: { fontSize: 13, fontWeight: '600' },

  // Bouton pompe
  btnPompe: {
    alignSelf: 'center', width: 110, height: 110,
    borderRadius: 18, alignItems: 'center', justifyContent: 'center',
    marginBottom: 14, gap: 6,
  },
  btnPompeText: { fontSize: 13, fontWeight: '800', letterSpacing: 1 },
  cartePompeConsigne: {
    textAlign: 'center', fontSize: 13,
    color: 'rgba(255,255,255,0.6)', marginBottom: 20,
  },

  // Modes
  modesRow: {
    flexDirection: 'row', gap: 10, justifyContent: 'center',
  },
  modeBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 20, paddingVertical: 10,
    borderRadius: 20, borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  modeBtnActif: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderColor: 'rgba(255,255,255,0.4)',
  },
  modeBtnTexte: { fontSize: 14, color: 'rgba(255,255,255,0.6)', fontWeight: '500' },

  // Notif automatique
  notifAuto: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10,
    backgroundColor: '#FFF3E0',
    borderRadius: 12, padding: 14, marginBottom: 14,
    borderWidth: 1, borderColor: '#FFE0B2',
  },
  notifAutoTitre: { fontSize: 13, fontWeight: '700', color: '#E65100', marginBottom: 4 },
  notifAutoTexte: { fontSize: 13, color: '#BF360C', lineHeight: 18 },

  // Stats en cours
  statsEnCours: {
    backgroundColor: '#fff', borderRadius: 14,
    padding: 16, marginBottom: 14,
    flexDirection: 'row', alignItems: 'center',
    ...Shadows.sm,
  },
  statEnCoursItem: { flex: 1, alignItems: 'center' },
  statEnCoursValeur: { fontSize: 22, fontWeight: '800', color: '#1A1A2E' },
  statEnCoursUnite: { fontSize: 12, color: '#9E9E9E', marginTop: -2 },
  statEnCoursLabel: { fontSize: 11, color: '#9E9E9E', marginTop: 4 },
  statEnCoursSep: { width: 1, height: 40, backgroundColor: '#F0F0F0' },
  btnRecalculer: { paddingHorizontal: 10, paddingVertical: 6 },
  btnRecalculerTexte: { fontSize: 13, color: '#1976D2', fontWeight: '600' },

  // Carte IA
  carteIA: {
    borderRadius: 18, padding: 18, marginBottom: 20,
  },
  carteIAEntete: {
    flexDirection: 'row', alignItems: 'center',
    gap: 8, marginBottom: 16,
  },
  carteIATitre: { flex: 1, fontSize: 15, fontWeight: '700', color: '#fff' },
  badgeLive: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 6, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
  },
  badgeLiveTexte: { fontSize: 11, color: '#fff', fontWeight: '700', letterSpacing: 1 },

  // Grille cultures
  culturesGrille: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 10,
  },
  cultureItem: {
    width: (SW - 32 - 36 - 10) / 2,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12, padding: 14,
  },
  cultureLabel: { fontSize: 11, color: 'rgba(255,255,255,0.6)', fontWeight: '700', letterSpacing: 0.5, marginBottom: 6 },
  cultureValeur: { fontSize: 26, fontWeight: '800', color: '#fff' },
  cultureUnite: { fontSize: 13, color: 'rgba(255,255,255,0.6)' },
  cultureBarre: { height: 3, backgroundColor: '#4CAF50', borderRadius: 2, marginTop: 10, width: '100%', opacity: 0.6 },
  btnModifier: { alignSelf: 'flex-end', marginTop: 12 },
  btnModifierTexte: { fontSize: 13, color: '#00BCD4', fontWeight: '600' },

  // Section titre
  sectionTitre: { fontSize: 16, fontWeight: '700', color: '#1A1A2E', marginBottom: 12 },

  // Carte session
  carteSession: {
    backgroundColor: '#fff', borderRadius: 14,
    padding: 16, marginBottom: 10,
    flexDirection: 'row', alignItems: 'center', gap: 12,
    ...Shadows.sm,
  },
  carteSessionGauche: { alignItems: 'center', minWidth: 36 },
  carteSessionHeure: { fontSize: 18, fontWeight: '800', color: '#1A1A2E' },
  carteSessionMinutes: { fontSize: 13, color: '#9E9E9E' },
  carteSessionMilieu: { flex: 1 },
  carteSessionCulture: { fontSize: 14, fontWeight: '600', color: '#1A1A2E' },
  carteSessionMethode: { fontSize: 12, color: '#9E9E9E', marginTop: 3 },
  carteSessionDroite: { alignItems: 'flex-end' },
  carteSessionBadge: { fontSize: 13, fontWeight: '700' },
  carteSessionVolume: { fontSize: 13, color: '#9E9E9E', marginTop: 3 },

  // État vide
  etatVide: { alignItems: 'center', paddingVertical: 40 },
  etatVideTitre: { fontSize: 15, color: '#9E9E9E', marginTop: 12 },
  btnVideAction: {
    marginTop: 14, backgroundColor: '#1976D2',
    paddingHorizontal: 24, paddingVertical: 12, borderRadius: 100,
  },
  btnVideActionTexte: { fontSize: 14, color: '#fff', fontWeight: '600' },

  // Modal
  modalEntete: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20, paddingTop: Platform.OS === 'ios' ? 56 : 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1, borderBottomColor: '#F0F0F0',
  },
  modalBtnFermer: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#F5F5F5',
    alignItems: 'center', justifyContent: 'center',
  },
  modalTitre: { fontSize: 17, fontWeight: '700', color: '#1A1A2E' },
  modalCorps: { flex: 1, padding: 20, backgroundColor: '#F8F9FA' },

  groupeTitre: { fontSize: 15, fontWeight: '700', color: '#1A1A2E', marginTop: 16, marginBottom: 10 },
  champ: { marginBottom: 14 },
  champLabel: { fontSize: 14, fontWeight: '500', color: '#424242', marginBottom: 6 },
  champInputWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 10,
    borderWidth: 1.5, borderColor: '#E0E0E0',
    paddingHorizontal: 14,
  },
  champInput: { flex: 1, fontSize: 16, color: '#1A1A2E', paddingVertical: 13 },
  champUnite: { fontSize: 13, color: '#9E9E9E' },

  chipBtn: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 100, borderWidth: 1.5, borderColor: '#E0E0E0',
    marginRight: 8, backgroundColor: '#fff',
  },
  chipBtnActif: { backgroundColor: '#1976D2', borderColor: '#1976D2' },
  chipBtnText: { fontSize: 13, fontWeight: '500', color: '#616161' },

  btnCalculerWrap: { borderRadius: 12, overflow: 'hidden', marginBottom: 14 },
  btnCalculer: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 8, paddingVertical: 14,
  },
  btnCalculerTexte: { fontSize: 15, fontWeight: '600', color: '#fff' },

  recomBox: {
    backgroundColor: '#EEF6FF', borderRadius: 12,
    padding: 14, marginBottom: 16,
    borderWidth: 1, borderColor: '#BBDEFB',
  },
  recomTitre: { fontSize: 14, fontWeight: '700', color: '#1565C0', marginBottom: 6 },
  recomTexte: { fontSize: 13, color: '#424242', lineHeight: 20, marginBottom: 12 },
  recomStats: { flexDirection: 'row', gap: 20 },
  recomStat: { alignItems: 'center' },
  recomStatVal: { fontSize: 20, fontWeight: '800', color: '#1565C0' },
  recomStatLabel: { fontSize: 11, color: '#9E9E9E' },

  notesInput: {
    backgroundColor: '#fff', borderRadius: 10,
    borderWidth: 1.5, borderColor: '#E0E0E0',
    padding: 12, fontSize: 14, color: '#1A1A2E',
    minHeight: 80, textAlignVertical: 'top', marginBottom: 16,
  },

  btnSauvegarderWrap: { borderRadius: 12, overflow: 'hidden' },
  btnSauvegarder: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 8, paddingVertical: 16,
  },
  btnSauvegarderTexte: { fontSize: 15, fontWeight: '700', color: '#fff' },
});