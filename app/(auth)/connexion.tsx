// app/(auth)/connexion.tsx
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { connexion, viderErreur } from '../../src/presentation/store/slices/authSlice';
import { AppDispatch, RootState } from '../../src/presentation/store';
import { supabase } from '../../src/lib/supabase';

export default function ConnexionScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { chargement, erreur } = useSelector((s: RootState) => s.auth);

  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [afficherMDP, setAfficherMDP] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleConnexion = async () => {
    console.log('🟡 [CONNEXION] Bouton appuyé');
    if (!email.trim() || !motDePasse.trim()) {
      console.warn('⚠️ [CONNEXION] Champs vides');
      Alert.alert('Champs requis', 'Veuillez remplir tous les champs.');
      return;
    }
    console.log('📤 [CONNEXION] email:', email.trim(), '| mdp longueur:', motDePasse.length);
    dispatch(viderErreur());
    const result = await dispatch(connexion({ email: email.trim(), motDePasse }));
    console.log('📬 [CONNEXION] type:', result.type, '| payload:', result.payload);
    if (connexion.fulfilled.match(result)) {
      console.log('✅ [CONNEXION] Succès — redirection dashboard');
      router.replace('/(tabs)/dashboard');
    } else {
      console.error('❌ [CONNEXION] Échec:', result.payload);
    }
  };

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
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Fond bleu dégradé vertical comme le screenshot */}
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
          {/* ── Logo ── */}
          <View style={styles.logoZone}>
            <View style={styles.logoBox}>
              <MaterialCommunityIcons name="leaf" size={32} color="#4CAF50" />
            </View>
          </View>

          {/* ── Titres ── */}
          <Text style={styles.bienvenue}>Bienvenue</Text>
          <Text style={styles.soustitre}>Connectez-vous à AgroSmart</Text>

          {/* ── Bannière erreur ── */}
          {erreur && (
            <View style={styles.erreurBanner}>
              <MaterialCommunityIcons name="alert-circle" size={16} color="#FF5252" />
              <Text style={styles.erreurText}>{erreur}</Text>
            </View>
          )}

          {/* ── Champ Email ── */}
          <View style={styles.champZone}>
            <Text style={styles.champLabel}>TÉLÉPHONE / EMAIL</Text>
            <View style={styles.champWrap}>
              <TextInput
                style={styles.champInput}
                value={email}
                onChangeText={(v) => { setEmail(v); console.log('✏️ [CONNEXION] email:', v); }}
                placeholder="+242 06 000 0000"
                placeholderTextColor="rgba(255,255,255,0.4)"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          </View>

          {/* ── Champ Mot de passe ── */}
          <View style={styles.champZone}>
            <Text style={styles.champLabel}>MOT DE PASSE</Text>
            <View style={styles.champWrap}>
              <TextInput
                style={[styles.champInput, { flex: 1 }]}
                value={motDePasse}
                onChangeText={(v) => { setMotDePasse(v); console.log('✏️ [CONNEXION] mdp longueur:', v.length); }}
                placeholder="••••••••"
                placeholderTextColor="rgba(255,255,255,0.4)"
                secureTextEntry={!afficherMDP}
              />
              <TouchableOpacity onPress={() => setAfficherMDP(v => !v)} style={{ padding: 4 }}>
                <MaterialCommunityIcons
                  name={afficherMDP ? 'eye-off' : 'eye'}
                  size={20} color="rgba(255,255,255,0.5)"
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* ── Mot de passe oublié ── */}
          <TouchableOpacity style={styles.mdpOublie}>
            <Text style={styles.mdpOublieText}>Mot de passe oublié ?</Text>
          </TouchableOpacity>

          {/* ── Bouton Se connecter ── */}
          <TouchableOpacity
            style={[styles.btnPrincipal, chargement && { opacity: 0.7 }]}
            onPress={handleConnexion}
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
                : <Text style={styles.btnPrincipalText}>Se connecter</Text>
              }
            </LinearGradient>
          </TouchableOpacity>

          {/* ── Séparateur ── */}
          <View style={styles.separateur}>
            <View style={styles.separateurLigne} />
            <Text style={styles.separateurText}>ou continuer avec</Text>
            <View style={styles.separateurLigne} />
          </View>

          {/* ── Bouton Google translucide ── */}
          <TouchableOpacity
            style={styles.btnGoogle}
            onPress={handleGoogle}
            disabled={googleLoading}
          >
            {googleLoading
              ? <ActivityIndicator color="#4285F4" />
              : (
                <>
                  <Text style={styles.googleG}>G</Text>
                  <Text style={styles.btnGoogleText}>Continuer avec Google</Text>
                </>
              )}
          </TouchableOpacity>

          {/* ── Lien inscription ── */}
          <TouchableOpacity
            style={styles.lienInscription}
            onPress={() => {
              console.log('🔗 [CONNEXION] Navigation vers inscription');
              router.push('/(auth)/inscription');
            }}
          >
            <Text style={styles.lienText}>
              Pas encore de compte ?{' '}
              <Text style={styles.lienAccent}>S'inscrire</Text>
            </Text>
          </TouchableOpacity>

        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingHorizontal: 28,
    paddingTop: 80,
    paddingBottom: 40,
  },

  // Logo centré petit
  logoZone: { alignItems: 'center', marginBottom: 20 },
  logoBox: {
    width: 68, height: 68, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },

  // Titres centrés
  bienvenue: {
    fontSize: 34, fontWeight: '700', color: '#fff',
    textAlign: 'center', marginBottom: 8,
  },
  soustitre: {
    fontSize: 15, color: 'rgba(255,255,255,0.7)',
    textAlign: 'center', marginBottom: 36,
  },

  // Erreur
  erreurBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: 'rgba(255,82,82,0.15)',
    borderRadius: 10, padding: 10, marginBottom: 16,
    borderWidth: 1, borderColor: 'rgba(255,82,82,0.3)',
  },
  erreurText: { fontSize: 13, color: '#FF5252', flex: 1 },

  // Champs directement sur le fond — sans carte
  champZone: { marginBottom: 20 },
  champLabel: {
    fontSize: 12, fontWeight: '700',
    color: 'rgba(255,255,255,0.9)',
    letterSpacing: 1, marginBottom: 10,
  },
  champWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  champInput: {
    flex: 1, fontSize: 16, color: '#fff',
    paddingVertical: 16,
  },

  // Mot de passe oublié
  mdpOublie: { alignItems: 'flex-end', marginBottom: 28 },
  mdpOublieText: { fontSize: 13, color: 'rgba(255,255,255,0.6)' },

  // Bouton principal
  btnPrincipal: {
    borderRadius: 12, marginBottom: 28, overflow: 'hidden',
  },
  btnGradient: {
    paddingVertical: 17, alignItems: 'center', borderRadius: 12,
  },
  btnPrincipalText: {
    fontSize: 16, fontWeight: '700', color: '#fff', letterSpacing: 0.5,
  },

  // Séparateur
  separateur: {
    flexDirection: 'row', alignItems: 'center',
    gap: 10, marginBottom: 20,
  },
  separateurLigne: { flex: 1, height: 0.5, backgroundColor: 'rgba(255,255,255,0.25)' },
  separateurText: { fontSize: 12, color: 'rgba(255,255,255,0.5)' },

  // Bouton Google translucide — comme le screenshot
  btnGoogle: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
    borderRadius: 12, paddingVertical: 15, marginBottom: 32,
  },
  googleG: { fontSize: 18, fontWeight: '700', color: '#4285F4' },
  btnGoogleText: { fontSize: 15, color: '#fff', fontWeight: '500' },

  // Lien inscription
  lienInscription: { alignItems: 'center' },
  lienText: { fontSize: 14, color: 'rgba(255,255,255,0.6)' },
  lienAccent: { color: '#69F0AE', fontWeight: '600' },
});