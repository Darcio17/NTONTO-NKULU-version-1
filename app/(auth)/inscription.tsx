// app/(auth)/inscription.tsx
// Page d'inscription — même style glassmorphism que la connexion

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
import { supabase } from '../../src/lib/supabase';

export default function InscriptionScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();

  // États Redux
  const { chargement, erreur } = useSelector((s: RootState) => s.auth);

  // États locaux du formulaire
  const [nomComplet, setNomComplet] = useState('');
  const [email, setEmail] = useState('');
  const [telephone, setTelephone] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [confirmer, setConfirmer] = useState('');
  const [afficherMDP, setAfficherMDP] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // ── Inscription email/mot de passe ──
  const handleInscription = async () => {
    // Validation des champs obligatoires
    if (!nomComplet.trim() || !email.trim() || !motDePasse) {
      Alert.alert('Champs requis', 'Veuillez remplir tous les champs obligatoires.');
      return;
    }
    // Vérification correspondance mots de passe
    if (motDePasse !== confirmer) {
      Alert.alert('Erreur', 'Les mots de passe ne correspondent pas.');
      return;
    }
    // Vérification longueur minimum
    if (motDePasse.length < 6) {
      Alert.alert('Trop court', 'Minimum 6 caractères requis.');
      return;
    }
    dispatch(viderErreur()); // Effacer erreur précédente
    const result = await dispatch(inscription({
      email: email.trim(),
      motDePasse,
      nomComplet: nomComplet.trim(),
    }));
    // Si inscription réussie → aller au dashboard
    if (inscription.fulfilled.match(result)) router.replace('./(tabs)');
  };

  // ── Inscription Google OAuth ──
  const handleGoogle = async () => {
    setGoogleLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: 'ntoto-nkulu://auth/callback' },
      });
      if (error) Alert.alert('Erreur Google', error.message);
    } catch (e: any) {
      Alert.alert('Erreur', e.message);
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

      {/* Fond dégradé identique à la page connexion */}
      <LinearGradient
        colors={['#0A2342', '#1B5E20', '#0D47A1']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── En-tête avec bouton retour et logo ── */}
          <View style={styles.entete}>
            {/* Bouton retour vers connexion */}
            <TouchableOpacity onPress={() => router.back()} style={styles.btnRetour}>
              <MaterialCommunityIcons name="arrow-left" size={22} color="#fff" />
            </TouchableOpacity>
            {/* Logo feuille à droite */}
            <View style={styles.logoBox}>
              <MaterialCommunityIcons name="leaf" size={28} color="#4CAF50" />
            </View>
          </View>

          {/* ── Titre de la page ── */}
          <View style={styles.titreZone}>
            <Text style={styles.titre}>Créer un compte</Text>
            <Text style={styles.sousTitre}>Rejoignez la communauté agricole du Congo</Text>
          </View>

          {/* ── Carte glassmorphism ── */}
          <View style={styles.glassCard}>

            {/* Bannière erreur Redux */}
            {erreur && (
              <View style={styles.erreurBanner}>
                <MaterialCommunityIcons name="alert-circle" size={16} color="#FF5252" />
                <Text style={styles.erreurText}>{erreur}</Text>
              </View>
            )}

            {/* ── Bouton Google — fond blanc officiel ── */}
            <TouchableOpacity
              style={styles.btnGoogle}
              onPress={handleGoogle}
              disabled={googleLoading}
            >
              {googleLoading
                ? <ActivityIndicator color="#4285F4" /> // Spinner bleu Google
                : (
                  <>
                    <Text style={styles.googleG}>G</Text>
                    <Text style={styles.btnGoogleText}>S'inscrire avec Google</Text>
                  </>
                )}
            </TouchableOpacity>

            {/* Séparateur */}
            <View style={styles.separateur}>
              <View style={styles.separateurLigne} />
              <Text style={styles.separateurText}>ou avec email</Text>
              <View style={styles.separateurLigne} />
            </View>

            {/* ── Champ Nom complet ── */}
            <View style={styles.champZone}>
              <Text style={styles.champLabel}>NOM COMPLET *</Text>
              <View style={styles.champWrap}>
                <MaterialCommunityIcons
                  name="account-outline" size={18}
                  color="rgba(255,255,255,0.4)"
                  style={{ marginRight: 8 }}
                />
                <TextInput
                  style={styles.champInput}
                  value={nomComplet}
                  onChangeText={setNomComplet}
                  placeholder="Jean-Baptiste Mouyabi"
                  placeholderTextColor="rgba(255,255,255,0.35)"
                  autoCapitalize="words"
                />
              </View>
            </View>

            {/* ── Champ Email ── */}
            <View style={styles.champZone}>
              <Text style={styles.champLabel}>ADRESSE EMAIL *</Text>
              <View style={styles.champWrap}>
                <MaterialCommunityIcons
                  name="email-outline" size={18}
                  color="rgba(255,255,255,0.4)"
                  style={{ marginRight: 8 }}
                />
                <TextInput
                  style={styles.champInput}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="jean@email.com"
                  placeholderTextColor="rgba(255,255,255,0.35)"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            </View>

            {/* ── Champ Téléphone (optionnel) ── */}
            <View style={styles.champZone}>
              <Text style={styles.champLabel}>TÉLÉPHONE</Text>
              <View style={styles.champWrap}>
                <MaterialCommunityIcons
                  name="phone-outline" size={18}
                  color="rgba(255,255,255,0.4)"
                  style={{ marginRight: 8 }}
                />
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

            {/* ── Champ Mot de passe ── */}
            <View style={styles.champZone}>
              <Text style={styles.champLabel}>MOT DE PASSE *</Text>
              <View style={styles.champWrap}>
                <MaterialCommunityIcons
                  name="lock-outline" size={18}
                  color="rgba(255,255,255,0.4)"
                  style={{ marginRight: 8 }}
                />
                <TextInput
                  style={[styles.champInput, { flex: 1 }]}
                  value={motDePasse}
                  onChangeText={setMotDePasse}
                  placeholder="Min. 6 caractères"
                  placeholderTextColor="rgba(255,255,255,0.35)"
                  secureTextEntry={!afficherMDP}
                />
                {/* Bouton œil */}
                <TouchableOpacity onPress={() => setAfficherMDP(v => !v)} style={{ padding: 4 }}>
                  <MaterialCommunityIcons
                    name={afficherMDP ? 'eye-off' : 'eye'}
                    size={18} color="rgba(255,255,255,0.5)"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* ── Champ Confirmer mot de passe ── */}
            <View style={styles.champZone}>
              <Text style={styles.champLabel}>CONFIRMER LE MOT DE PASSE *</Text>
              {/* Bordure verte si OK, rouge si différent */}
              <View style={[
                styles.champWrap,
                confirmer.length > 0 && {
                  borderColor: motDePasse === confirmer
                    ? 'rgba(105,240,174,0.5)' // Vert si correspond
                    : 'rgba(255,82,82,0.5)',   // Rouge si différent
                }
              ]}>
                <MaterialCommunityIcons
                  name="lock-check-outline" size={18}
                  color="rgba(255,255,255,0.4)"
                  style={{ marginRight: 8 }}
                />
                <TextInput
                  style={[styles.champInput, { flex: 1 }]}
                  value={confirmer}
                  onChangeText={setConfirmer}
                  placeholder="Répéter le mot de passe"
                  placeholderTextColor="rgba(255,255,255,0.35)"
                  secureTextEntry={!afficherMDP}
                />
                {/* Icône check vert ou croix rouge selon correspondance */}
                {confirmer.length > 0 && (
                  <MaterialCommunityIcons
                    name={motDePasse === confirmer ? 'check-circle' : 'close-circle'}
                    size={18}
                    color={motDePasse === confirmer ? '#69F0AE' : '#FF5252'}
                  />
                )}
              </View>
            </View>

            {/* ── Bouton Créer mon compte avec dégradé ── */}
            <TouchableOpacity
              style={[styles.btnPrincipal, chargement && { opacity: 0.7 }]}
              onPress={handleInscription}
              disabled={chargement}
            >
              <LinearGradient
                colors={['#42A5F5', '#1565C0']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.btnGradient}
              >
                {chargement
                  ? <ActivityIndicator color="#fff" />
                  : <Text style={styles.btnPrincipalText}>Créer mon compte</Text>
                }
              </LinearGradient>
            </TouchableOpacity>

            {/* Lien retour vers connexion */}
            <TouchableOpacity style={styles.lienConnexion} onPress={() => router.back()}>
              <Text style={styles.lienText}>
                Déjà un compte ?{' '}
                <Text style={styles.lienAccent}>Se connecter</Text>
              </Text>
            </TouchableOpacity>
          </View>

          {/* Espace en bas pour éviter que le contenu colle au bord */}
          <View style={{ height: 40 }} />
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  // Contenu scrollable
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },

  // En-tête avec retour et logo
  entete: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 28,
  },

  // Bouton retour carré arrondi glass
  btnRetour: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
  },

  // Logo feuille en haut à droite
  logoBox: {
    width: 48, height: 48, borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },

  // Zone titre + sous-titre
  titreZone: { marginBottom: 28 },
  titre: { fontSize: 28, fontWeight: '700', color: '#fff', marginBottom: 6 },
  sousTitre: { fontSize: 14, color: 'rgba(255,255,255,0.6)' },

  // Carte glass principale
  glassCard: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    padding: 24,
  },

  // Bannière erreur
  erreurBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: 'rgba(255,82,82,0.15)',
    borderRadius: 10, padding: 10, marginBottom: 16,
    borderWidth: 1, borderColor: 'rgba(255,82,82,0.3)',
  },
  erreurText: { fontSize: 13, color: '#FF5252', flex: 1 },

  // Bouton Google fond blanc officiel
  btnGoogle: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: '#fff', // Fond blanc Google
    borderWidth: 1, borderColor: '#E0E0E0',
    borderRadius: 14, paddingVertical: 13, marginBottom: 20,
  },
  googleG: { fontSize: 18, fontWeight: '700', color: '#4285F4' },
  btnGoogleText: { fontSize: 15, color: '#212121', fontWeight: '500' }, // Texte noir

  // Séparateur
  separateur: {
    flexDirection: 'row', alignItems: 'center',
    gap: 10, marginBottom: 20,
  },
  separateurLigne: { flex: 1, height: 0.5, backgroundColor: 'rgba(255,255,255,0.2)' },
  separateurText: { fontSize: 12, color: 'rgba(255,255,255,0.45)' },

  // Champ formulaire
  champZone: { marginBottom: 16 },
  champLabel: {
    fontSize: 11, fontWeight: '600',
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: 1, marginBottom: 8,
  },

  // Conteneur input glass
  champWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 14, borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 14,
  },
  champInput: {
    flex: 1, fontSize: 15, color: '#fff',
    paddingVertical: 13,
  },

  // Bouton principal
  btnPrincipal: {
    borderRadius: 14, marginTop: 8,
    marginBottom: 20, overflow: 'hidden',
  },
  btnGradient: {
    paddingVertical: 16, alignItems: 'center', borderRadius: 14,
  },
  btnPrincipalText: {
    fontSize: 16, fontWeight: '700', color: '#fff', letterSpacing: 0.5,
  },

  // Lien connexion
  lienConnexion: { alignItems: 'center' },
  lienText: { fontSize: 14, color: 'rgba(255,255,255,0.6)' },
  lienAccent: { color: '#69F0AE', fontWeight: '600' }, // Vert accent
});