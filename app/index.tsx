// app/index.tsx
import { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useSelector, useDispatch } from 'react-redux';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RootState, AppDispatch } from '../src/presentation/store';
import { chargerSession } from '../src/presentation/store/slices/authSlice';

const { width } = Dimensions.get('window');

export default function IndexPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { onboardingTermine } = useSelector((s: RootState) => s.app);
  const { estConnecte } = useSelector((s: RootState) => s.auth);

  const opaciteLogo = useRef(new Animated.Value(0)).current;
  const scaleLogo = useRef(new Animated.Value(0.7)).current;
  const opaciteTitre = useRef(new Animated.Value(0)).current;
  const translateTitre = useRef(new Animated.Value(30)).current;
  const opaciteSousTitre = useRef(new Animated.Value(0)).current;
  const opaciteVersion = useRef(new Animated.Value(0)).current;
  const progressWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animations
    Animated.sequence([
      Animated.parallel([
        Animated.timing(opaciteLogo, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.spring(scaleLogo, { toValue: 1, tension: 50, friction: 7, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(opaciteTitre, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(translateTitre, { toValue: 0, duration: 500, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(opaciteSousTitre, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.timing(opaciteVersion, { toValue: 1, duration: 400, useNativeDriver: true }),
      ]),
    ]).start();

    // Barre de progression sur 2.5 secondes
    Animated.timing(progressWidth, {
      toValue: width * 0.5,
      duration: 2500,
      useNativeDriver: false,
    }).start();

    const init = async () => {
      // Charger la session Supabase
      await dispatch(chargerSession());

      // Lire onboardingTermine directement depuis AsyncStorage
      // (plus fiable que Redux pendant le rehydrate)
      const stored = await AsyncStorage.getItem('ntoto-nkulu-root');
      let onboardingDejuFait = false;

      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          onboardingDejuFait = parsed?.app?.onboardingTermine === true;
        } catch {
          onboardingDejuFait = false;
        }
      }

      if (!onboardingDejuFait) {
        // Premier lancement → onboarding
        router.replace('/(onboarding)');
      } else if (estConnecte) {
        // Déjà connecté → dashboard
        router.replace('/(tabs)/dashboard');
      } else {
        // Onboarding vu mais pas connecté → connexion
        router.replace('/(auth)/connexion');
      }
    };

    const timer = setTimeout(init, 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <LinearGradient
      colors={['#091C26', '#0F2E3C', '#0D2535']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <View style={styles.cercle1} />
      <View style={styles.cercle2} />

      <Animated.View style={[
        styles.logoWrap,
        { opacity: opaciteLogo, transform: [{ scale: scaleLogo }] }
      ]}>
        <LinearGradient
          colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.05)']}
          style={styles.logoBox}
        >
          <MaterialCommunityIcons name="leaf" size={48} color="#7EC8A4" />
          <View style={styles.logoPlusBadge}>
            <MaterialCommunityIcons name="plus" size={14} color="#fff" />
          </View>
        </LinearGradient>
      </Animated.View>

      <Animated.View style={{
        opacity: opaciteTitre,
        transform: [{ translateY: translateTitre }],
        alignItems: 'center',
      }}>
        <Text style={styles.titre}>Ntoto-nkulu</Text>
        <Text style={styles.titreBold}>AgroSmart</Text>
      </Animated.View>

      <Animated.Text style={[styles.sousTitre, { opacity: opaciteSousTitre }]}>
        L'agriculture intelligente au service{'\n'}de vos récoltes
      </Animated.Text>

      <View style={styles.progressBarWrap}>
        <Animated.View style={[styles.progressBar, { width: progressWidth }]} />
      </View>

      <Animated.Text style={[styles.version, { opacity: opaciteVersion }]}>
        v1.0.0 · Congo-Brazzaville
      </Animated.Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  cercle1: {
    position: 'absolute', width: 300, height: 300, borderRadius: 150,
    backgroundColor: 'rgba(126,200,164,0.08)', bottom: -60, left: -80,
  },
  cercle2: {
    position: 'absolute', width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.05)', top: 60, right: -50,
  },
  logoWrap: { marginBottom: 32 },
  logoBox: {
    width: 100, height: 100, borderRadius: 28,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  logoPlusBadge: {
    position: 'absolute', bottom: 8, right: 8,
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: '#7EC8A4',
    alignItems: 'center', justifyContent: 'center',
  },
  titre: {
    fontSize: 22, color: 'rgba(255,255,255,0.85)',
    fontWeight: '400', letterSpacing: 2, textTransform: 'uppercase',
  },
  titreBold: {
    fontSize: 36, color: '#fff',
    fontWeight: '800', letterSpacing: 1, marginTop: -4,
  },
  sousTitre: {
    fontSize: 15, color: 'rgba(255,255,255,0.6)',
    textAlign: 'center', marginTop: 16, lineHeight: 22,
  },
  progressBarWrap: {
    width: width * 0.5, height: 2,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 2, marginTop: 48, overflow: 'hidden',
  },
  progressBar: { height: 2, borderRadius: 2, backgroundColor: '#7EC8A4' },
  version: {
    position: 'absolute', bottom: 48,
    fontSize: 13, color: 'rgba(255,255,255,0.4)', letterSpacing: 0.5,
  },
});