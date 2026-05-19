// app/(onboarding)/index.tsx
// 3 écrans d'introduction — style glassmorphism avec dégradé NTOTO NKULU

import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, Dimensions,
  TouchableOpacity, NativeSyntheticEvent, NativeScrollEvent,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useDispatch } from 'react-redux';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { setOnboardingTermine } from '../../src/presentation/store/slices/appSlice';

const { width: W } = Dimensions.get('window');

// Données des 3 slides d'introduction
const SLIDES = [
  {
    id: '1',
    icone: 'sprout',
    titre: 'Bienvenue sur\nNTOTO NKULU',
    sousTitre: 'Votre assistant agricole intelligent pour des récoltes meilleures au Congo-Brazzaville.',
  },
  {
    id: '2',
    icone: 'test-tube',
    titre: 'Analysez votre sol',
    sousTitre: 'Mesurez N, P, K, pH et humidité. Obtenez des recommandations adaptées à vos cultures locales.',
  },
  {
    id: '3',
    icone: 'leaf-maple',
    titre: 'Détectez les maladies',
    sousTitre: 'Photographiez vos plantes malades. Recevez un diagnostic et le traitement approprié.',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [indexActuel, setIndexActuel] = useState(0);
  const flatRef = useRef<FlatList>(null);

  // Terminer l'onboarding et aller à la connexion
  const terminer = () => {
    dispatch(setOnboardingTermine());
    router.replace('/(auth)/connexion');
  };

  // Aller au slide suivant ou terminer
  const suivant = () => {
    if (indexActuel < SLIDES.length - 1) {
      flatRef.current?.scrollToIndex({ index: indexActuel + 1 });
      setIndexActuel(i => i + 1);
    } else {
      terminer();
    }
  };

  // Mettre à jour l'index lors du scroll
  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / W);
    setIndexActuel(index);
  };

  return (
    // Fond dégradé — bleu nuit → vert foncé → bleu marine
    <LinearGradient
      colors={['#0A2342', '#1B5E20', '#0D47A1']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ flex: 1 }}
    >
      <View style={styles.container}>

        {/* Liste des slides horizontale */}
        <FlatList
          ref={flatRef}
          data={SLIDES}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          keyExtractor={i => i.id}
          renderItem={({ item }) => (
            <View style={styles.slide}>

              {/* Cercle icône avec effet glass */}
              <View style={styles.iconeWrap}>
                <View style={styles.iconeCircle}>
                  <MaterialCommunityIcons name={item.icone as any} size={72} color="#fff" />
                </View>
              </View>

              {/* Titre du slide */}
              <Text style={styles.slideTitre}>{item.titre}</Text>

              {/* Sous-titre du slide */}
              <Text style={styles.slideSousTitre}>{item.sousTitre}</Text>
            </View>
          )}
        />

        {/* Indicateurs de position (points) */}
        <View style={styles.indicateurs}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[
                styles.indicateur,
                i === indexActuel
                  ? { width: 28, backgroundColor: '#fff' }           // Actif — blanc large
                  : { width: 8, backgroundColor: 'rgba(255,255,255,0.3)' }, // Inactif — transparent
              ]}
            />
          ))}
        </View>

        {/* Boutons navigation — Passer / Suivant */}
        <View style={styles.boutons}>

          {/* Bouton Passer — texte blanc transparent */}
          <TouchableOpacity onPress={terminer} style={styles.btnPasser}>
            <Text style={styles.btnPasserText}>Passer</Text>
          </TouchableOpacity>

          {/* Bouton Suivant / Commencer — dégradé bleu */}
          <TouchableOpacity onPress={suivant} style={styles.btnSuivantWrap}>
            <LinearGradient
              colors={['#42A5F5', '#1565C0']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.btnSuivant}
            >
              <Text style={styles.btnSuivantText}>
                {indexActuel === SLIDES.length - 1 ? 'Commencer' : 'Suivant'}
              </Text>
              <MaterialCommunityIcons name="arrow-right" size={20} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  // Conteneur principal transparent pour voir le dégradé
  container: {
    flex: 1,
  },

  // Chaque slide occupe toute la largeur
  slide: {
    width: W,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 36,
  },

  // Zone icône avec halo lumineux
  iconeWrap: {
    marginBottom: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Cercle glassmorphism autour de l'icône
  iconeCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#69F0AE',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 30,
    elevation: 12,
  },

  // Titre du slide — blanc gras
  slideTitre: {
    fontSize: 30,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 18,
    letterSpacing: 0.3,
    lineHeight: 38,
  },

  // Sous-titre — blanc semi-transparent
  slideSousTitre: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    lineHeight: 26,
  },

  // Ligne des indicateurs de slide
  indicateurs: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 24,
  },

  // Chaque point indicateur
  indicateur: {
    height: 8,
    borderRadius: 4,
  },

  // Zone boutons en bas
  boutons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 48,
  },

  // Bouton Passer
  btnPasser: {
    padding: 12,
  },
  btnPasserText: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.55)',
    fontWeight: '500',
  },

  // Wrapper du bouton Suivant (pour overflow hidden du dégradé)
  btnSuivantWrap: {
    borderRadius: 100,
    overflow: 'hidden',
  },

  // Bouton Suivant avec dégradé bleu
  btnSuivant: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 100,
  },
  btnSuivantText: {
    fontSize: 15,
    color: '#fff',
    fontWeight: '600',
  },
});