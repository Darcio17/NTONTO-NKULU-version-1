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
import { Colors } from '../../src/presentation/theme';
import { supabase } from '../../src/lib/supabase';

export default function ConnexionScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();

  const { chargement, erreur } = useSelector((s: RootState) => s.auth);

  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [afficherMDP, setAfficherMDP] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // ── Connexion email/mot de passe ──
  const handleConnexion = async () => {
    console.log('🟡 [CONNEXION] Bouton appuyé');

    // Validation des champs
    if (!email.trim() || !motDePasse.trim()) {
      console.warn('⚠️ [CONNEXION] Champs vides — arrêt');
      Alert.alert('Champs requis', 'Veuillez remplir tous les champs.');
      return;
    }

    console.log('📤 [CONNEXION] Données saisies:');
    console.log('   - email     :', email.trim());
    console.log('   - motDePasse: [masqué, longueur:', motDePasse.length, ']');

    dispatch(viderErreur());
    console.log('🚀 [CONNEXION] Dispatch envoyé vers authSlice...');

    const result = await dispatch(connexion({ email: email.trim(), motDePasse }));

    console.log('📬 [CONNEXION] Résultat du dispatch reçu');
    console.log('   - type     :', result.type);
    console.log('   - payload  :', result.payload);

    if (connexion.fulfilled.match(result)) {
      console.log('✅ [CONNEXION] Succès — redirection vers (tabs)');
      router.replace('./(tabs)');
    } else {
      console.error('❌ [CONNEXION] Échec — pas de redirection');
      console.error('   Erreur payload:', result.payload);
    }
  };

  // ── Connexion Google OAuth ──
  const handleGoogle = async () => {
    console.log('🟡 [GOOGLE] Tentative OAuth Google...');
    setGoogleLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: 'ntoto-nkulu://auth/callback' },
      });
      if (error) {
        console.error('❌ [GOOGLE] Erreur OAuth:', error.message);
        Alert.alert('Erreur Google', error.message);
      } else {
        console.log('✅ [GOOGLE] OAuth lancé avec succès — attente redirection');
      }
    } catch (e: any) {
      console.error('❌ [GOOGLE] Exception:', e.message);
      Alert.alert('Erreur', e.message);
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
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
          {/* ── Logo et titre ── */}
          <View style={styles.logoZone}>
            <View style={styles.logoBox}>
              <MaterialCommunityIcons name="leaf" size={36} color="#4CAF50" />
            </View>
            <Text style={styles.bienvenue}>Bienvenue</Text>
            <Text style={styles.soustitre}>Connectez-vous à NTOTO NKULU</Text>
          </View>

          {/* ── Carte glassmorphism ── */}
          <View style={styles.glassCard}>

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
                <MaterialCommunityIcons
                  name="email-outline" size={18}
                  color="rgba(255,255,255,0.4)"
                  style={{ marginRight: 8 }}
                />
                <TextInput
                  style={styles.champInput}
                  value={email}
                  onChangeText={(v) => {
                    setEmail(v);
                    console.log('✏️ [CONNEXION] Email saisi:', v);
                  }}
                  placeholder="+242 06 000 0000"
                  placeholderTextColor="rgba(255,255,255,0.35)"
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
                <MaterialCommunityIcons
                  name="lock-outline" size={18}
                  color="rgba(255,255,255,0.4)"
                  style={{ marginRight: 8 }}
                />
                <TextInput
                  style={[styles.champInput, { flex: 1 }]}
                  value={motDePasse}
                  onChangeText={(v) => {
                    setMotDePasse(v);
                    console.log('✏️ [CONNEXION] Mot de passe saisi, longueur:', v.length);
                  }}
                  placeholder="••••••••"
                  placeholderTextColor="rgba(255,255,255,0.35)"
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
                colors={['#42A5F5', '#1565C0']}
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

            {/* ── Bouton Google ── */}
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
          </View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 80,
    paddingBottom: 40,
  },
  logoZone: {
    alignItems: 'center',
    marginBottom: 36,
  },
  logoBox: {
    width: 80, height: 80, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 20,
  },
  bienvenue: {
    fontSize: 32, fontWeight: '700', color: '#fff',
    letterSpacing: 0.5, marginBottom: 8,
  },
  soustitre: {
    fontSize: 14, color: 'rgba(255,255,255,0.65)',
  },
  glassCard: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    padding: 24,
  },
  erreurBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: 'rgba(255,82,82,0.15)',
    borderRadius: 10, padding: 10, marginBottom: 16,
    borderWidth: 1, borderColor: 'rgba(255,82,82,0.3)',
  },
  erreurText: { fontSize: 13, color: '#FF5252', flex: 1 },
  champZone: { marginBottom: 18 },
  champLabel: {
    fontSize: 11, fontWeight: '600',
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: 1, marginBottom: 8,
  },
  champWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 14, borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16,
  },
  champInput: {
    flex: 1, fontSize: 15, color: '#fff',
    paddingVertical: 14,
  },
  mdpOublie: { alignItems: 'flex-end', marginBottom: 24 },
  mdpOublieText: { fontSize: 13, color: 'rgba(255,255,255,0.6)' },
  btnPrincipal: {
    borderRadius: 14, marginBottom: 24, overflow: 'hidden',
  },
  btnGradient: {
    paddingVertical: 16, alignItems: 'center', borderRadius: 14,
  },
  btnPrincipalText: {
    fontSize: 16, fontWeight: '700', color: '#fff', letterSpacing: 0.5,
  },
  separateur: {
    flexDirection: 'row', alignItems: 'center',
    gap: 10, marginBottom: 16,
  },
  separateurLigne: { flex: 1, height: 0.5, backgroundColor: 'rgba(255,255,255,0.2)' },
  separateurText: { fontSize: 12, color: 'rgba(255,255,255,0.45)' },
  btnGoogle: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: '#fff',
    borderWidth: 1, borderColor: '#E0E0E0',
    borderRadius: 14, paddingVertical: 14, marginBottom: 24,
  },
  googleG: { fontSize: 18, fontWeight: '700', color: '#4285F4' },
  btnGoogleText: { fontSize: 15, color: '#212121', fontWeight: '500' },
  lienInscription: { alignItems: 'center' },
  lienText: { fontSize: 14, color: 'rgba(255,255,255,0.6)' },
  lienAccent: { color: '#69F0AE', fontWeight: '600' },
});