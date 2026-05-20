// app/(auth)/inscription.tsx
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { inscription, viderErreur } from '../../src/presentation/store/slices/authSlice';
import { AppDispatch, RootState } from '../../src/presentation/store';

const CULTURES = [
  { label: 'Maïs', emoji: '🌽' },
  { label: 'Arachide', emoji: '🥜' },
  { label: 'Manioc', emoji: '🍠' },
  { label: 'Tomate', emoji: '🍅' },
  { label: 'Haricot', emoji: '🫘' },
  { label: 'Banane', emoji: '🍌' },
];

const DEPARTEMENTS = [
  'Brazzaville', 'Pointe-Noire', 'Bouenza', 'Cuvette',
  'Kouilou', 'Lékoumou', 'Likouala', 'Niari',
  'Plateaux', 'Pool', 'Sangha',
];

export default function InscriptionScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { chargement, erreur } = useSelector((s: RootState) => s.auth);

  // Étape actuelle
  const [etape, setEtape] = useState(1);

  // Étape 1 — Infos personnelles
  const [prenom, setPrenom] = useState('');
  const [nom, setNom] = useState('');
  const [telephone, setTelephone] = useState('');
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [afficherMDP, setAfficherMDP] = useState(false);

  // Étape 2 — Exploitation
  const [departement, setDepartement] = useState('');
  const [surface, setSurface] = useState('');
  const [nbParcelles, setNbParcelles] = useState('');
  const [culturesSelectionnees, setCulturesSelectionnees] = useState<string[]>([]);
  const [conditionsAcceptees, setConditionsAcceptees] = useState(false);

  const toggleCulture = (label: string) => {
    setCulturesSelectionnees(prev =>
      prev.includes(label) ? prev.filter(c => c !== label) : [...prev, label]
    );
  };

  // Validation étape 1
  const validerEtape1 = () => {
    if (!prenom.trim() || !nom.trim()) {
      Alert.alert('Champs requis', 'Veuillez entrer votre prénom et nom.');
      return;
    }
    if (!email.trim()) {
      Alert.alert('Champs requis', 'Veuillez entrer votre email.');
      return;
    }
    if (!motDePasse || motDePasse.length < 6) {
      Alert.alert('Mot de passe', 'Minimum 6 caractères requis.');
      return;
    }
    setEtape(2);
  };

  // Soumission finale
  const handleInscription = async () => {
    if (!conditionsAcceptees) {
      Alert.alert('Conditions', "Veuillez accepter les conditions d'utilisation.");
      return;
    }

    console.log('🟡 [INSCRIPTION] Soumission finale');
    dispatch(viderErreur());

    const result = await dispatch(inscription({
      email: email.trim(),
      motDePasse,
      nomComplet: `${prenom.trim()} ${nom.trim()}`,
      telephone: telephone.trim(),
    }));

    console.log('📬 [INSCRIPTION] type:', result.type, '| payload:', result.payload);

    if (inscription.fulfilled.match(result)) {
      console.log('✅ [INSCRIPTION] Succès — redirection connexion');
      Alert.alert(
        'Compte créé !',
        'Votre compte a été créé avec succès. Connectez-vous.',
        [{ text: 'OK', onPress: () => router.replace('/(auth)/connexion') }]
      );
    } else {
      console.error('❌ [INSCRIPTION] Échec:', result.payload);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <LinearGradient
        colors={['#0D1B4B', '#0A3D7C', '#1565C0']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── En-tête ── */}
          <View style={styles.entete}>
            <TouchableOpacity
              onPress={() => etape === 1 ? router.back() : setEtape(1)}
              style={styles.btnRetour}
            >
              <MaterialCommunityIcons name="arrow-left" size={20} color="#fff" />
            </TouchableOpacity>
            <View style={styles.logoBox}>
              <MaterialCommunityIcons
                name={etape === 1 ? 'leaf' : 'tractor'}
                size={24}
                color={etape === 1 ? '#4CAF50' : '#FF9800'}
              />
            </View>
          </View>

          {/* ── Titre ── */}
          <Text style={styles.titre}>
            {etape === 1 ? 'Créer un compte' : 'Votre exploitation'}
          </Text>
          <Text style={styles.sousTitre}>
            {etape === 1 ? 'Vos informations personnelles' : 'Quelques infos sur votre ferme'}
          </Text>

          {/* ── Indicateurs d'étapes ── */}
          <View style={styles.etapesIndicateur}>
            <View style={[styles.etapePastille, { backgroundColor: '#4CAF50' }]} />
            <View style={[styles.etapeLigne, { backgroundColor: etape === 2 ? '#4CAF50' : 'rgba(255,255,255,0.3)' }]} />
            <View style={[styles.etapePastille, { backgroundColor: etape === 2 ? '#4CAF50' : 'rgba(255,255,255,0.3)' }]} />
          </View>

          {/* ── Bannière erreur ── */}
          {erreur && (
            <View style={styles.erreurBanner}>
              <MaterialCommunityIcons name="alert-circle" size={16} color="#FF5252" />
              <Text style={styles.erreurText}>{erreur}</Text>
            </View>
          )}

          {/* ══════════════════════════════
              ÉTAPE 1 — Infos personnelles
          ══════════════════════════════ */}
          {etape === 1 && (
            <View style={styles.formulaire}>

              {/* Prénom + Nom sur la même ligne */}
              <View style={styles.rangee}>
                <View style={[styles.champZone, { flex: 1 }]}>
                  <Text style={styles.champLabel}>PRÉNOM</Text>
                  <View style={styles.champWrap}>
                    <TextInput
                      style={styles.champInput}
                      value={prenom}
                      onChangeText={setPrenom}
                      placeholder="Amara"
                      placeholderTextColor="rgba(255,255,255,0.35)"
                      autoCapitalize="words"
                    />
                  </View>
                </View>
                <View style={{ width: 12 }} />
                <View style={[styles.champZone, { flex: 1 }]}>
                  <Text style={styles.champLabel}>NOM</Text>
                  <View style={styles.champWrap}>
                    <TextInput
                      style={styles.champInput}
                      value={nom}
                      onChangeText={setNom}
                      placeholder="Diallo"
                      placeholderTextColor="rgba(255,255,255,0.35)"
                      autoCapitalize="words"
                    />
                  </View>
                </View>
              </View>

              {/* Téléphone */}
              <View style={styles.champZone}>
                <Text style={styles.champLabel}>TÉLÉPHONE</Text>
                <View style={styles.champWrap}>
                  <TextInput
                    style={styles.champInput}
                    value={telephone}
                    onChangeText={setTelephone}
                    placeholder="+242 06 000 0000"
                    placeholderTextColor="rgba(255,255,255,0.35)"
                    keyboardType="phone-pad"
                  />
                </View>
              </View>

              {/* Email */}
              <View style={styles.champZone}>
                <Text style={styles.champLabel}>EMAIL</Text>
                <View style={styles.champWrap}>
                  <TextInput
                    style={styles.champInput}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="amara@exemple.com"
                    placeholderTextColor="rgba(255,255,255,0.35)"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
              </View>

              {/* Mot de passe */}
              <View style={styles.champZone}>
                <Text style={styles.champLabel}>MOT DE PASSE</Text>
                <View style={styles.champWrap}>
                  <TextInput
                    style={[styles.champInput, { flex: 1 }]}
                    value={motDePasse}
                    onChangeText={setMotDePasse}
                    placeholder="Min. 6 caractères"
                    placeholderTextColor="rgba(255,255,255,0.35)"
                    secureTextEntry={!afficherMDP}
                  />
                  <TouchableOpacity onPress={() => setAfficherMDP(v => !v)} style={{ padding: 4 }}>
                    <MaterialCommunityIcons
                      name={afficherMDP ? 'eye-off' : 'eye'}
                      size={18} color="rgba(255,255,255,0.5)"
                    />
                  </TouchableOpacity>
                </View>
                {/* Barre de force du mot de passe */}
                <View style={styles.forceBarreWrap}>
                  {[1, 2, 3, 4].map(i => (
                    <View
                      key={i}
                      style={[
                        styles.forceBarre,
                        {
                          backgroundColor: motDePasse.length >= i * 2
                            ? i <= 1 ? '#FF5252'
                              : i <= 2 ? '#FF9800'
                              : i <= 3 ? '#FFC107'
                              : '#4CAF50'
                            : 'rgba(255,255,255,0.15)'
                        }
                      ]}
                    />
                  ))}
                </View>
              </View>

              {/* Séparateur ou */}
              <View style={styles.separateur}>
                <View style={styles.separateurLigne} />
                <Text style={styles.separateurText}>ou</Text>
                <View style={styles.separateurLigne} />
              </View>

              {/* Bouton Google */}
              <TouchableOpacity
                style={styles.btnGoogle}
                onPress={() => Alert.alert('Non disponible', 'Utilisez email/mot de passe dans Expo Go.')}
              >
                <Text style={styles.googleG}>G</Text>
                <Text style={styles.btnGoogleText}>Continuer avec Google</Text>
              </TouchableOpacity>

              {/* Bouton Suivant */}
              <TouchableOpacity style={styles.btnPrincipal} onPress={validerEtape1}>
                <LinearGradient
                  colors={['#1976D2', '#0D47A1']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.btnGradient}
                >
                  <Text style={styles.btnPrincipalText}>Suivant</Text>
                  <MaterialCommunityIcons name="arrow-right" size={18} color="#fff" />
                </LinearGradient>
              </TouchableOpacity>

              {/* Lien connexion */}
              <TouchableOpacity style={styles.lienConnexion} onPress={() => router.back()}>
                <Text style={styles.lienText}>
                  Déjà un compte ?{' '}
                  <Text style={styles.lienAccent}>Se connecter</Text>
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ══════════════════════════════
              ÉTAPE 2 — Exploitation
          ══════════════════════════════ */}
          {etape === 2 && (
            <View style={styles.formulaire}>

              {/* Département */}
              <View style={styles.champZone}>
                <Text style={styles.champLabel}>DÉPARTEMENT</Text>
                <View style={styles.champWrap}>
                  <TextInput
                    style={styles.champInput}
                    value={departement}
                    onChangeText={setDepartement}
                    placeholder="Brazzaville"
                    placeholderTextColor="rgba(255,255,255,0.35)"
                    autoCapitalize="words"
                  />
                </View>
              </View>

              {/* Surface + Parcelles sur la même ligne */}
              <View style={styles.rangee}>
                <View style={[styles.champZone, { flex: 1 }]}>
                  <Text style={styles.champLabel}>SURFACE (ha)</Text>
                  <View style={styles.champWrap}>
                    <TextInput
                      style={styles.champInput}
                      value={surface}
                      onChangeText={setSurface}
                      placeholder="Ex : 2.5"
                      placeholderTextColor="rgba(255,255,255,0.35)"
                      keyboardType="decimal-pad"
                    />
                  </View>
                </View>
                <View style={{ width: 12 }} />
                <View style={[styles.champZone, { flex: 1 }]}>
                  <Text style={styles.champLabel}>PARCELLES</Text>
                  <View style={styles.champWrap}>
                    <TextInput
                      style={styles.champInput}
                      value={nbParcelles}
                      onChangeText={setNbParcelles}
                      placeholder="Ex : 4"
                      placeholderTextColor="rgba(255,255,255,0.35)"
                      keyboardType="number-pad"
                    />
                  </View>
                </View>
              </View>

              {/* Cultures principales */}
              <View style={styles.champZone}>
                <Text style={styles.champLabel}>CULTURES PRINCIPALES</Text>
                <View style={styles.culturesGrille}>
                  {CULTURES.map(c => (
                    <TouchableOpacity
                      key={c.label}
                      style={[
                        styles.cultureChip,
                        culturesSelectionnees.includes(c.label) && styles.cultureChipActif,
                      ]}
                      onPress={() => toggleCulture(c.label)}
                    >
                      <Text style={styles.cultureEmoji}>{c.emoji}</Text>
                      <Text style={[
                        styles.cultureLabel,
                        culturesSelectionnees.includes(c.label) && { color: '#fff', fontWeight: '700' },
                      ]}>
                        {c.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Conditions d'utilisation */}
              <TouchableOpacity
                style={styles.conditionsRow}
                onPress={() => setConditionsAcceptees(v => !v)}
              >
                <View style={[
                  styles.checkbox,
                  conditionsAcceptees && { backgroundColor: '#4CAF50', borderColor: '#4CAF50' }
                ]}>
                  {conditionsAcceptees && (
                    <MaterialCommunityIcons name="check" size={14} color="#fff" />
                  )}
                </View>
                <Text style={styles.conditionsTexte}>
                  J'accepte les{' '}
                  <Text style={styles.conditionsLien}>Conditions d'utilisation</Text>
                  {' '}et la{' '}
                  <Text style={styles.conditionsLien}>Politique de confidentialité</Text>
                  {' '}d'AgroSmart
                </Text>
              </TouchableOpacity>

              {/* Bouton Créer mon compte */}
              <TouchableOpacity
                style={[styles.btnPrincipal, chargement && { opacity: 0.7 }]}
                onPress={handleInscription}
                disabled={chargement}
              >
                <LinearGradient
                  colors={['#1976D2', '#0D47A1']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.btnGradient}
                >
                  {chargement
                    ? <ActivityIndicator color="#fff" />
                    : (
                      <>
                        <Text style={styles.btnPrincipalText}>🚀 Créer mon compte</Text>
                      </>
                    )
                  }
                </LinearGradient>
              </TouchableOpacity>

              {/* Retour étape 1 */}
              <TouchableOpacity style={styles.lienConnexion} onPress={() => setEtape(1)}>
                <Text style={styles.lienText}>← Retour</Text>
              </TouchableOpacity>

              {/* Lien connexion */}
              <TouchableOpacity style={[styles.lienConnexion, { marginTop: 8 }]} onPress={() => router.back()}>
                <Text style={styles.lienText}>
                  Déjà un compte ?{' '}
                  <Text style={styles.lienAccent}>Se connecter</Text>
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={{ height: 40 }} />
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 56,
    paddingBottom: 40,
  },

  // En-tête
  entete: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  btnRetour: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  logoBox: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },

  // Titres
  titre: {
    fontSize: 28, fontWeight: '700', color: '#fff', marginBottom: 6,
  },
  sousTitre: {
    fontSize: 14, color: 'rgba(255,255,255,0.6)', marginBottom: 20,
  },

  // Indicateurs étapes
  etapesIndicateur: {
    flexDirection: 'row', alignItems: 'center', marginBottom: 24,
  },
  etapePastille: {
    width: 10, height: 10, borderRadius: 5,
  },
  etapeLigne: {
    flex: 1, height: 2, marginHorizontal: 6, borderRadius: 2,
  },

  // Erreur
  erreurBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: 'rgba(255,82,82,0.15)',
    borderRadius: 10, padding: 10, marginBottom: 16,
    borderWidth: 1, borderColor: 'rgba(255,82,82,0.3)',
  },
  erreurText: { fontSize: 13, color: '#FF5252', flex: 1 },

  // Formulaire
  formulaire: {},

  // Rangée 2 colonnes
  rangee: { flexDirection: 'row', marginBottom: 0 },

  // Champs
  champZone: { marginBottom: 18 },
  champLabel: {
    fontSize: 11, fontWeight: '700',
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 1, marginBottom: 8,
  },
  champWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 10,
    paddingHorizontal: 14,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
  },
  champInput: {
    flex: 1, fontSize: 15, color: '#fff',
    paddingVertical: 14,
  },

  // Barre de force mot de passe
  forceBarreWrap: {
    flexDirection: 'row', gap: 4, marginTop: 8,
  },
  forceBarre: {
    flex: 1, height: 3, borderRadius: 2,
  },

  // Séparateur
  separateur: {
    flexDirection: 'row', alignItems: 'center',
    gap: 10, marginBottom: 16,
  },
  separateurLigne: { flex: 1, height: 0.5, backgroundColor: 'rgba(255,255,255,0.2)' },
  separateurText: { fontSize: 12, color: 'rgba(255,255,255,0.45)' },

  // Bouton Google
  btnGoogle: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 10, paddingVertical: 13, marginBottom: 20,
  },
  googleG: { fontSize: 18, fontWeight: '700', color: '#4285F4' },
  btnGoogleText: { fontSize: 15, color: '#fff', fontWeight: '500' },

  // Cultures
  culturesGrille: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 10,
  },
  cultureChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  cultureChipActif: {
    backgroundColor: 'rgba(25,118,210,0.6)',
    borderColor: '#1976D2',
  },
  cultureEmoji: { fontSize: 16 },
  cultureLabel: { fontSize: 14, color: 'rgba(255,255,255,0.8)' },

  // Conditions
  conditionsRow: {
    flexDirection: 'row', alignItems: 'flex-start',
    gap: 10, marginBottom: 24, marginTop: 8,
  },
  checkbox: {
    width: 22, height: 22, borderRadius: 6,
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)',
    alignItems: 'center', justifyContent: 'center',
    marginTop: 2,
  },
  conditionsTexte: {
    flex: 1, fontSize: 13,
    color: 'rgba(255,255,255,0.6)', lineHeight: 20,
  },
  conditionsLien: { color: '#42A5F5', fontWeight: '600' },

  // Bouton principal
  btnPrincipal: {
    borderRadius: 10, marginBottom: 16, overflow: 'hidden',
  },
  btnGradient: {
    paddingVertical: 16, alignItems: 'center',
    borderRadius: 10, flexDirection: 'row',
    justifyContent: 'center', gap: 8,
  },
  btnPrincipalText: {
    fontSize: 16, fontWeight: '700', color: '#fff', letterSpacing: 0.3,
  },

  // Liens
  lienConnexion: { alignItems: 'center', marginBottom: 4 },
  lienText: { fontSize: 14, color: 'rgba(255,255,255,0.55)' },
  lienAccent: { color: '#69F0AE', fontWeight: '600' },
});