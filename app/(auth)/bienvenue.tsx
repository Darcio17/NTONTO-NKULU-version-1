// app/(auth)/bienvenue.tsx
// Écran de bienvenue cinématique après connexion

import { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, Animated,
  Dimensions, TouchableOpacity, Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSelector } from 'react-redux';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { RootState } from '../../src/presentation/store';

const { width: W } = Dimensions.get('window');
const AUTO_DELAY = 3800;

export default function BienvenueScreen() {
  const router = useRouter();
  const { utilisateur } = useSelector((s: RootState) => s.auth);

  const nomComplet = utilisateur?.nomComplet ?? 'Agriculteur';
  const prenom = nomComplet.split(' ')[0] ?? nomComplet;
  const initiales = nomComplet
    .split(' ')
    .map((n: string) => n[0] ?? '')
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const localite = utilisateur?.localite ?? '';

  // ── Valeurs animées ──
  const ring1Scale   = useRef(new Animated.Value(1)).current;
  const ring1Opacity = useRef(new Animated.Value(0.45)).current;
  const ring2Scale   = useRef(new Animated.Value(1)).current;
  const ring2Opacity = useRef(new Animated.Value(0.25)).current;

  const avatarScale   = useRef(new Animated.Value(0.3)).current;
  const avatarOpacity = useRef(new Animated.Value(0)).current;

  const salutOpacity = useRef(new Animated.Value(0)).current;
  const salutY       = useRef(new Animated.Value(24)).current;

  const prenomOpacity = useRef(new Animated.Value(0)).current;
  const prenomY       = useRef(new Animated.Value(16)).current;

  const nomOpacity   = useRef(new Animated.Value(0)).current;
  const chipsOpacity = useRef(new Animated.Value(0)).current;

  const progressWidth = useRef(new Animated.Value(0)).current;
  const btnOpacity    = useRef(new Animated.Value(0)).current;

  const goToDashboard = () => router.replace('/(tabs)/dashboard');

  const h = new Date().getHours();
  const salutation =
    h < 5 ? 'Bonne nuit' : h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir';
  const emojiMoment = h < 5 ? '🌙' : h < 12 ? '🌅' : h < 18 ? '☀️' : '🌙';

  useEffect(() => {
    // Anneaux pulsants en boucle
    const pulse = (
      scale: Animated.Value,
      opacity: Animated.Value,
      toScale: number,
      duration: number,
    ) => {
      Animated.loop(
        Animated.parallel([
          Animated.sequence([
            Animated.timing(scale, {
              toValue: toScale, duration,
              useNativeDriver: true, easing: Easing.out(Easing.ease),
            }),
            Animated.timing(scale, { toValue: 1, duration: 0, useNativeDriver: true }),
          ]),
          Animated.sequence([
            Animated.timing(opacity, { toValue: 0, duration, useNativeDriver: true }),
            Animated.timing(opacity, { toValue: 0.4, duration: 0, useNativeDriver: true }),
          ]),
        ]),
      ).start();
    };

    pulse(ring1Scale, ring1Opacity, 1.7, 1100);
    setTimeout(() => pulse(ring2Scale, ring2Opacity, 2.3, 1300), 350);

    // Séquence d'entrée
    Animated.sequence([
      // Avatar pop
      Animated.parallel([
        Animated.spring(avatarScale, { toValue: 1, tension: 52, friction: 7, useNativeDriver: true }),
        Animated.timing(avatarOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
      ]),
      // Salutation slide
      Animated.parallel([
        Animated.timing(salutOpacity, { toValue: 1, duration: 420, useNativeDriver: true }),
        Animated.timing(salutY, { toValue: 0, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
      // Prénom slide
      Animated.parallel([
        Animated.timing(prenomOpacity, { toValue: 1, duration: 450, useNativeDriver: true }),
        Animated.timing(prenomY, { toValue: 0, duration: 450, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
      // Nom + chips
      Animated.parallel([
        Animated.timing(nomOpacity, { toValue: 1, duration: 350, useNativeDriver: true }),
        Animated.timing(chipsOpacity, { toValue: 1, duration: 350, useNativeDriver: true }),
      ]),
      // Bouton
      Animated.timing(btnOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();

    // Barre de progression
    Animated.timing(progressWidth, {
      toValue: W - 64,
      duration: AUTO_DELAY,
      useNativeDriver: false,
      easing: Easing.linear,
    }).start();

    const timer = setTimeout(goToDashboard, AUTO_DELAY);
    return () => clearTimeout(timer);
  }, []);

  return (
    <LinearGradient
      colors={['#091C26', '#0F2E3C', '#0D2535']}
      style={styles.container}
    >
      {/* Blobs décoratifs */}
      <View style={styles.blob1} />
      <View style={styles.blob2} />
      <View style={styles.blob3} />

      {/* Logo de l'app en haut */}
      <View style={styles.appLogoZone}>
        <View style={styles.appLogoBox}>
          <MaterialCommunityIcons name="leaf" size={18} color="#7EC8A4" />
        </View>
        <Text style={styles.appLogoText}>NTOTO NKULU</Text>
      </View>

      {/* Zone avatar avec anneaux pulsants */}
      <View style={styles.avatarZone}>
        <Animated.View style={[styles.ring, {
          width: 200, height: 200, borderRadius: 100,
          transform: [{ scale: ring2Scale }],
          opacity: ring2Opacity,
        }]} />
        <Animated.View style={[styles.ring, {
          width: 150, height: 150, borderRadius: 75,
          transform: [{ scale: ring1Scale }],
          opacity: ring1Opacity,
        }]} />

        <Animated.View style={{
          transform: [{ scale: avatarScale }],
          opacity: avatarOpacity,
        }}>
          <LinearGradient
            colors={['#1F4E5F', '#0F2E3C', '#163A4A']}
            style={styles.avatarCircle}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          >
            <Text style={styles.avatarInitiales}>{initiales}</Text>
          </LinearGradient>
          <View style={styles.checkBadge}>
            <MaterialCommunityIcons name="check-bold" size={11} color="#fff" />
          </View>
        </Animated.View>
      </View>

      {/* Zone texte */}
      <View style={styles.texteZone}>
        <Animated.View style={[styles.salutRow, {
          opacity: salutOpacity,
          transform: [{ translateY: salutY }],
        }]}>
          <Text style={styles.salutEmoji}>{emojiMoment}</Text>
          <Text style={styles.salutTexte}>{salutation},</Text>
        </Animated.View>

        <Animated.Text style={[styles.prenomTexte, {
          opacity: prenomOpacity,
          transform: [{ translateY: prenomY }],
        }]}>
          {prenom}
        </Animated.Text>

        <Animated.Text style={[styles.nomTexte, { opacity: nomOpacity }]}>
          {nomComplet}
        </Animated.Text>

        <Animated.View style={[styles.chipsRow, { opacity: chipsOpacity }]}>
          {!!localite && (
            <View style={styles.chip}>
              <MaterialCommunityIcons name="map-marker" size={12} color="#7EC8A4" />
              <Text style={styles.chipTexte}>{localite}</Text>
            </View>
          )}
          <View style={styles.chip}>
            <MaterialCommunityIcons name="sprout" size={12} color="#7EC8A4" />
            <Text style={styles.chipTexte}>AgroSmart</Text>
          </View>
          <View style={[styles.chip, styles.chipConnecte]}>
            <View style={styles.pointVert} />
            <Text style={[styles.chipTexte, { color: '#69F0AE' }]}>En ligne</Text>
          </View>
        </Animated.View>
      </View>

      {/* Progress + bouton */}
      <Animated.View style={[styles.bottomZone, { opacity: btnOpacity }]}>
        <View style={styles.progressBg}>
          <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
        </View>
        <Text style={styles.progressLabel}>Chargement de votre espace agricole...</Text>

        <TouchableOpacity onPress={goToDashboard} activeOpacity={0.85} style={styles.btnWrap}>
          <LinearGradient
            colors={['#1F4E5F', '#163A4A']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={styles.btn}
          >
            <Text style={styles.btnTexte}>Accéder au tableau de bord</Text>
            <View style={styles.btnFleche}>
              <MaterialCommunityIcons name="arrow-right" size={18} color="#7EC8A4" />
            </View>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      <Text style={styles.version}>v1.0.0 · NTOTO NKULU AgroSmart</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },

  // Blobs décoratifs
  blob1: {
    position: 'absolute', top: -70, right: -90,
    width: 300, height: 300, borderRadius: 150,
    backgroundColor: '#7EC8A4', opacity: 0.07,
  },
  blob2: {
    position: 'absolute', bottom: 60, left: -110,
    width: 340, height: 340, borderRadius: 170,
    backgroundColor: '#1F4E5F', opacity: 0.12,
  },
  blob3: {
    position: 'absolute', top: '38%', right: -70,
    width: 180, height: 180, borderRadius: 90,
    backgroundColor: '#5E8B7E', opacity: 0.07,
  },

  // Logo app
  appLogoZone: {
    position: 'absolute', top: 60,
    flexDirection: 'row', alignItems: 'center', gap: 8,
  },
  appLogoBox: {
    width: 32, height: 32, borderRadius: 9,
    backgroundColor: 'rgba(126,200,164,0.12)',
    borderWidth: 1, borderColor: 'rgba(126,200,164,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  appLogoText: {
    fontSize: 13, color: 'rgba(255,255,255,0.35)',
    fontWeight: '700', letterSpacing: 2,
  },

  // Zone avatar
  avatarZone: {
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 36, height: 220,
  },

  // Anneaux
  ring: {
    position: 'absolute',
    borderWidth: 1.5, borderColor: 'rgba(126,200,164,0.45)',
  },

  // Avatar cercle
  avatarCircle: {
    width: 116, height: 116, borderRadius: 58,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: 'rgba(126,200,164,0.25)',
    shadowColor: '#7EC8A4',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 18,
  },
  avatarInitiales: {
    fontSize: 44, fontWeight: '800', color: '#fff', letterSpacing: 2,
  },

  // Badge check
  checkBadge: {
    position: 'absolute', bottom: 5, right: 3,
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: '#7EC8A4',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2.5, borderColor: '#091C26',
  },

  // Zone texte
  texteZone: { alignItems: 'center', marginBottom: 44 },

  salutRow: {
    flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 10,
  },
  salutEmoji: { fontSize: 22 },
  salutTexte: {
    fontSize: 16, color: 'rgba(255,255,255,0.5)',
    fontWeight: '400', letterSpacing: 0.4,
  },

  prenomTexte: {
    fontSize: 56, fontWeight: '800', color: '#fff',
    letterSpacing: -1.5, lineHeight: 62, textAlign: 'center',
  },

  nomTexte: {
    fontSize: 15, color: 'rgba(255,255,255,0.38)',
    fontWeight: '400', marginTop: 6,
    textAlign: 'center', letterSpacing: 0.6,
  },

  chipsRow: {
    flexDirection: 'row', gap: 8, marginTop: 22,
    flexWrap: 'wrap', justifyContent: 'center',
  },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 100, paddingHorizontal: 13, paddingVertical: 7,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  chipConnecte: { borderColor: 'rgba(126,200,164,0.25)' },
  chipTexte: {
    fontSize: 12, color: 'rgba(255,255,255,0.6)', fontWeight: '500',
  },
  pointVert: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#7EC8A4' },

  // Zone bottom
  bottomZone: { width: '100%', alignItems: 'center' },

  progressBg: {
    width: '100%', height: 2.5,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 2, overflow: 'hidden',
    marginBottom: 10,
  },
  progressFill: {
    height: 2.5, borderRadius: 2,
    backgroundColor: '#7EC8A4',
  },
  progressLabel: {
    fontSize: 11.5, color: 'rgba(255,255,255,0.3)',
    marginBottom: 26, letterSpacing: 0.4,
  },

  btnWrap: { width: '100%', borderRadius: 16, overflow: 'hidden' },
  btn: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 18, paddingLeft: 24, paddingRight: 10,
    borderRadius: 16,
  },
  btnTexte: {
    fontSize: 15, color: '#fff', fontWeight: '700', letterSpacing: 0.3,
  },
  btnFleche: {
    width: 38, height: 38, borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center', justifyContent: 'center',
  },

  version: {
    position: 'absolute', bottom: 38,
    fontSize: 11, color: 'rgba(255,255,255,0.18)',
    letterSpacing: 0.5,
  },
});
