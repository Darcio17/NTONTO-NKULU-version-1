// app/components/SplashAnimé.tsx
import { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

export default function SplashAnimé() {
  const logoScale   = useRef(new Animated.Value(0.7)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleY       = useRef(new Animated.Value(20)).current;
  const dot1 = useRef(new Animated.Value(0.2)).current;
  const dot2 = useRef(new Animated.Value(0.2)).current;
  const dot3 = useRef(new Animated.Value(0.2)).current;

  useEffect(() => {
    // Logo entre en scène
    Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1, duration: 600,
        easing: Easing.out(Easing.exp),
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1, friction: 5, tension: 80,
        useNativeDriver: true,
      }),
    ]).start();

    // Titre après 300ms
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(titleOpacity, {
          toValue: 1, duration: 500, useNativeDriver: true,
        }),
        Animated.timing(titleY, {
          toValue: 0, duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    }, 300);

    // Points de chargement
    const animDot = (dot: Animated.Value, delay: number) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, { toValue: 1, duration: 350, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0.2, duration: 350, useNativeDriver: true }),
          Animated.delay(600),
        ])
      ).start();
    };
    animDot(dot1, 0);
    animDot(dot2, 200);
    animDot(dot3, 400);
  }, []);

  return (
    <View style={s.container}>
      {/* Cercles décoratifs en arrière-plan */}
      <View style={[s.cercle, s.cercleHaut]} />
      <View style={[s.cercle, s.cercleBas]} />

      {/* Logo */}
      <Animated.View style={[s.logoWrapper, {
        opacity: logoOpacity,
        transform: [{ scale: logoScale }],
      }]}>
        <View style={s.logoRing}>
          <View style={s.logoInner}>
            <Text style={s.logoEmoji}>🌿</Text>
          </View>
        </View>
      </Animated.View>

      {/* Titre + Sous-titre */}
      <Animated.View style={[s.textBlock, {
        opacity: titleOpacity,
        transform: [{ translateY: titleY }],
      }]}>
        <Text style={s.titre}>NTOTO NKULU</Text>
        <View style={s.ligne} />
        <Text style={s.sousTitre}>Agriculture Intelligente</Text>
      </Animated.View>

      {/* Points de chargement */}
      <View style={s.dots}>
        {[dot1, dot2, dot3].map((dot, i) => (
          <Animated.View key={i} style={[s.dot, { opacity: dot }]} />
        ))}
      </View>

      {/* Version */}
      <Text style={s.version}>v1.0.0</Text>
    </View>
  );
}

const VERT_FONCE  = '#0d2b14';
const VERT_MED    = '#1a5c2a';
const VERT_VIVE   = '#2d8c45';
const VERT_CLAIR  = '#90d378';
const BLANC_DOUX  = '#d4f0c0';

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: VERT_FONCE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Cercles décoratifs
  cercle: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: VERT_MED,
    opacity: 0.25,
  },
  cercleHaut: {
    width: 280, height: 280,
    top: -80, right: -80,
  },
  cercleBas: {
    width: 200, height: 200,
    bottom: -50, left: -60,
  },
  // Logo
  logoWrapper: {
    marginBottom: 36,
  },
  logoRing: {
    width: 110,
    height: 110,
    borderRadius: 28,
    backgroundColor: VERT_MED,
    borderWidth: 1.5,
    borderColor: 'rgba(144,211,120,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: VERT_CLAIR,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 12,
  },
  logoInner: {
    width: 70, height: 70,
    borderRadius: 18,
    backgroundColor: VERT_VIVE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoEmoji: {
    fontSize: 36,
  },
  // Texte
  textBlock: {
    alignItems: 'center',
    marginBottom: 48,
  },
  titre: {
    fontFamily: 'Poppins-Bold',
    fontSize: 26,
    letterSpacing: 5,
    color: BLANC_DOUX,
  },
  ligne: {
    width: 40,
    height: 1.5,
    backgroundColor: VERT_CLAIR,
    marginVertical: 10,
    opacity: 0.6,
  },
  sousTitre: {
    fontFamily: 'Roboto-Regular',
    fontSize: 12,
    letterSpacing: 3,
    color: 'rgba(180,230,160,0.55)',
    textTransform: 'uppercase',
  },
  // Points
  dots: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 7, height: 7,
    borderRadius: 4,
    backgroundColor: VERT_CLAIR,
  },
  // Version
  version: {
    position: 'absolute',
    bottom: 40,
    fontFamily: 'Roboto-Regular',
    fontSize: 11,
    color: 'rgba(144,211,120,0.3)',
    letterSpacing: 1,
  },
});