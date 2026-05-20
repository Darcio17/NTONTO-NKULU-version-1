// app/(onboarding)/index.tsx
import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, Dimensions,
  TouchableOpacity, NativeSyntheticEvent, NativeScrollEvent, Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useDispatch } from 'react-redux';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { setOnboardingTermine } from '../../src/presentation/store/slices/appSlice';

const { width: W } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    couleurFond: ['#0A2342', '#0D47A1'],
    couleurAccent: '#42A5F5',
    icone: 'sprout',
    iconeStyle: 'cercle',
    titre: 'Bienvenue sur\nNtoto-nkulu AgroSmart',
    sousTitre: "L'agriculture intelligente au service de vos récoltes au Congo-Brazzaville.",
    badge: { icone: 'robot', texte: 'IA prête', valeur: '98.4%' },
  },
  {
    id: '2',
    couleurFond: ['#0A2342', '#1B5E20'],
    couleurAccent: '#4CAF50',
    icone: 'test-tube',
    iconeStyle: 'grille',
    titre: 'Analyse intelligente\ndes cultures',
    sousTitre: "Notre IA analyse vos cultures en temps réel et détecte les maladies, carences et anomalies avant qu'elles n'affectent votre récolte.",
    badge: null,
  },
  {
    id: '3',
    couleurFond: ['#1B5E20', '#0D47A1'],
    couleurAccent: '#00BCD4',
    icone: 'water',
    iconeStyle: 'grille3',
    titre: 'Surveillance du sol\net irrigation',
    sousTitre: "Capteurs IoT et données météo combinés pour optimiser l'irrigation automatiquement et protéger la fertilité de votre sol.",
    badge: null,
  },
];

// ── Illustration slide 1 — cercle avec badge IA ──
function IllustrationSlide1({ couleur }: { couleur: string }) {
  return (
    <View style={styles.illustrationWrap}>
      <View style={[styles.cercleExterieur, { borderColor: couleur + '40' }]}>
        <View style={[styles.cercleInterieur, { borderColor: couleur + '80' }]}>
          <View style={[styles.cercleCore, { backgroundColor: couleur + '20' }]}>
            <MaterialCommunityIcons name="leaf" size={42} color={couleur} />
          </View>
        </View>
      </View>
      {/* Badge IA */}
      <View style={[styles.badge, { borderColor: couleur + '60' }]}>
        <View style={[styles.badgePoint, { backgroundColor: couleur }]} />
        <Text style={[styles.badgeTexte, { color: couleur }]}>IA prête</Text>
        <Text style={styles.badgeValeur}>98.4%</Text>
      </View>
      {/* Mini carte mock */}
      <View style={styles.miniCarte}>
        <View style={styles.miniCarteLigne}>
          <View style={[styles.miniCarteRect, { backgroundColor: couleur + '60', width: 60 }]} />
          <View style={[styles.miniCarteRect, { backgroundColor: couleur + '40', width: 40 }]} />
        </View>
        <View style={[styles.miniCarteLigneTexte, { backgroundColor: 'rgba(255,255,255,0.1)' }]} />
        <View style={[styles.miniCarteLigneTexte, { backgroundColor: 'rgba(255,255,255,0.07)', width: '60%' }]} />
      </View>
    </View>
  );
}

// ── Illustration slide 2 — grille d'icônes ──
function IllustrationSlide2({ couleur }: { couleur: string }) {
  return (
    <View style={styles.illustrationWrap}>
      <View style={styles.grilleIcones}>
        {[
          { icone: 'water-outline', label: 'Humidité' },
          { icone: 'thermometer', label: 'Température' },
          { icone: 'sprout', label: 'Croissance' },
          { icone: 'test-tube', label: 'Analyse' },
        ].map((item, i) => (
          <View key={i} style={[styles.grilleItem, { borderColor: couleur + '30' }]}>
            <MaterialCommunityIcons name={item.icone as any} size={28} color={couleur} />
            <Text style={styles.grilleLabel}>{item.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

// ── Illustration slide 3 — 3 icônes IoT ──
function IllustrationSlide3({ couleur }: { couleur: string }) {
  return (
    <View style={styles.illustrationWrap}>
      <View style={[styles.cercleExterieur, { borderColor: couleur + '40', borderStyle: 'dashed' }]}>
        <View style={[styles.cercleCore, { backgroundColor: couleur + '20', width: 80, height: 80, borderRadius: 40 }]}>
          <MaterialCommunityIcons name="cpu-64-bit" size={36} color={couleur} />
        </View>
      </View>
      {/* 3 capteurs en bas */}
      <View style={styles.capteursRow}>
        {[
          { icone: 'water', couleur: '#2196F3' },
          { icone: 'thermometer', couleur: '#FF7043' },
          { icone: 'sprout', couleur: '#4CAF50' },
        ].map((c, i) => (
          <View key={i} style={[styles.capteurItem, { borderColor: c.couleur + '50' }]}>
            <MaterialCommunityIcons name={c.icone as any} size={24} color={c.couleur} />
          </View>
        ))}
      </View>
    </View>
  );
}

export default function OnboardingScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [indexActuel, setIndexActuel] = useState(0);
  const flatRef = useRef<FlatList>(null);

  const terminer = () => {
    dispatch(setOnboardingTermine());
    router.replace('/(auth)/connexion');
  };

  const suivant = () => {
    if (indexActuel < SLIDES.length - 1) {
      flatRef.current?.scrollToIndex({ index: indexActuel + 1 });
      setIndexActuel(i => i + 1);
    } else {
      terminer();
    }
  };

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / W);
    setIndexActuel(index);
  };

  const slide = SLIDES[indexActuel];

  return (
    <LinearGradient
      colors={slide.couleurFond as any}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ flex: 1 }}
    >
      <View style={styles.container}>

        {/* Slides */}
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

              {/* Illustration selon le slide */}
              {item.id === '1' && <IllustrationSlide1 couleur={item.couleurAccent} />}
              {item.id === '2' && <IllustrationSlide2 couleur={item.couleurAccent} />}
              {item.id === '3' && <IllustrationSlide3 couleur={item.couleurAccent} />}

              {/* Carte contenu blanc en bas */}
              <View style={styles.carteContenu}>

                {/* Indicateurs dans la carte */}
                <View style={styles.indicateurs}>
                  {SLIDES.map((_, i) => (
                    <View
                      key={i}
                      style={[
                        styles.indicateur,
                        i === indexActuel
                          ? { width: 28, backgroundColor: item.couleurAccent }
                          : { width: 8, backgroundColor: '#E0E0E0' },
                      ]}
                    />
                  ))}
                </View>

                {/* Titre */}
                <Text style={styles.slideTitre}>{item.titre}</Text>

                {/* Sous-titre */}
                <Text style={styles.slideSousTitre}>{item.sousTitre}</Text>

                {/* Boutons */}
                <View style={styles.boutons}>
                  <TouchableOpacity onPress={terminer} style={styles.btnPasser}>
                    <Text style={styles.btnPasserText}>Passer</Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={suivant} style={styles.btnSuivantWrap}>
                    <LinearGradient
                      colors={['#00ACC1', '#00838F']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.btnSuivant}
                    >
                      <Text style={styles.btnSuivantText}>
                        {indexActuel === SLIDES.length - 1 ? 'Commencer' : 'Suivant'}
                      </Text>
                      <MaterialCommunityIcons name="arrow-right" size={18} color="#fff" />
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  slide: {
    width: W,
    flex: 1,
    justifyContent: 'space-between',
  },

  // ── Illustrations ──
  illustrationWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
  },

  // Cercles concentriques slide 1
  cercleExterieur: {
    width: 200, height: 200, borderRadius: 100,
    borderWidth: 1, alignItems: 'center', justifyContent: 'center',
  },
  cercleInterieur: {
    width: 150, height: 150, borderRadius: 75,
    borderWidth: 1, alignItems: 'center', justifyContent: 'center',
  },
  cercleCore: {
    width: 100, height: 100, borderRadius: 50,
    alignItems: 'center', justifyContent: 'center',
  },

  // Badge IA
  badge: {
    position: 'absolute', top: 50, right: 30,
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderWidth: 1, borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 6,
  },
  badgePoint: { width: 8, height: 8, borderRadius: 4 },
  badgeTexte: { fontSize: 12, fontWeight: '600' },
  badgeValeur: { fontSize: 12, color: 'rgba(255,255,255,0.7)' },

  // Mini carte mock slide 1
  miniCarte: {
    position: 'absolute', bottom: 20, left: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12, padding: 12, width: 140,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
    gap: 6,
  },
  miniCarteLigne: { flexDirection: 'row', gap: 6 },
  miniCarteRect: { height: 24, borderRadius: 6 },
  miniCarteLigneTexte: {
    height: 8, borderRadius: 4, width: '100%',
  },

  // Grille slide 2
  grilleIcones: {
    flexDirection: 'row', flexWrap: 'wrap',
    gap: 16, justifyContent: 'center',
    paddingHorizontal: 20,
  },
  grilleItem: {
    width: 110, height: 100,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  grilleLabel: {
    fontSize: 12, color: 'rgba(255,255,255,0.8)', fontWeight: '500',
  },

  // Capteurs slide 3
  capteursRow: {
    flexDirection: 'row', gap: 16, marginTop: 24,
  },
  capteurItem: {
    width: 60, height: 60, borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },

  // ── Carte contenu ──
  carteContenu: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 28, paddingBottom: 44,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
  },

  // Indicateurs dans la carte
  indicateurs: {
    flexDirection: 'row', gap: 6, marginBottom: 20,
  },
  indicateur: {
    height: 6, borderRadius: 3,
  },

  // Titre
  slideTitre: {
    fontSize: 26, fontWeight: '800',
    color: '#1A1A2E', marginBottom: 12, lineHeight: 34,
  },

  // Sous-titre
  slideSousTitre: {
    fontSize: 15, color: '#616161',
    lineHeight: 24, marginBottom: 28,
  },

  // Boutons
  boutons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  btnPasser: { padding: 12 },
  btnPasserText: {
    fontSize: 15, color: '#9E9E9E', fontWeight: '500',
  },
  btnSuivantWrap: {
    borderRadius: 100, overflow: 'hidden',
  },
  btnSuivant: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 28, paddingVertical: 14, borderRadius: 100,
  },
  btnSuivantText: {
    fontSize: 15, color: '#fff', fontWeight: '600',
  },
});