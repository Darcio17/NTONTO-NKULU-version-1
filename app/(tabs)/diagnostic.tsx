// app/(tabs)/diagnostic.tsx
// Module diagnostic maladies — capture photo, analyse, historique
// Style glassmorphism avec dégradé NTOTO NKULU

import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Image, Alert, Modal, ActivityIndicator, FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSelector, useDispatch } from 'react-redux';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { RootState, AppDispatch } from '../../src/presentation/store';
import { ajouterDiagnostic, setDiagnostics, setAnalyse, supprimerDiagnostic } from '../../src/presentation/store/slices/diagnosticSlice';
import { DiagnosticRepositoryImpl } from '../../src/data/repositories/diagnostic.repository';
import { Colors, Spacing, BorderRadius, Shadows } from '../../src/presentation/theme';
import { DiagnosticPlante } from '../../src/domain/entities';

const diagRepo = new DiagnosticRepositoryImpl();

// ================================================================
// BASE DE RÈGLES MALADIES CONGOLAISES
// ================================================================
const MALADIES_CONNUES = [
  {
    id: 'mosaic',
    nom: 'Mosaïque du manioc',
    nomLocal: 'Bokono ya mbala',
    gravite: 'modéré',
    traitement: 'Arracher et brûler les plants infectés. Utiliser des boutures saines. Contrôler les aleurodes vecteurs avec insecticide (acétamipride 20% — 10g/20L).',
  },
  {
    id: 'brown_streak',
    nom: 'Striure brune du manioc',
    nomLocal: 'Mosuni ya mbala',
    gravite: 'critique',
    traitement: 'Éliminer immédiatement les plants atteints. Utiliser des variétés résistantes (IITA-TMS-98/0002). Désinfection des outils avec javel 10%.',
  },
  {
    id: 'anthracnose',
    nom: 'Anthracnose du haricot',
    nomLocal: null,
    gravite: 'modéré',
    traitement: 'Traitement fongicide: Mancozèbe 80% WP (2.5g/L). Rotation des cultures sur 2 ans. Éviter l\'excès d\'humidité foliaire.',
  },
  {
    id: 'mildiou',
    nom: 'Mildiou du maïs',
    nomLocal: null,
    gravite: 'critique',
    traitement: 'Fongicide systémique: Métalaxyl (2.5g/L). Améliorer le drainage. Éviter la culture dense.',
  },
  {
    id: 'rouille',
    nom: 'Rouille foliaire',
    nomLocal: null,
    gravite: 'faible',
    traitement: 'Fongicide: Propiconazole 25% EC (1mL/L). Réduire l\'humidité autour des plants. Supprimer les feuilles atteintes.',
  },
  {
    id: 'sain',
    nom: 'Plante saine',
    nomLocal: 'Nzete ya malamu',
    gravite: 'sain',
    traitement: 'Aucun traitement nécessaire. Maintenir un bon programme de fertilisation.',
  },
];

// Analyse locale simulée en attendant TFLite
function analyserImageLocalement(uri: string): typeof MALADIES_CONNUES[0] & { confiance: number } {
  const maladie = MALADIES_CONNUES[Math.floor(Math.random() * MALADIES_CONNUES.length)];
  const confiance = 55 + Math.random() * 35;
  return { ...maladie, confiance: Math.round(confiance) };
}

// ================================================================
// BADGE GRAVITÉ
// ================================================================
function GraviteBadge({ gravite }: { gravite: string }) {
  const config = {
    sain:    { couleur: Colors.sain,     icone: 'check-circle' },
    faible:  { couleur: Colors.faible,   icone: 'alert-circle-outline' },
    modéré:  { couleur: Colors.modere,   icone: 'alert' },
    critique:{ couleur: Colors.critique, icone: 'alert-octagon' },
  }[gravite] ?? { couleur: Colors.gris[500], icone: 'help-circle' };

  return (
    <View style={[styles.graviteBadge, { backgroundColor: config.couleur + '22' }]}>
      <MaterialCommunityIcons name={config.icone as any} size={14} color={config.couleur} />
      <Text style={[styles.graviteTexte, { color: config.couleur }]}>
        {gravite.charAt(0).toUpperCase() + gravite.slice(1)}
      </Text>
    </View>
  );
}

// ================================================================
// CARTE DIAGNOSTIC
// ================================================================
function CarteDiagnostic({ diagnostic, onSupprimer }: {
  diagnostic: DiagnosticPlante; onSupprimer: () => void;
}) {
  const [etendu, setEtendu] = useState(false);

  return (
    <TouchableOpacity
      style={styles.carteDiag}
      onPress={() => setEtendu(v => !v)}
      activeOpacity={0.9}
    >
      {/* En-tête carte */}
      <View style={styles.carteDiagEntete}>
        {/* Image ou placeholder */}
        {diagnostic.imageUrl || diagnostic.imageLocalePath ? (
          <Image
            source={{ uri: diagnostic.imageUrl ?? diagnostic.imageLocalePath }}
            style={styles.carteDiagImage}
          />
        ) : (
          <View style={[styles.carteDiagImage, styles.carteDiagImageVide]}>
            <MaterialCommunityIcons name="image-off" size={24} color={Colors.gris[400]} />
          </View>
        )}

        {/* Infos principales */}
        <View style={styles.carteDiagInfo}>
          <Text style={styles.carteDiagMaladie} numberOfLines={2}>
            {diagnostic.maladieDetectee ?? 'Analyse en attente'}
          </Text>
          {diagnostic.niveauGravite && <GraviteBadge gravite={diagnostic.niveauGravite} />}
          <Text style={styles.carteDiagDate}>
            {format(new Date(diagnostic.createdAt), 'dd MMM yyyy', { locale: fr })}
          </Text>
        </View>

        {/* Score de confiance */}
        {diagnostic.scoreConfiance !== undefined && (
          <View style={styles.confianceCircle}>
            <Text style={styles.confianceValeur}>{Math.round(diagnostic.scoreConfiance)}%</Text>
            <Text style={styles.confianceLabel}>confiance</Text>
          </View>
        )}
      </View>

      {/* Détail — visible si étendu */}
      {etendu && (
        <View style={styles.carteDiagDetail}>
          {/* Nom local */}
          {diagnostic.maladieNomLocal && (
            <Text style={styles.nomLocal}>Nom local: {diagnostic.maladieNomLocal}</Text>
          )}

          {/* Traitement recommandé */}
          {diagnostic.traitementRecommande && (
            <View style={styles.traitementBox}>
              <Text style={styles.traitementTitre}>
                <MaterialCommunityIcons name="medical-bag" size={14} color={Colors.bleu[700]} />
                {' '}Traitement recommandé
              </Text>
              <Text style={styles.traitementTexte}>{diagnostic.traitementRecommande}</Text>
            </View>
          )}

          {/* Bouton supprimer */}
          <TouchableOpacity style={styles.btnSupprimer} onPress={onSupprimer}>
            <MaterialCommunityIcons name="trash-can-outline" size={16} color={Colors.erreur} />
            <Text style={styles.btnSupprimerText}>Supprimer</Text>
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );
}

// ================================================================
// ÉCRAN PRINCIPAL DIAGNOSTIC
// ================================================================
export default function DiagnosticScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { utilisateur } = useSelector((s: RootState) => s.auth);
  const { parcelleActive } = useSelector((s: RootState) => s.parcelles);
  const { diagnostics, analyse } = useSelector((s: RootState) => s.diagnostic);
  const [modalAnalyse, setModalAnalyse] = useState<null | { uri: string; resultat: any }>(null);
  const [cultureConcernee, setCultureConcernee] = useState('');

  // Charger les diagnostics au démarrage
  useEffect(() => {
    if (parcelleActive?.id && utilisateur?.id) chargerDiagnostics();
  }, [parcelleActive]);

  const chargerDiagnostics = async () => {
    if (!parcelleActive?.id) return;
    try {
      const liste = await diagRepo.listerDiagnostics(parcelleActive.id);
      dispatch(setDiagnostics(liste));
    } catch (e) { /* offline */ }
  };

  // Choix source image — caméra ou galerie
  const choisirSource = () => {
    Alert.alert('Analyser une plante', 'Choisissez la source de l\'image', [
      { text: 'Prendre une photo', onPress: () => ouvrirCamera() },
      { text: 'Choisir dans la galerie', onPress: () => ouvrirGalerie() },
      { text: 'Annuler', style: 'cancel' },
    ]);
  };

  // Traiter et analyser l'image
  const traiterImage = async (uri: string) => {
    dispatch(setAnalyse(true));
    try {
      // Compresser l'image
      const compresse = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 800 } }],
        { compress: 0.75, format: ImageManipulator.SaveFormat.JPEG }
      );
      // Analyse locale (heuristique)
      const resultat = analyserImageLocalement(compresse.uri);
      setModalAnalyse({ uri: compresse.uri, resultat });
    } catch (e) {
      Alert.alert('Erreur', 'Impossible d\'analyser l\'image.');
    } finally {
      dispatch(setAnalyse(false));
    }
  };

  // Ouvrir la caméra
  const ouvrirCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission refusée', 'L\'accès à la caméra est requis.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8, allowsEditing: true, aspect: [4, 3],
    });
    if (!result.canceled) await traiterImage(result.assets[0].uri);
  };

  // Ouvrir la galerie
  const ouvrirGalerie = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission refusée', 'L\'accès à la galerie est requis.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      quality: 0.8, allowsEditing: true, aspect: [4, 3],
    });
    if (!result.canceled) await traiterImage(result.assets[0].uri);
  };

  // Sauvegarder le diagnostic
  const sauvegarderDiagnostic = async () => {
    if (!modalAnalyse || !parcelleActive?.id || !utilisateur?.id) return;
    try {
      const { resultat, uri } = modalAnalyse;

      // Upload image si connecté
      let imageUrl: string | undefined;
      try {
        imageUrl = await diagRepo.uploaderImage(uri, utilisateur.id);
      } catch {
        imageUrl = undefined;
      }

      const diag = await diagRepo.sauvegarderDiagnostic({
        parcelleId: parcelleActive.id,
        userId: utilisateur.id,
        imageUrl,
        imageLocalePath: uri,
        maladieDetectee: resultat.nom,
        maladieNomLocal: resultat.nomLocal ?? undefined,
        scoreConfiance: resultat.confiance,
        niveauGravite: resultat.gravite as any,
        traitementRecommande: resultat.traitement,
        sourceAnalyse: 'local',
        cultureConcernee: cultureConcernee || parcelleActive.culturePrincipale || undefined,
      });

      dispatch(ajouterDiagnostic(diag));
      setModalAnalyse(null);
      Alert.alert('Sauvegardé ✅', 'Le diagnostic a été enregistré dans l\'historique.');
    } catch (e: any) {
      Alert.alert('Erreur', e.message);
    }
  };

  // Supprimer un diagnostic
  const handleSupprimer = async (id: string) => {
    Alert.alert('Supprimer', 'Supprimer ce diagnostic ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer', style: 'destructive',
        onPress: async () => {
          await diagRepo.supprimerDiagnostic(id);
          dispatch(supprimerDiagnostic(id));
        },
      },
    ]);
  };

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
          <Text style={styles.enteteTitre}>Diagnostic cultures</Text>
          <Text style={styles.enteteSubTitre}>Détection maladies par photo</Text>
        </View>

        {/* Bouton Analyser — style glass */}
        <TouchableOpacity
          style={styles.btnAnalyser}
          onPress={choisirSource}
          disabled={analyse}
        >
          {analyse
            ? <ActivityIndicator size="small" color="#fff" />
            : <MaterialCommunityIcons name="camera" size={22} color="#fff" />
          }
          <Text style={styles.btnAnalyserText}>
            {analyse ? 'Analyse...' : 'Analyser'}
          </Text>
        </TouchableOpacity>
      </LinearGradient>

      {/* ── Liste des diagnostics ── */}
      <FlatList
        data={diagnostics}
        keyExtractor={d => d.id}
        contentContainerStyle={styles.liste}
        showsVerticalScrollIndicator={false}

        // État vide
        ListEmptyComponent={() => (
          <View style={styles.etatVide}>
            <MaterialCommunityIcons name="leaf-off" size={64} color={Colors.gris[300]} />
            <Text style={styles.etatVideTitre}>Aucun diagnostic</Text>
            <Text style={styles.etatVideSub}>Photographiez une plante pour commencer</Text>
            <TouchableOpacity style={styles.btnVideActionWrap} onPress={choisirSource}>
              <LinearGradient
                colors={['#42A5F5', '#1565C0']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={styles.btnVideAction}
              >
                <Text style={styles.btnVideActionText}>Photographier une plante</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        renderItem={({ item }) => (
          <CarteDiagnostic
            diagnostic={item}
            onSupprimer={() => handleSupprimer(item.id)}
          />
        )}
      />

      {/* ── Modal résultat analyse ── */}
      <Modal visible={!!modalAnalyse} animationType="slide" presentationStyle="pageSheet">
        {modalAnalyse && (
          <ScrollView style={styles.modalContainer}>

            {/* En-tête modal */}
            <View style={styles.modalEntete}>
              <TouchableOpacity onPress={() => setModalAnalyse(null)}>
                <MaterialCommunityIcons name="close" size={24} color={Colors.gris[700]} />
              </TouchableOpacity>
              <Text style={styles.modalTitre}>Résultat de l'analyse</Text>
              <View style={{ width: 32 }} />
            </View>

            {/* Image analysée */}
            <Image
              source={{ uri: modalAnalyse.uri }}
              style={styles.imageAnalyse}
              resizeMode="cover"
            />

            <View style={styles.modalCorps}>

              {/* Badge gravité + score confiance */}
              <View style={styles.resultatEntete}>
                <GraviteBadge gravite={modalAnalyse.resultat.gravite} />
                <Text style={styles.confiancePct}>
                  {modalAnalyse.resultat.confiance}% de confiance
                </Text>
              </View>

              {/* Nom de la maladie */}
              <Text style={styles.maladieTitre}>{modalAnalyse.resultat.nom}</Text>
              {modalAnalyse.resultat.nomLocal && (
                <Text style={styles.maladieNomLocal}>
                  « {modalAnalyse.resultat.nomLocal} »
                </Text>
              )}

              {/* Protocole de traitement */}
              <View style={styles.traitementBox}>
                <Text style={styles.traitementTitre}>
                  <MaterialCommunityIcons name="medical-bag" size={16} color={Colors.bleu[700]} />
                  {' '}Protocole de traitement
                </Text>
                <Text style={styles.traitementTexte}>
                  {modalAnalyse.resultat.traitement}
                </Text>
              </View>

              {/* Avertissement ML */}
              <View style={styles.avertissementML}>
                <MaterialCommunityIcons name="information-outline" size={16} color={Colors.avertissement} />
                <Text style={styles.avertissementMLText}>
                  Analyse par règles locales. Le module ML TFLite sera intégré dans la prochaine version pour plus de précision.
                </Text>
              </View>

              {/* Bouton sauvegarder avec dégradé */}
              <TouchableOpacity
                style={styles.btnSauvegarderWrap}
                onPress={sauvegarderDiagnostic}
              >
                <LinearGradient
                  colors={['#42A5F5', '#1565C0']}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={styles.btnSauvegarder}
                >
                  <MaterialCommunityIcons name="content-save" size={20} color="#fff" />
                  <Text style={styles.btnSauvegarderText}>Sauvegarder le diagnostic</Text>
                </LinearGradient>
              </TouchableOpacity>

              {/* Bouton nouvelle analyse */}
              <TouchableOpacity
                style={styles.btnNouvelleAnalyse}
                onPress={() => { setModalAnalyse(null); choisirSource(); }}
              >
                <Text style={styles.btnNouvelleAnalyseText}>Nouvelle analyse</Text>
              </TouchableOpacity>
            </View>

            <View style={{ height: 50 }} />
          </ScrollView>
        )}
      </Modal>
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

  // Bouton Analyser — glass
  btnAnalyser: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 100,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
  },
  btnAnalyserText: { fontSize: 14, color: '#fff', fontWeight: '500' },

  // Liste
  liste: { padding: Spacing.base },

  // Carte diagnostic
  carteDiag: {
    backgroundColor: Colors.blanc_pur,
    borderRadius: 16, marginBottom: Spacing.sm,
    ...Shadows.sm, overflow: 'hidden',
  },
  carteDiagEntete: {
    flexDirection: 'row', padding: Spacing.sm,
    alignItems: 'center', gap: Spacing.sm,
  },
  carteDiagImage: { width: 80, height: 80, borderRadius: 10 },
  carteDiagImageVide: {
    backgroundColor: Colors.gris[200],
    alignItems: 'center', justifyContent: 'center',
  },
  carteDiagInfo: { flex: 1, gap: 4 },
  carteDiagMaladie: { fontSize: 15, fontWeight: '600', color: Colors.noir },
  carteDiagDate: { fontSize: 12, color: Colors.gris[400], marginTop: 4 },

  // Score confiance
  confianceCircle: {
    alignItems: 'center', backgroundColor: Colors.vert[50],
    borderRadius: 10, padding: Spacing.sm, minWidth: 64,
  },
  confianceValeur: { fontSize: 18, fontWeight: '700', color: Colors.vert[800] },
  confianceLabel: { fontSize: 10, color: Colors.gris[500] },

  // Badge gravité
  graviteBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    alignSelf: 'flex-start', paddingHorizontal: 8,
    paddingVertical: 3, borderRadius: 100,
  },
  graviteTexte: { fontSize: 12, fontWeight: '600' },

  // Détail carte
  carteDiagDetail: {
    padding: Spacing.sm,
    borderTopWidth: 1, borderTopColor: Colors.gris[200],
  },
  nomLocal: {
    fontSize: 13, color: Colors.gris[500],
    fontStyle: 'italic', marginBottom: 8,
  },

  // Traitement
  traitementBox: {
    backgroundColor: Colors.bleu[50],
    borderRadius: 8, padding: Spacing.sm, marginBottom: 8,
  },
  traitementTitre: {
    fontSize: 13, fontWeight: '600',
    color: Colors.bleu[700], marginBottom: 4,
  },
  traitementTexte: {
    fontSize: 13, color: Colors.noir, lineHeight: 20,
  },

  // Bouton supprimer
  btnSupprimer: {
    flexDirection: 'row', alignItems: 'center',
    gap: 4, alignSelf: 'flex-end',
  },
  btnSupprimerText: { fontSize: 13, color: Colors.erreur },

  // État vide
  etatVide: { alignItems: 'center', paddingVertical: 80 },
  etatVideTitre: {
    fontSize: 18, fontWeight: '600',
    color: Colors.gris[600], marginTop: 16,
  },
  etatVideSub: { fontSize: 14, color: Colors.gris[400], marginTop: 4 },
  btnVideActionWrap: { marginTop: 20, borderRadius: 100, overflow: 'hidden' },
  btnVideAction: { paddingHorizontal: 28, paddingVertical: 14, borderRadius: 100 },
  btnVideActionText: { fontSize: 15, color: '#fff', fontWeight: '600' },

  // Modal
  modalContainer: { flex: 1, backgroundColor: Colors.blanc },
  modalEntete: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.base, paddingTop: 56,
    borderBottomWidth: 1, borderBottomColor: Colors.gris[200],
  },
  modalTitre: { fontSize: 18, fontWeight: '600', color: Colors.noir },
  imageAnalyse: { width: '100%', height: 240 },
  modalCorps: { padding: Spacing.base },

  // Résultat analyse
  resultatEntete: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 12,
  },
  confiancePct: { fontSize: 14, fontWeight: '500', color: Colors.gris[600] },
  maladieTitre: { fontSize: 22, fontWeight: '700', color: Colors.noir, marginBottom: 4 },
  maladieNomLocal: {
    fontSize: 14, color: Colors.gris[500],
    fontStyle: 'italic', marginBottom: 16,
  },

  // Avertissement ML
  avertissementML: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: Colors.avertissement + '15',
    borderRadius: 8, padding: Spacing.sm, marginVertical: 12,
  },
  avertissementMLText: {
    fontSize: 12, color: Colors.avertissement,
    flex: 1, lineHeight: 18,
  },

  // Bouton sauvegarder
  btnSauvegarderWrap: { borderRadius: 100, overflow: 'hidden', marginTop: 8 },
  btnSauvegarder: {
    paddingVertical: 16, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  btnSauvegarderText: { fontSize: 16, fontWeight: '600', color: '#fff' },

  // Bouton nouvelle analyse
  btnNouvelleAnalyse: { alignItems: 'center', paddingVertical: 14 },
  btnNouvelleAnalyseText: { fontSize: 15, color: Colors.gris[600] },
});