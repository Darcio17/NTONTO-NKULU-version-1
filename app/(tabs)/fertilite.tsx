// app/(tabs)/fertilite.tsx
// Module fertilité — saisie NPK + analyse + historique
// Style glassmorphism avec dégradé NTOTO NKULU

import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform, Alert,
  Dimensions, Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSelector, useDispatch } from 'react-redux';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { RootState, AppDispatch } from '../../src/presentation/store';
import { chargerLectures, sauvegarderLecture } from '../../src/presentation/store/slices/fertiliteSlice';
import { Colors, Spacing, BorderRadius, Shadows } from '../../src/presentation/theme';
import { ParametresSolForm, LectureSol } from '../../src/domain/entities';

const { width: W } = Dimensions.get('window');

// ================================================================
// EN-TÊTE avec dégradé glassmorphism
// ================================================================
function EnteteFertilite({ onAjouter }: { onAjouter: () => void }) {
  return (
    <LinearGradient
      colors={['#0A2342', '#1B5E20', '#0D47A1']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.entete}
    >
      <View>
        <Text style={styles.enteteTitre}>Fertilité du sol</Text>
        <Text style={styles.enteteSubTitre}>Analyse NPK et recommandations</Text>
      </View>
      <TouchableOpacity style={styles.btnAjouter} onPress={onAjouter}>
        <MaterialCommunityIcons name="plus" size={22} color="#fff" />
        <Text style={styles.btnAjouterText}>Mesurer</Text>
      </TouchableOpacity>
    </LinearGradient>
  );
}

// ================================================================
// JAUGE DE SCORE FERTILITÉ
// ================================================================
function JaugeScore({ score, classification }: { score: number; classification?: string }) {
  const couleur = score >= 70 ? Colors.fertile : score >= 40 ? Colors.moyen : Colors.pauvre;
  return (
    <View style={styles.jaugeContainer}>
      <View style={[styles.jaugeBarre, { backgroundColor: Colors.gris[200] }]}>
        <View style={[styles.jaugeRemplissage, { width: `${score}%`, backgroundColor: couleur }]} />
      </View>
      <View style={styles.jaugeLabels}>
        <Text style={styles.jaugeLabelLeft}>Pauvre</Text>
        <View style={styles.jaugeScore}>
          <Text style={[styles.jaugeScoreValeur, { color: couleur }]}>{score}</Text>
          <Text style={styles.jaugeScoreMax}>/100</Text>
        </View>
        <Text style={styles.jaugeLabelRight}>Fertile</Text>
      </View>
      {classification && (
        <View style={[styles.classificationBadge, { backgroundColor: couleur + '22' }]}>
          <View style={[styles.classificationPoint, { backgroundColor: couleur }]} />
          <Text style={[styles.classificationText, { color: couleur }]}>Sol {classification}</Text>
        </View>
      )}
    </View>
  );
}

// ================================================================
// CARTE PARAMÈTRE INDIVIDUEL
// ================================================================
function CarteParametre({ label, valeur, unite, couleur, icone }: {
  label: string; valeur?: number; unite: string; couleur: string; icone: string;
}) {
  return (
    <View style={[styles.carteParam, { borderTopColor: couleur }]}>
      <MaterialCommunityIcons name={icone as any} size={20} color={couleur} />
      <Text style={styles.carteParamValeur}>
        {valeur !== undefined ? valeur.toFixed(1) : '--'}
      </Text>
      <Text style={styles.carteParamUnite}>{unite}</Text>
      <Text style={styles.carteParamLabel}>{label}</Text>
    </View>
  );
}

// ================================================================
// CARTE RÉSULTAT D'UNE LECTURE SOL
// ================================================================
function CarteResultat({ lecture }: { lecture: LectureSol }) {
  const couleur = lecture.classification === 'fertile' ? Colors.fertile
    : lecture.classification === 'moyen' ? Colors.moyen : Colors.pauvre;

  return (
    <View style={[styles.carteResultat, { borderLeftColor: couleur }]}>
      <View style={styles.carteResultatEntete}>
        <Text style={styles.carteResultatDate}>
          {format(new Date(lecture.createdAt), 'dd MMM yyyy à HH:mm', { locale: fr })}
        </Text>
        <View style={[styles.badgeClassif, { backgroundColor: couleur + '22' }]}>
          <Text style={[styles.badgeClassifText, { color: couleur }]}>
            {lecture.classification ?? 'En attente'}
          </Text>
        </View>
      </View>

      {lecture.scoreFertilite !== undefined && (
        <JaugeScore score={lecture.scoreFertilite} />
      )}

      <View style={styles.parametresGrid}>
        <CarteParametre label="Azote N" valeur={lecture.azoteN} unite="mg/kg" couleur={Colors.vert[600]} icone="alpha-n-circle" />
        <CarteParametre label="Phosphore P" valeur={lecture.phosphoreP} unite="mg/kg" couleur={Colors.bleu[700]} icone="alpha-p-circle" />
        <CarteParametre label="Potassium K" valeur={lecture.potassiumK} unite="mg/kg" couleur={Colors.terre[600]} icone="alpha-k-circle" />
        <CarteParametre label="pH" valeur={lecture.ph} unite="" couleur="#7B1FA2" icone="ph" />
        <CarteParametre label="Humidité" valeur={lecture.humiditePct} unite="%" couleur={Colors.bleu[600]} icone="water-percent" />
        <CarteParametre label="Temp. sol" valeur={lecture.temperatureSol} unite="°C" couleur={Colors.avertissement} icone="thermometer" />
      </View>

      {lecture.culturesRecommandees && lecture.culturesRecommandees.length > 0 && (
        <View style={styles.recommandations}>
          <Text style={styles.recommandationsTitre}>
            <MaterialCommunityIcons name="sprout" size={14} color={Colors.vert[700]} />
            {' '}Cultures recommandées
          </Text>
          <View style={styles.culturesGrid}>
            {lecture.culturesRecommandees.map((c) => (
              <View key={c} style={styles.cultureBadge}>
                <Text style={styles.cultureBadgeText}>{c}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {lecture.engraisRecommande && (
        <View style={styles.engraisBox}>
          <MaterialCommunityIcons name="bottle-tonic" size={16} color={Colors.terre[600]} />
          <View style={{ flex: 1 }}>
            <Text style={styles.engraisLabel}>{lecture.engraisRecommande}</Text>
            <Text style={styles.engraisDosage}>{lecture.dosageEngrais}</Text>
          </View>
        </View>
      )}

      <View style={styles.sourceBadge}>
        <MaterialCommunityIcons
          name={lecture.source === 'capteur_iot' ? 'bluetooth' : 'pencil'}
          size={12} color={Colors.gris[500]}
        />
        <Text style={styles.sourceText}>
          {lecture.source === 'capteur_iot' ? 'Capteur IoT' : 'Saisie manuelle'}
        </Text>
        {lecture.syncStatus === 'pending' && (
          <View style={styles.syncBadge}>
            <Text style={styles.syncBadgeText}>⏳ En attente sync</Text>
          </View>
        )}
      </View>
    </View>
  );
}

// ================================================================
// CHAMP DE FORMULAIRE
// ================================================================
function ChampFormulaire({ label, unite, valeur, onChanger, placeholder, aide, couleur }: {
  label: string; unite: string; valeur: string; onChanger: (v: string) => void;
  placeholder?: string; aide?: string; couleur?: string;
}) {
  return (
    <View style={styles.champWrapper}>
      <Text style={styles.champLabel}>{label}</Text>
      {aide && <Text style={styles.champAide}>{aide}</Text>}
      <View style={[styles.champInputWrapper, couleur ? { borderColor: couleur } : {}]}>
        <TextInput
          style={styles.champInput}
          value={valeur}
          onChangeText={onChanger}
          keyboardType="decimal-pad"
          placeholder={placeholder ?? '0.0'}
          placeholderTextColor={Colors.gris[400]}
        />
        {unite ? <Text style={styles.champUnite}>{unite}</Text> : null}
      </View>
    </View>
  );
}

// ================================================================
// MODAL DE SAISIE
// ================================================================
function ModalSaisie({ visible, onFermer, onSauvegarder, sauvegarde }: {
  visible: boolean; onFermer: () => void;
  onSauvegarder: (form: ParametresSolForm) => void; sauvegarde: boolean;
}) {
  const { parcelleActive } = useSelector((s: RootState) => s.parcelles);
  const [form, setForm] = useState<ParametresSolForm>({
    parcelleId: parcelleActive?.id ?? '',
    azoteN: '', phosphoreP: '', potassiumK: '',
    ph: '', humiditePct: '', temperatureSol: '',
    conductiviteEc: '', source: 'manuel', notes: '',
  });

  const set = (champ: keyof ParametresSolForm) => (val: string) =>
    setForm((prev) => ({ ...prev, [champ]: val }));

  const valider = () => {
    if (!parcelleActive?.id) {
      Alert.alert('Erreur', 'Veuillez sélectionner une parcelle d\'abord.');
      return;
    }
    if (!form.azoteN && !form.ph && !form.phosphoreP) {
      Alert.alert('Données insuffisantes', 'Entrez au moins 2 paramètres.');
      return;
    }
    onSauvegarder({ ...form, parcelleId: parcelleActive.id });
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

        {/* En-tête modal */}
        <View style={styles.modalEntete}>
          <TouchableOpacity onPress={onFermer} style={styles.modalBtnFermer}>
            <MaterialCommunityIcons name="close" size={24} color={Colors.gris[700]} />
          </TouchableOpacity>
          <Text style={styles.modalTitre}>Nouvelle mesure sol</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView style={styles.modalCorps} showsVerticalScrollIndicator={false}>

          {/* Sélecteur source */}
          <View style={styles.sourceSelector}>
            <Text style={styles.sourceSelectorLabel}>Source des données</Text>
            <View style={styles.sourceSelectorBtns}>
              {(['manuel', 'capteur_iot'] as const).map((src) => (
                <TouchableOpacity
                  key={src}
                  style={[styles.sourceSelectorBtn, form.source === src && styles.sourceSelectorBtnActif]}
                  onPress={() => setForm((p) => ({ ...p, source: src }))}
                >
                  <MaterialCommunityIcons
                    name={src === 'capteur_iot' ? 'bluetooth' : 'pencil'}
                    size={16}
                    color={form.source === src ? '#fff' : Colors.gris[600]}
                  />
                  <Text style={[styles.sourceSelectorBtnText, form.source === src && { color: '#fff' }]}>
                    {src === 'capteur_iot' ? 'Capteur IoT' : 'Manuel'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* NPK */}
          <Text style={styles.groupeTitre}>Macronutriments</Text>
          <ChampFormulaire label="Azote (N)" unite="mg/kg" valeur={form.azoteN}
            onChanger={set('azoteN')} aide="Idéal: 30–60 mg/kg" couleur={Colors.vert[600]} />
          <ChampFormulaire label="Phosphore (P)" unite="mg/kg" valeur={form.phosphoreP}
            onChanger={set('phosphoreP')} aide="Idéal: 15–30 mg/kg" couleur={Colors.bleu[700]} />
          <ChampFormulaire label="Potassium (K)" unite="mg/kg" valeur={form.potassiumK}
            onChanger={set('potassiumK')} aide="Idéal: 150–250 mg/kg" couleur={Colors.terre[600]} />

          {/* Physico-chimiques */}
          <Text style={styles.groupeTitre}>Paramètres physico-chimiques</Text>
          <ChampFormulaire label="pH du sol" unite="" valeur={form.ph}
            onChanger={set('ph')} aide="Idéal: 6.0–7.0" couleur="#7B1FA2" />
          <ChampFormulaire label="Humidité" unite="%" valeur={form.humiditePct}
            onChanger={set('humiditePct')} aide="0–100%" couleur={Colors.bleu[600]} />
          <ChampFormulaire label="Température sol" unite="°C" valeur={form.temperatureSol}
            onChanger={set('temperatureSol')} couleur={Colors.avertissement} />
          <ChampFormulaire label="Conductivité électrique" unite="dS/m" valeur={form.conductiviteEc}
            onChanger={set('conductiviteEc')} aide="0–4 dS/m (optimal < 1)" couleur={Colors.gris[600]} />

          {/* Notes */}
          <Text style={styles.groupeTitre}>Notes</Text>
          <TextInput
            style={styles.notesInput}
            value={form.notes}
            onChangeText={set('notes')}
            multiline numberOfLines={3}
            placeholder="Observations, conditions de prélèvement..."
            placeholderTextColor={Colors.gris[400]}
          />

          {/* Bouton sauvegarder */}
          <TouchableOpacity
            style={[styles.btnSauvegarderWrap, sauvegarde && { opacity: 0.7 }]}
            onPress={valider} disabled={sauvegarde}
          >
            <LinearGradient
              colors={['#42A5F5', '#1565C0']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={styles.btnSauvegarder}
            >
              <MaterialCommunityIcons name="content-save" size={20} color="#fff" />
              <Text style={styles.btnSauvegarderText}>
                {sauvegarde ? 'Sauvegarde...' : 'Analyser et sauvegarder'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ================================================================
// ÉCRAN PRINCIPAL
// ================================================================
export default function FertiliteScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const [modalVisible, setModalVisible] = useState(false);
  const { utilisateur } = useSelector((s: RootState) => s.auth);
  const { parcelleActive } = useSelector((s: RootState) => s.parcelles);
  const { lectures, chargement, sauvegarde } = useSelector((s: RootState) => s.fertilite);

  useEffect(() => {
    if (parcelleActive?.id) dispatch(chargerLectures(parcelleActive.id));
  }, [parcelleActive]);

  const handleSauvegarder = useCallback(async (form: ParametresSolForm) => {
    if (!utilisateur?.id) return;
    const result = await dispatch(sauvegarderLecture({ form, userId: utilisateur.id }));
    if (sauvegarderLecture.fulfilled.match(result)) {
      setModalVisible(false);
      Alert.alert(
        'Analyse terminée ✅',
        `Score: ${result.payload.scoreFertilite}/100\nSol ${result.payload.classification}`,
      );
    } else {
      Alert.alert('Erreur', 'Impossible de sauvegarder la mesure.');
    }
  }, [utilisateur]);

  return (
    <View style={styles.container}>
      <EnteteFertilite onAjouter={() => setModalVisible(true)} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.listeContent}>

        {!parcelleActive && (
          <View style={styles.etatVide}>
            <MaterialCommunityIcons name="map-marker-off" size={56} color={Colors.gris[300]} />
            <Text style={styles.etatVideTitre}>Aucune parcelle sélectionnée</Text>
            <Text style={styles.etatVideSubtitle}>Créez une parcelle depuis le tableau de bord</Text>
          </View>
        )}

        {parcelleActive && lectures.length === 0 && !chargement && (
          <View style={styles.etatVide}>
            <MaterialCommunityIcons name="test-tube-empty" size={56} color={Colors.gris[300]} />
            <Text style={styles.etatVideTitre}>Aucune mesure enregistrée</Text>
            <Text style={styles.etatVideSubtitle}>Appuyez sur "Mesurer" pour analyser votre sol</Text>
            <TouchableOpacity style={styles.btnVideActionWrap} onPress={() => setModalVisible(true)}>
              <LinearGradient
                colors={['#42A5F5', '#1565C0']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={styles.btnVideAction}
              >
                <Text style={styles.btnVideActionText}>Commencer l'analyse</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        {lectures.map((lecture) => (
          <CarteResultat key={lecture.id} lecture={lecture} />
        ))}

        <View style={{ height: 30 }} />
      </ScrollView>

      <ModalSaisie
        visible={modalVisible}
        onFermer={() => setModalVisible(false)}
        onSauvegarder={handleSauvegarder}
        sauvegarde={sauvegarde}
      />
    </View>
  );
}

// ================================================================
// STYLES COMPLETS
// ================================================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.gris[100] },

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
  btnAjouter: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 100,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
  },
  btnAjouterText: { fontSize: 14, color: '#fff', fontWeight: '500' },

  listeContent: { padding: Spacing.base },

  // Carte résultat
  carteResultat: {
    backgroundColor: Colors.blanc_pur,
    borderRadius: 16, padding: Spacing.base,
    marginBottom: Spacing.base, borderLeftWidth: 5,
    ...Shadows.md,
  },
  carteResultatEntete: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: Spacing.sm,
  },
  carteResultatDate: { fontSize: 12, color: Colors.gris[500] },
  badgeClassif: { borderRadius: 100, paddingHorizontal: 10, paddingVertical: 3 },
  badgeClassifText: { fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },

  // Jauge
  jaugeContainer: { marginVertical: Spacing.sm },
  jaugeBarre: { height: 10, borderRadius: 5, overflow: 'hidden' },
  jaugeRemplissage: { height: '100%', borderRadius: 5 },
  jaugeLabels: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginTop: 4,
  },
  jaugeLabelLeft: { fontSize: 11, color: Colors.pauvre },
  jaugeLabelRight: { fontSize: 11, color: Colors.fertile },
  jaugeScore: { flexDirection: 'row', alignItems: 'baseline' },
  jaugeScoreValeur: { fontSize: 28, fontWeight: '700' },
  jaugeScoreMax: { fontSize: 13, color: Colors.gris[500], marginLeft: 2 },
  classificationBadge: {
    flexDirection: 'row', alignItems: 'center',
    alignSelf: 'flex-start', paddingHorizontal: 10,
    paddingVertical: 4, borderRadius: 100, marginTop: 6, gap: 6,
  },
  classificationPoint: { width: 8, height: 8, borderRadius: 4 },
  classificationText: { fontSize: 13, fontWeight: '500', textTransform: 'capitalize' },

  // Grille paramètres
  parametresGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: Spacing.sm },
  carteParam: {
    width: '30%', backgroundColor: Colors.gris[50],
    borderRadius: 8, padding: Spacing.sm,
    alignItems: 'center', borderTopWidth: 3,
  },
  carteParamValeur: { fontSize: 16, fontWeight: '600', color: Colors.noir, marginTop: 4 },
  carteParamUnite: { fontSize: 10, color: Colors.gris[500] },
  carteParamLabel: { fontSize: 10, color: Colors.gris[600], marginTop: 2, textAlign: 'center' },

  // Recommandations
  recommandations: {
    marginTop: Spacing.md, backgroundColor: Colors.vert[50],
    borderRadius: 8, padding: Spacing.sm,
  },
  recommandationsTitre: { fontSize: 13, fontWeight: '600', color: Colors.vert[800], marginBottom: 6 },
  culturesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cultureBadge: {
    backgroundColor: Colors.vert[800], borderRadius: 100,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  cultureBadgeText: { fontSize: 12, color: '#fff' },

  // Engrais
  engraisBox: {
    flexDirection: 'row', alignItems: 'flex-start',
    backgroundColor: Colors.terre[100], borderRadius: 8,
    padding: Spacing.sm, marginTop: Spacing.sm, gap: Spacing.sm,
  },
  engraisLabel: { fontSize: 13, fontWeight: '600', color: Colors.terre[800] },
  engraisDosage: { fontSize: 12, color: Colors.terre[600], marginTop: 2 },

  // Source sync
  sourceBadge: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.sm, gap: 4 },
  sourceText: { fontSize: 11, color: Colors.gris[500] },
  syncBadge: {
    marginLeft: 8, backgroundColor: Colors.avertissement + '22',
    borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2,
  },
  syncBadgeText: { fontSize: 10, color: Colors.avertissement },

  // État vide
  etatVide: { alignItems: 'center', paddingVertical: 60 },
  etatVideTitre: { fontSize: 18, fontWeight: '600', color: Colors.gris[600], marginTop: 16 },
  etatVideSubtitle: { fontSize: 14, color: Colors.gris[400], marginTop: 6, textAlign: 'center' },
  btnVideActionWrap: { marginTop: 20, borderRadius: 100, overflow: 'hidden' },
  btnVideAction: { paddingHorizontal: 28, paddingVertical: 14, borderRadius: 100 },
  btnVideActionText: { fontSize: 15, color: '#fff', fontWeight: '600' },

  // Modal
  modalEntete: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', padding: Spacing.base,
    borderBottomWidth: 1, borderBottomColor: Colors.gris[200],
    backgroundColor: Colors.blanc_pur,
    paddingTop: Platform.OS === 'ios' ? 56 : Spacing.base,
  },
  modalBtnFermer: { padding: 8 },
  modalTitre: { fontSize: 18, fontWeight: '600', color: Colors.noir },
  modalCorps: { flex: 1, backgroundColor: Colors.gris[50], padding: Spacing.base },

  // Sélecteur source
  sourceSelector: { marginBottom: Spacing.lg },
  sourceSelectorLabel: { fontSize: 14, fontWeight: '500', color: Colors.gris[700], marginBottom: 8 },
  sourceSelectorBtns: { flexDirection: 'row', gap: 10 },
  sourceSelectorBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 6, paddingVertical: 10,
    borderRadius: 10, borderWidth: 1.5, borderColor: Colors.gris[300],
    backgroundColor: Colors.blanc_pur,
  },
  sourceSelectorBtnActif: { backgroundColor: Colors.vert[800], borderColor: Colors.vert[800] },
  sourceSelectorBtnText: { fontSize: 14, fontWeight: '500', color: Colors.gris[600] },

  // Champs formulaire
  groupeTitre: { fontSize: 15, fontWeight: '700', color: Colors.noir, marginTop: 16, marginBottom: 8 },
  champWrapper: { marginBottom: Spacing.sm },
  champLabel: { fontSize: 14, fontWeight: '500', color: Colors.noir, marginBottom: 2 },
  champAide: { fontSize: 11, color: Colors.gris[500], marginBottom: 4 },
  champInputWrapper: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.blanc_pur, borderRadius: 8,
    borderWidth: 1.5, borderColor: Colors.gris[300], paddingHorizontal: Spacing.sm,
  },
  champInput: { flex: 1, fontSize: 17, color: Colors.noir, paddingVertical: 12 },
  champUnite: { fontSize: 13, color: Colors.gris[500] },
  notesInput: {
    backgroundColor: Colors.blanc_pur, borderRadius: 8,
    borderWidth: 1.5, borderColor: Colors.gris[300],
    padding: Spacing.sm, fontSize: 14, color: Colors.noir,
    minHeight: 80, textAlignVertical: 'top', marginBottom: Spacing.base,
  },

  // Bouton sauvegarder
  btnSauvegarderWrap: { borderRadius: 100, overflow: 'hidden', marginTop: Spacing.md },
  btnSauvegarder: {
    paddingVertical: 16, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  btnSauvegarderText: { fontSize: 16, fontWeight: '600', color: '#fff' },
});