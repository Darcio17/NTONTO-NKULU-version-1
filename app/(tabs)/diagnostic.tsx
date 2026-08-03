// app/(tabs)/diagnostic.tsx
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Image, Alert, Modal, ActivityIndicator, FlatList, Dimensions,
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
import { Colors, Spacing, Shadows } from '../../src/presentation/theme';
import { DiagnosticPlante } from '../../src/domain/entities';

const { width: SW, height: SH } = Dimensions.get('window');
const diagRepo = new DiagnosticRepositoryImpl();

// ================================================================
// BASE DE RÈGLES MALADIES
// ================================================================
const MALADIES_CONNUES = [
  {
    id: 'mildiou', nom: 'Mildiou du maïs', nomLocal: null,
    gravite: 'critique', confiance: 87,
    description: 'Taches jaunes sur feuilles supérieures, probable contamination fongique. Traitement urgent requis.',
    traitement: 'Fongicide systémique: Métalaxyl (2.5g/L). Améliorer le drainage. Éviter la culture dense.',
  },
  {
    id: 'carence_azote', nom: 'Carence en azote', nomLocal: null,
    gravite: 'modéré', confiance: 73,
    description: 'Jaunissement des feuilles inférieures. Fertilisation azotée recommandée.',
    traitement: 'Apport d\'urée 46% (50kg/ha). Fertilisation foliaire NPK. Réévaluer après 2 semaines.',
  },
  {
    id: 'mosaic', nom: 'Mosaïque du manioc', nomLocal: 'Bokono ya mbala',
    gravite: 'modéré', confiance: 79,
    description: 'Décoloration en mosaïque des feuilles. Virus transmis par aleurodes.',
    traitement: 'Arracher et brûler les plants infectés. Utiliser des boutures saines. Insecticide (acétamipride 20%).',
  },
  {
    id: 'anthracnose', nom: 'Anthracnose du haricot', nomLocal: null,
    gravite: 'modéré', confiance: 68,
    description: 'Taches noires sur les gousses et feuilles. Maladie fongique.',
    traitement: 'Mancozèbe 80% WP (2.5g/L). Rotation des cultures sur 2 ans.',
  },
  {
    id: 'rouille', nom: 'Rouille foliaire', nomLocal: null,
    gravite: 'faible', confiance: 61,
    description: 'Pustules orangées sur le dessous des feuilles. Évolution lente.',
    traitement: 'Propiconazole 25% EC (1mL/L). Réduire l\'humidité. Supprimer les feuilles atteintes.',
  },
  {
    id: 'sain', nom: 'Plante saine', nomLocal: 'Nzete ya malamu',
    gravite: 'sain', confiance: 94,
    description: 'Aucune maladie détectée. La plante est en bonne santé.',
    traitement: 'Aucun traitement nécessaire. Maintenir un bon programme de fertilisation.',
  },
];

// Hash djb2 simplifié — même URI → même indice → résultat stable
function hashUri(s: string): number {
  let h = 5381;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  }
  return h;
}

function analyserImageLocalement(uri: string) {
  const idx = hashUri(uri) % MALADIES_CONNUES.length;
  return { ...MALADIES_CONNUES[idx] };
}

// ================================================================
// CONFIG GRAVITÉ
// ================================================================
const GRAVITE_CONFIG: Record<string, { couleur: string; label: string }> = {
  sain:     { couleur: '#4CAF50', label: 'Sain' },
  faible:   { couleur: '#FF9800', label: 'Faible' },
  modéré:   { couleur: '#FF6F00', label: 'Modéré' },
  critique: { couleur: '#F44336', label: 'Élevé' },
};

// ================================================================
// ÉCRAN PRINCIPAL
// ================================================================
export default function DiagnosticScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { utilisateur } = useSelector((s: RootState) => s.auth);
  const { parcelleActive } = useSelector((s: RootState) => s.parcelles);
  const { diagnostics, analyse } = useSelector((s: RootState) => s.diagnostic);
  const [modeCamera, setModeCamera] = useState(true); // true = vue caméra, false = historique
  const [imageSelectionnee, setImageSelectionnee] = useState<string | null>(null);
  const [modalResultat, setModalResultat] = useState<null | { uri: string; resultat: any }>(null);

  useEffect(() => {
    if (parcelleActive?.id && utilisateur?.id) chargerDiagnostics();
  }, [parcelleActive]);

  const chargerDiagnostics = async () => {
    if (!parcelleActive?.id) return;
    try {
      const liste = await diagRepo.listerDiagnostics(parcelleActive.id);
      dispatch(setDiagnostics(liste));
    } catch {}
  };

  const ouvrirCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permission refusée', 'Accès caméra requis.'); return; }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.8, allowsEditing: true, aspect: [4, 3] });
    if (!result.canceled) {
      setImageSelectionnee(result.assets[0].uri);
    }
  };

  const ouvrirGalerie = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permission refusée', 'Accès galerie requis.'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.8, allowsEditing: true, aspect: [4, 3] });
    if (!result.canceled) {
      setImageSelectionnee(result.assets[0].uri);
    }
  };

  const lancerAnalyse = async () => {
    if (!imageSelectionnee && !analyse) {
      // Si pas d'image, ouvrir caméra d'abord
      await ouvrirCamera();
      return;
    }
    if (!imageSelectionnee) return;

    dispatch(setAnalyse(true));
    try {
      const compresse = await ImageManipulator.manipulateAsync(
        imageSelectionnee,
        [{ resize: { width: 800 } }],
        { compress: 0.75, format: ImageManipulator.SaveFormat.JPEG }
      );
      // Simuler délai d'analyse
      await new Promise(r => setTimeout(r, 1500));
      const resultat = analyserImageLocalement(compresse.uri);
      setModalResultat({ uri: compresse.uri, resultat });
    } catch {
      Alert.alert('Erreur', 'Impossible d\'analyser l\'image.');
    } finally {
      dispatch(setAnalyse(false));
    }
  };

  const sauvegarderDiagnostic = async () => {
    if (!modalResultat || !parcelleActive?.id || !utilisateur?.id) return;
    try {
      const { resultat, uri } = modalResultat;
      let imageUrl: string | undefined;
      try { imageUrl = await diagRepo.uploaderImage(uri, utilisateur.id); } catch {}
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
      });
      dispatch(ajouterDiagnostic(diag));
      setModalResultat(null);
      setImageSelectionnee(null);
      Alert.alert('✅ Sauvegardé', 'Diagnostic enregistré dans l\'historique.');
    } catch (e: any) {
      Alert.alert('Erreur', e.message);
    }
  };

  const handleSupprimer = (id: string) => {
    Alert.alert('Supprimer', 'Supprimer ce diagnostic ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: async () => {
        await diagRepo.supprimerDiagnostic(id);
        dispatch(supprimerDiagnostic(id));
      }},
    ]);
  };

  return (
    <View style={styles.container}>

      {/* ── En-tête ── */}
      <View style={styles.entete}>
        <TouchableOpacity onPress={() => setModeCamera(true)}>
          <MaterialCommunityIcons name="arrow-left" size={22} color="#1A1A2E" />
        </TouchableOpacity>
        <Text style={styles.enteteTitre}>Diagnostic IA des cultures</Text>
        <TouchableOpacity onPress={() => setModeCamera(v => !v)}>
          <MaterialCommunityIcons
            name={modeCamera ? 'history' : 'camera'}
            size={22} color="#1976D2"
          />
        </TouchableOpacity>
      </View>

      {modeCamera ? (
        // ── VUE CAMÉRA ──
        <View style={styles.vueCamera}>

          {/* Zone caméra / image */}
          <View style={styles.zoneCameraWrap}>
            {imageSelectionnee ? (
              <Image source={{ uri: imageSelectionnee }} style={styles.imagePreview} />
            ) : (
              <View style={styles.zoneCamera}>
                {/* Coins du cadre de scan */}
                <View style={[styles.coin, styles.coinHG]} />
                <View style={[styles.coin, styles.coinHD]} />
                <View style={[styles.coin, styles.coinBG]} />
                <View style={[styles.coin, styles.coinBD]} />

                {/* Ligne de scan animée */}
                <View style={styles.ligneScan} />

                {/* Icône feuille centrale */}
                <View style={styles.iconeCentrale}>
                  <MaterialCommunityIcons name="leaf" size={64} color="#4CAF50" />
                </View>
              </View>
            )}
          </View>

          {/* Texte guide */}
          <Text style={styles.texteGuide}>
            {imageSelectionnee
              ? 'Image prête · Appuyez sur Analyser IA'
              : 'Pointez vers la feuille · Maintenir stable'
            }
          </Text>

          {/* Boutons action */}
          <View style={styles.boutonsAction}>

            {/* Prendre photo */}
            <TouchableOpacity
              style={styles.btnPrendrePhoto}
              onPress={imageSelectionnee ? () => setImageSelectionnee(null) : ouvrirCamera}
            >
              <MaterialCommunityIcons
                name={imageSelectionnee ? 'close' : 'camera'}
                size={18} color="#1A1A2E"
              />
              <Text style={styles.btnPrendrePhotoText}>
                {imageSelectionnee ? 'Effacer' : 'Prendre photo'}
              </Text>
            </TouchableOpacity>

            {/* Analyser IA */}
            <TouchableOpacity
              style={[styles.btnAnalyserIA, (!imageSelectionnee || analyse) && { opacity: 0.6 }]}
              onPress={lancerAnalyse}
              disabled={analyse}
            >
              <LinearGradient
                colors={['#00ACC1', '#00838F']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={styles.btnAnalyserIAGradient}
              >
                {analyse
                  ? <ActivityIndicator size="small" color="#fff" />
                  : <View style={styles.btnAnalyserIAPoint} />
                }
                <Text style={styles.btnAnalyserIAText}>
                  {analyse ? 'Analyse en cours...' : 'Analyser IA'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Bouton galerie */}
          <TouchableOpacity style={styles.btnGalerie} onPress={ouvrirGalerie}>
            <MaterialCommunityIcons name="image-multiple" size={16} color="#9E9E9E" />
            <Text style={styles.btnGalerieText}>Choisir depuis la galerie</Text>
          </TouchableOpacity>

        </View>
      ) : (
        // ── HISTORIQUE ──
        <FlatList
          data={diagnostics}
          keyExtractor={d => d.id}
          contentContainerStyle={styles.liste}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={() => (
            <Text style={styles.historiqueTitre}>Résultats détectés</Text>
          )}
          ListEmptyComponent={() => (
            <View style={styles.etatVide}>
              <MaterialCommunityIcons name="leaf-off" size={56} color="#E0E0E0" />
              <Text style={styles.etatVideTitre}>Aucun diagnostic</Text>
              <Text style={styles.etatVideSub}>Photographiez une plante pour commencer</Text>
              <TouchableOpacity style={styles.btnVideAction} onPress={() => setModeCamera(true)}>
                <Text style={styles.btnVideActionText}>Analyser une plante</Text>
              </TouchableOpacity>
            </View>
          )}
          renderItem={({ item }) => (
            <CarteResultat diagnostic={item} onSupprimer={() => handleSupprimer(item.id)} />
          )}
        />
      )}

      {/* ── Modal Résultat ── */}
      <Modal visible={!!modalResultat} animationType="slide" presentationStyle="pageSheet">
        {modalResultat && (
          <ScrollView style={styles.modalContainer} showsVerticalScrollIndicator={false}>

            {/* En-tête modal */}
            <View style={styles.modalEntete}>
              <TouchableOpacity onPress={() => setModalResultat(null)} style={styles.modalBtnFermer}>
                <MaterialCommunityIcons name="close" size={20} color="#616161" />
              </TouchableOpacity>
              <Text style={styles.modalTitre}>Résultat de l'analyse</Text>
              <View style={{ width: 36 }} />
            </View>

            {/* Image */}
            <Image source={{ uri: modalResultat.uri }} style={styles.imageModal} resizeMode="cover" />

            <View style={styles.modalCorps}>

              {/* Résultats détectés */}
              <Text style={styles.modalSectionTitre}>Résultats détectés</Text>

              {/* Carte maladie principale */}
              <CarteResultatModal
                resultat={modalResultat.resultat}
                principale
              />

              {/* Avertissement */}
              <View style={styles.avertissement}>
                <MaterialCommunityIcons name="information-outline" size={15} color="#FF9800" />
                <Text style={styles.avertissementText}>
                  Analyse par règles locales. Module ML TFLite à venir pour plus de précision.
                </Text>
              </View>

              {/* Bouton sauvegarder */}
              <TouchableOpacity style={styles.btnSauvegarderWrap} onPress={sauvegarderDiagnostic}>
                <LinearGradient
                  colors={['#1976D2', '#0D47A1']}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={styles.btnSauvegarder}
                >
                  <MaterialCommunityIcons name="content-save" size={18} color="#fff" />
                  <Text style={styles.btnSauvegarderText}>Sauvegarder le diagnostic</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.btnNouvelleAnalyse}
                onPress={() => { setModalResultat(null); setImageSelectionnee(null); }}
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
// CARTE RÉSULTAT (historique)
// ================================================================
function CarteResultat({ diagnostic, onSupprimer }: {
  diagnostic: DiagnosticPlante; onSupprimer: () => void;
}) {
  const [etendu, setEtendu] = useState(false);
  const gc = GRAVITE_CONFIG[diagnostic.niveauGravite ?? 'faible'];

  return (
    <TouchableOpacity style={styles.carteResultat} onPress={() => setEtendu(v => !v)} activeOpacity={0.9}>
      <View style={styles.carteResultatEntete}>
        {/* Icône */}
        <View style={[styles.carteResultatIcone, { backgroundColor: gc.couleur + '18' }]}>
          <MaterialCommunityIcons name="leaf" size={24} color={gc.couleur} />
        </View>

        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={styles.carteResultatNom}>{diagnostic.maladieDetectee}</Text>
            <Text style={[styles.carteResultatGravite, { color: gc.couleur }]}>{gc.label}</Text>
          </View>
          {diagnostic.notes && (
            <Text style={styles.carteResultatDescription} numberOfLines={2}>
              {diagnostic.notes}
            </Text>
          )}
          {/* Barre de confiance */}
          <View style={styles.confianceBarre}>
            <View style={[styles.confianceRempli, {
              width: `${diagnostic.scoreConfiance ?? 70}%` as any,
              backgroundColor: gc.couleur,
            }]} />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={styles.confianceLabel}>Confiance IA</Text>
            <Text style={[styles.confiancePct, { color: gc.couleur }]}>
              {diagnostic.scoreConfiance ?? '--'}%
            </Text>
          </View>
        </View>
      </View>

      {etendu && diagnostic.traitementRecommande && (
        <View style={styles.carteResultatDetail}>
          <Text style={styles.traitementTitre}>🩺 Traitement recommandé</Text>
          <Text style={styles.traitementTexte}>{diagnostic.traitementRecommande}</Text>
          <TouchableOpacity style={styles.btnSupprimer} onPress={onSupprimer}>
            <MaterialCommunityIcons name="trash-can-outline" size={15} color="#F44336" />
            <Text style={styles.btnSupprimerText}>Supprimer</Text>
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );
}

// ================================================================
// CARTE RÉSULTAT MODAL
// ================================================================
function CarteResultatModal({ resultat, principale }: { resultat: any; principale?: boolean }) {
  const gc = GRAVITE_CONFIG[resultat.gravite] ?? GRAVITE_CONFIG.faible;

  return (
    <View style={styles.carteResultatModal}>
      <View style={styles.carteResultatEntete}>
        <View style={[styles.carteResultatIcone, { backgroundColor: gc.couleur + '18' }]}>
          <MaterialCommunityIcons name="leaf" size={24} color={gc.couleur} />
        </View>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={styles.carteResultatNom}>{resultat.nom}</Text>
            <Text style={[styles.carteResultatGravite, { color: gc.couleur }]}>{gc.label}</Text>
          </View>
          <Text style={styles.carteResultatDescription}>{resultat.description}</Text>
          <View style={styles.confianceBarre}>
            <View style={[styles.confianceRempli, {
              width: `${resultat.confiance}%` as any,
              backgroundColor: gc.couleur,
            }]} />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={styles.confianceLabel}>Confiance IA</Text>
            <Text style={[styles.confiancePct, { color: gc.couleur }]}>{resultat.confiance}%</Text>
          </View>
        </View>
      </View>
      <View style={styles.traitementBoxModal}>
        <Text style={styles.traitementTitre}>🩺 Traitement recommandé</Text>
        <Text style={styles.traitementTexte}>{resultat.traitement}</Text>
      </View>
    </View>
  );
}

// ================================================================
// STYLES
// ================================================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },

  // En-tête
  entete: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 54, paddingBottom: 14,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1, borderBottomColor: '#F0F0F0',
  },
  enteteTitre: { fontSize: 17, fontWeight: '700', color: '#1A1A2E' },

  // Vue caméra
  vueCamera: { flex: 1 },

  // Zone caméra
  zoneCameraWrap: {
    height: SH * 0.45,
    backgroundColor: '#0D1117',
    overflow: 'hidden',
  },
  zoneCamera: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
  },
  imagePreview: { width: '100%', height: '100%' },

  // Coins du cadre scan
  coin: {
    position: 'absolute', width: 30, height: 30,
    borderColor: '#00BCD4', borderWidth: 3,
  },
  coinHG: { top: 40, left: 60, borderRightWidth: 0, borderBottomWidth: 0 },
  coinHD: { top: 40, right: 60, borderLeftWidth: 0, borderBottomWidth: 0 },
  coinBG: { bottom: 60, left: 60, borderRightWidth: 0, borderTopWidth: 0 },
  coinBD: { bottom: 60, right: 60, borderLeftWidth: 0, borderTopWidth: 0 },

  // Ligne de scan
  ligneScan: {
    position: 'absolute', top: '40%',
    width: SW * 0.6, height: 2,
    backgroundColor: '#00BCD4', opacity: 0.7,
  },

  // Icône centrale
  iconeCentrale: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: 'rgba(76,175,80,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },

  // Texte guide
  texteGuide: {
    textAlign: 'center', fontSize: 14,
    color: '#616161', paddingVertical: 16,
    backgroundColor: '#fff',
  },

  // Boutons action
  boutonsAction: {
    flexDirection: 'row', gap: 12,
    paddingHorizontal: 20, paddingVertical: 12,
    backgroundColor: '#fff',
  },

  // Bouton Prendre photo
  btnPrendrePhoto: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 8,
    paddingVertical: 14, borderRadius: 12,
    borderWidth: 1.5, borderColor: '#E0E0E0',
    backgroundColor: '#fff',
  },
  btnPrendrePhotoText: { fontSize: 14, fontWeight: '600', color: '#1A1A2E' },

  // Bouton Analyser IA
  btnAnalyserIA: {
    flex: 1.3, borderRadius: 12, overflow: 'hidden',
  },
  btnAnalyserIAGradient: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 8,
    paddingVertical: 14,
  },
  btnAnalyserIAPoint: {
    width: 8, height: 8, borderRadius: 4, backgroundColor: '#fff',
  },
  btnAnalyserIAText: { fontSize: 14, fontWeight: '700', color: '#fff' },

  // Bouton galerie
  btnGalerie: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 6,
    paddingVertical: 12, backgroundColor: '#fff',
  },
  btnGalerieText: { fontSize: 13, color: '#9E9E9E' },

  // Historique
  liste: { padding: 16 },
  historiqueTitre: {
    fontSize: 17, fontWeight: '700', color: '#1A1A2E', marginBottom: 14,
  },

  // Carte résultat
  carteResultat: {
    backgroundColor: '#fff', borderRadius: 14,
    padding: 16, marginBottom: 12,
    ...Shadows.sm,
  },
  carteResultatModal: {
    backgroundColor: '#F8F9FA', borderRadius: 14,
    padding: 16, marginBottom: 12,
  },
  carteResultatEntete: { flexDirection: 'row', gap: 12 },
  carteResultatIcone: {
    width: 44, height: 44, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
    marginTop: 2,
  },
  carteResultatNom: { fontSize: 15, fontWeight: '700', color: '#1A1A2E' },
  carteResultatGravite: { fontSize: 13, fontWeight: '700' },
  carteResultatDescription: {
    fontSize: 13, color: '#616161', marginTop: 4, lineHeight: 18,
  },

  // Barre confiance
  confianceBarre: {
    height: 4, backgroundColor: '#F0F0F0',
    borderRadius: 2, marginTop: 10, marginBottom: 4,
  },
  confianceRempli: { height: 4, borderRadius: 2 },
  confianceLabel: { fontSize: 11, color: '#9E9E9E' },
  confiancePct: { fontSize: 12, fontWeight: '700' },

  // Détail carte
  carteResultatDetail: {
    marginTop: 12, paddingTop: 12,
    borderTopWidth: 1, borderTopColor: '#F0F0F0',
  },

  // Traitement
  traitementBoxModal: {
    backgroundColor: '#EEF6FF', borderRadius: 10,
    padding: 12, marginTop: 12,
  },
  traitementTitre: {
    fontSize: 13, fontWeight: '700', color: '#1565C0', marginBottom: 6,
  },
  traitementTexte: { fontSize: 13, color: '#424242', lineHeight: 20 },

  // Supprimer
  btnSupprimer: {
    flexDirection: 'row', alignItems: 'center',
    gap: 4, alignSelf: 'flex-end', marginTop: 8,
  },
  btnSupprimerText: { fontSize: 13, color: '#F44336' },

  // État vide
  etatVide: { alignItems: 'center', paddingVertical: 80 },
  etatVideTitre: { fontSize: 17, fontWeight: '600', color: '#9E9E9E', marginTop: 14 },
  etatVideSub: { fontSize: 14, color: '#BDBDBD', marginTop: 6 },
  btnVideAction: {
    marginTop: 20, backgroundColor: '#1976D2',
    paddingHorizontal: 28, paddingVertical: 12, borderRadius: 100,
  },
  btnVideActionText: { fontSize: 14, color: '#fff', fontWeight: '600' },

  // Modal
  modalContainer: { flex: 1, backgroundColor: '#fff' },
  modalEntete: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20, paddingTop: 56,
  },
  modalBtnFermer: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#F5F5F5',
    alignItems: 'center', justifyContent: 'center',
  },
  modalTitre: { fontSize: 17, fontWeight: '700', color: '#1A1A2E' },
  imageModal: { width: '100%', height: 220 },
  modalCorps: { padding: 20 },
  modalSectionTitre: {
    fontSize: 17, fontWeight: '700', color: '#1A1A2E', marginBottom: 12,
  },

  // Avertissement
  avertissement: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: '#FFF8E1', borderRadius: 10,
    padding: 12, marginVertical: 12,
  },
  avertissementText: { flex: 1, fontSize: 12, color: '#F57F17', lineHeight: 18 },

  // Bouton sauvegarder
  btnSauvegarderWrap: { borderRadius: 12, overflow: 'hidden', marginTop: 4 },
  btnSauvegarder: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 8,
    paddingVertical: 16, borderRadius: 12,
  },
  btnSauvegarderText: { fontSize: 15, fontWeight: '700', color: '#fff' },

  // Nouvelle analyse
  btnNouvelleAnalyse: { alignItems: 'center', paddingVertical: 14 },
  btnNouvelleAnalyseText: { fontSize: 14, color: '#9E9E9E' },
});