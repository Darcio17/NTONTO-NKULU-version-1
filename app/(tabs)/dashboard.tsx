// app/(tabs)/dashboard.tsx
import React, { useEffect, useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl,
  TouchableOpacity, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSelector, useDispatch } from 'react-redux';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LineChart } from 'react-native-chart-kit';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { RootState, AppDispatch } from '../../src/presentation/store';
import { chargerParcelles, setParcelleActive } from '../../src/presentation/store/slices/parcelleSlice';
import { chargerLectures } from '../../src/presentation/store/slices/fertiliteSlice';
import { setMeteo, setChargementMeteo } from '../../src/presentation/store/slices/meteoSlice';
import { setAlertes, marquerLue } from '../../src/presentation/store/slices/alerteSlice';
import { Colors, Spacing, BorderRadius, Shadows } from '../../src/presentation/theme';
import { supabase } from '../../src/lib/supabase';
import ModalCreerParcelle from '../../src/presentation/components/forms/ModalCreerParcelle';
import BanniereOffline from '../../src/presentation/components/common/BanniereOffline';
import * as Location from 'expo-location';

const { width: SW } = Dimensions.get('window');

// ================================================================
// CARTE MÉTÉO
// ================================================================
function CarteMeteo({ meteo }: { meteo: any }) {
  const getIcone = (desc: string) => {
    if (!desc) return 'weather-sunny';
    const d = desc.toLowerCase();
    if (d.includes('pluie') || d.includes('rain')) return 'weather-rainy';
    if (d.includes('nuage') || d.includes('cloud')) return 'weather-cloudy';
    if (d.includes('orage')) return 'weather-lightning';
    if (d.includes('brouillard')) return 'weather-fog';
    return 'weather-sunny';
  };

  if (!meteo) return (
    <View style={styles.carteMeteo}>
      <MaterialCommunityIcons name="weather-cloudy" size={36} color="rgba(255,255,255,0.5)" />
      <Text style={styles.meteoIndispo}>Météo non disponible</Text>
    </View>
  );

  return (
    <View style={styles.carteMeteo}>
      {/* Colonne gauche */}
      <View style={{ flex: 1 }}>
        <Text style={styles.meteoTemp}>{Math.round(meteo.temperatureC ?? 0)}°C</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
          <MaterialCommunityIcons name={getIcone(meteo.descriptionMeteo) as any} size={18} color="#FFD54F" />
          <Text style={styles.meteoDesc}>{meteo.descriptionMeteo ?? '--'}</Text>
        </View>
        <Text style={styles.meteoVille}>· {meteo.ville ?? '--'}</Text>
        <Text style={styles.meteoDetail}>
          Humidité: {meteo.humiditePct ?? '--'}% · Vent: {meteo.vitesseVentMs ?? '--'} km/h
        </Text>
        {/* Prévisions */}
        {meteo.previsions?.length > 0 && (
          <View style={styles.previsions}>
            {meteo.previsions.map((p: any, i: number) => (
              <View key={i} style={styles.previsionItem}>
                <Text style={[styles.previsionJour, i === 2 && { fontWeight: '700', color: '#fff' }]}>
                  {p.jour}:
                </Text>
                <Text style={[styles.previsionTemp, i === 2 && { fontWeight: '700' }]}>
                  {p.temp}°
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>
      {/* Icône météo */}
      <MaterialCommunityIcons
        name={getIcone(meteo.descriptionMeteo) as any}
        size={64} color="#FFD54F"
        style={{ opacity: 0.9 }}
      />
    </View>
  );
}

// ================================================================
// CARTE KPI
// ================================================================
function CarteKPI({ icone, label, valeur, unite, couleur, sousTitre, onPress }: {
  icone: string; label: string; valeur: string | number;
  unite?: string; couleur: string; sousTitre?: string; onPress?: () => void;
}) {
  return (
    <TouchableOpacity style={styles.carteKPI} onPress={onPress}>
      <View style={styles.kpiEntete}>
        <MaterialCommunityIcons name={icone as any} size={20} color={couleur} />
        <Text style={styles.kpiLabel}>{label}</Text>
      </View>
      <View style={[styles.kpiDiviseur, { backgroundColor: couleur }]} />
      <Text style={styles.kpiValeur}>
        {valeur ?? '--'}
        {valeur !== '--' && valeur !== null && valeur !== undefined && unite
          ? <Text style={styles.kpiUnite}>{unite}</Text>
          : null}
      </Text>
      {sousTitre ? <Text style={[styles.kpiSousTitre, { color: couleur }]}>{sousTitre}</Text> : null}
    </TouchableOpacity>
  );
}

// ================================================================
// CARTE ALERTE
// ================================================================
function CarteAlerte({ alerte, onPress }: { alerte: any; onPress: () => void }) {
  const couleurs: Record<string, string> = {
    critical: '#E53935', warning: '#FB8C00', info: '#1E88E5',
  };
  const c = couleurs[alerte.niveau] ?? '#1E88E5';
  return (
    <TouchableOpacity style={styles.carteAlerte} onPress={onPress}>
      <View style={[styles.alertePastille, { backgroundColor: c }]} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.alerteTitre, { color: c }]}>{alerte.titre}</Text>
        <Text style={styles.alerteMessage}>{alerte.message}</Text>
        <Text style={styles.alerteDate}>
          {format(new Date(alerte.created_at), "dd MMM 'à' HH:mm", { locale: fr })}
        </Text>
      </View>
      {!alerte.lue && <View style={styles.pointNonLu} />}
    </TouchableOpacity>
  );
}

// ================================================================
// ÉCRAN PRINCIPAL DASHBOARD
// ================================================================
export default function DashboardScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [modalParcelle, setModalParcelle] = useState(false);

  const { utilisateur } = useSelector((s: RootState) => s.auth);
  const { parcelles, parcelleActive } = useSelector((s: RootState) => s.parcelles);
  const { derniereLecture, lectures } = useSelector((s: RootState) => s.fertilite);
  const { donneeActuelle: meteo } = useSelector((s: RootState) => s.meteo);
  const { alertes } = useSelector((s: RootState) => s.alertes);

  const h = new Date().getHours();
  const salut = h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir';
  const prenom = utilisateur?.nomComplet?.split(' ')[0] ?? 'Farmer';

  // Charger les parcelles
  const chargerDonnees = useCallback(async () => {
    if (!utilisateur?.id) return;
    dispatch(chargerParcelles(utilisateur.id));
  }, [utilisateur]);

  // Charger les lectures quand la parcelle change
  useEffect(() => {
    if (parcelleActive?.id) dispatch(chargerLectures(parcelleActive.id));
  }, [parcelleActive?.id]);

  // Charger la météo via GPS + OpenWeatherMap
  const chargerMeteo = useCallback(async () => {
    try {
      dispatch(setChargementMeteo(true));
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const loc = await Location.getCurrentPositionAsync({});
      const apiKey = process.env.EXPO_PUBLIC_WEATHER_API_KEY;
      if (!apiKey) return;

      const [rActuelle, rPrev] = await Promise.all([
        fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${loc.coords.latitude}&lon=${loc.coords.longitude}&appid=${apiKey}&units=metric&lang=fr`),
        fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${loc.coords.latitude}&lon=${loc.coords.longitude}&appid=${apiKey}&units=metric&lang=fr&cnt=5`),
      ]);

      const dActuelle = await rActuelle.json();
      const dPrev = await rPrev.json();

      const previsions = dPrev.list?.slice(0, 5).map((p: any) => ({
        jour: format(new Date(p.dt * 1000), 'EEE', { locale: fr }),
        temp: Math.round(p.main.temp),
      })) ?? [];

      if (dActuelle.cod === 200) {
        dispatch(setMeteo({
          id: 'current',
          ville: dActuelle.name,
          temperatureC: dActuelle.main.temp,
          temperatureRessenti: dActuelle.main.feels_like,
          humiditePct: dActuelle.main.humidity,
          pressionHpa: dActuelle.main.pressure,
          vitesseVentMs: Math.round(dActuelle.wind.speed * 3.6),
          descriptionMeteo: dActuelle.weather[0].description,
          iconeMeteo: dActuelle.weather[0].icon,
          precipitationMm: dActuelle.rain?.['1h'] ?? 0,
          uvIndex: undefined,
          enregistreA: new Date().toISOString(), // string pour Redux
          previsions,
        } as any));
      }
    } catch (e) {
      console.log('Erreur météo:', e);
    } finally {
      dispatch(setChargementMeteo(false));
    }
  }, []);

  // Charger les alertes depuis Supabase
  const chargerAlertes = useCallback(async () => {
    if (!utilisateur?.id) return;
    const { data } = await supabase
      .from('alertes').select('*')
      .eq('user_id', utilisateur.id)
      .order('created_at', { ascending: false }).limit(5);
    if (data) dispatch(setAlertes(data));
  }, [utilisateur]);

  useEffect(() => {
    chargerDonnees();
    chargerMeteo();
    chargerAlertes();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([chargerDonnees(), chargerMeteo(), chargerAlertes()]);
    setRefreshing(false);
  }, []);

  // Graphique Azote + Humidité sur 7 jours
  const donneesGraphique = React.useMemo(() => {
    const lst = [...lectures].reverse().slice(-7);
    if (lst.length < 2) return null;
    return {
      labels: lst.map(l => format(new Date(l.createdAt), 'EEE', { locale: fr })),
      datasets: [
        { data: lst.map(l => l.azoteN ?? 0), color: () => '#4CAF50', strokeWidth: 2 },
        { data: lst.map(l => l.humiditePct ?? 0), color: () => '#2196F3', strokeWidth: 2 },
      ],
      legend: ['Azote', 'Humidité'],
    };
  }, [lectures]);

  // Couleur fertilité selon classification
  const couleurFert = derniereLecture?.classification === 'fertile' ? '#4CAF50'
    : derniereLecture?.classification === 'pauvre' ? '#F44336' : '#FF9800';

  // KPIs IoT — données réelles depuis lectures_sol Supabase
  const kpis = [
    {
      icone: 'clock-outline', label: 'FERTILITÉ', couleur: couleurFert,
      valeur: derniereLecture?.scoreFertilite ?? '--', unite: '/100',
      sousTitre: derniereLecture?.classification === 'fertile' ? '↑ Sol fertile'
        : derniereLecture?.classification === 'pauvre' ? '↓ Sol pauvre'
        : derniereLecture?.classification === 'moyen' ? '→ Sol moyen' : '',
      route: '/(tabs)/fertilite',
    },
    {
      icone: 'water-outline', label: 'HUMIDITÉ', couleur: '#2196F3',
      valeur: derniereLecture?.humiditePct ?? '--', unite: '%',
      sousTitre: derniereLecture?.humiditePct
        ? derniereLecture.humiditePct >= 60 ? 'Optimal' : 'Faible' : '',
      route: '/(tabs)/irrigation',
    },
    {
      icone: 'thermometer', label: 'TEMPÉRATURE', couleur: '#FF7043',
      valeur: derniereLecture?.temperatureSol ?? '--', unite: '°C',
      sousTitre: '', route: '/(tabs)/fertilite',
    },
    {
      icone: 'alert-outline', label: 'ALERTES', couleur: '#FB8C00',
      valeur: alertes.filter(a => !a.lue).length || '--', unite: '',
      sousTitre: alertes.filter(a => !a.lue).length > 0 ? 'Non lues' : '',
      route: '/(tabs)/fertilite',
    },
    {
      icone: 'alpha-n-circle-outline', label: 'AZOTE (N)', couleur: '#4CAF50',
      valeur: derniereLecture?.azoteN ?? '--', unite: ' mg/kg',
      sousTitre: 'NPK', route: '/(tabs)/fertilite',
    },
    {
      icone: 'alpha-p-circle-outline', label: 'PHOSPHORE (P)', couleur: '#FF9800',
      valeur: derniereLecture?.phosphoreP ?? '--', unite: ' mg/kg',
      sousTitre: 'NPK', route: '/(tabs)/fertilite',
    },
    {
      icone: 'alpha-k-circle-outline', label: 'POTASSIUM (K)', couleur: '#9C27B0',
      valeur: derniereLecture?.potassiumK ?? '--', unite: ' mg/kg',
      sousTitre: 'NPK', route: '/(tabs)/fertilite',
    },
    {
      icone: 'ph', label: 'pH SOL', couleur: '#7B1FA2',
      valeur: derniereLecture?.ph ?? '--', unite: '',
      sousTitre: derniereLecture?.ph
        ? derniereLecture.ph < 6 ? 'Acide'
          : derniereLecture.ph > 7.5 ? 'Basique' : 'Neutre' : '',
      route: '/(tabs)/fertilite',
    },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: '#F5F5F5' }}>
      <BanniereOffline />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[Colors.vert[800]]}
          />
        }
      >
        {/* ── En-tête avec dégradé glassmorphism ── */}
        <LinearGradient
          colors={['#0A2342', '#1B5E20', '#0D47A1']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.entete}
        >
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={styles.salutation}>{salut}, {prenom}</Text>
              <Text style={{ fontSize: 16 }}>🌿</Text>
            </View>
            {parcelleActive && (
              <Text style={styles.nomParcelle}>{parcelleActive.nom}</Text>
            )}
          </View>
          {/* Badge En ligne */}
          <View style={styles.enLigneBadge}>
            <View style={styles.pointVert} />
            <Text style={styles.enLigneText}>En ligne</Text>
          </View>
        </LinearGradient>

        {/* ── Sélecteur parcelles ── */}
        {parcelles.length > 0 && (
          <LinearGradient
            colors={['#0A2342', '#1B5E20', '#0D47A1']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ paddingBottom: 14 }}
              contentContainerStyle={{ paddingHorizontal: Spacing.base, gap: 8 }}
            >
              {parcelles.map(p => (
                <TouchableOpacity
                  key={p.id}
                  style={[
                    styles.chipParcelle,
                    parcelleActive?.id === p.id && styles.chipParcelleActive,
                  ]}
                  onPress={() => dispatch(setParcelleActive(p))}
                >
                  <Text style={[
                    styles.chipTexte,
                    parcelleActive?.id === p.id && { color: '#1B5E20' },
                  ]}>
                    {p.nom}
                  </Text>
                </TouchableOpacity>
              ))}
              {/* Bouton ajouter parcelle */}
              <TouchableOpacity
                style={styles.chipAjouter}
                onPress={() => setModalParcelle(true)}
              >
                <MaterialCommunityIcons name="plus" size={16} color="#fff" />
              </TouchableOpacity>
            </ScrollView>
          </LinearGradient>
        )}

        {/* ── Météo ── */}
        <View style={styles.section}>
          <CarteMeteo meteo={meteo} />
        </View>

        {/* ── KPIs 2x4 — données IoT ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitre}>Données capteurs IoT</Text>
          <View style={styles.kpiGrid}>
            {kpis.map(k => (
              <CarteKPI
                key={k.label} {...k}
                onPress={() => router.push(k.route as any)}
              />
            ))}
          </View>
        </View>

        {/* ── Graphique évolution ── */}
        {donneesGraphique && (
          <View style={styles.section}>
            <View style={styles.sectionEntete}>
              <Text style={styles.sectionTitre}>Évolution des paramètres</Text>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                <TouchableOpacity style={styles.btnPeriodeActif}>
                  <Text style={styles.btnPeriodeActifText}>7j</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.btnPeriode}>
                  <Text style={styles.btnPeriodeText}>30j</Text>
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.carteBlanche}>
              <LineChart
                data={donneesGraphique}
                width={SW - Spacing.base * 2 - 32}
                height={180}
                chartConfig={{
                  backgroundColor: '#fff',
                  backgroundGradientFrom: '#fff',
                  backgroundGradientTo: '#fff',
                  decimalPlaces: 0,
                  color: (opacity = 1, index) =>
                    index === 0
                      ? `rgba(76,175,80,${opacity})`
                      : `rgba(33,150,243,${opacity})`,
                  labelColor: () => '#9E9E9E',
                  propsForDots: { r: '3' },
                  strokeWidth: 2,
                }}
                bezier
                style={{ borderRadius: 8, marginLeft: -16 }}
                legend={donneesGraphique.legend}
              />
            </View>
          </View>
        )}

        {/* ── Alertes intelligentes ── */}
        {alertes.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitre}>Alertes intelligentes</Text>
            <View style={styles.carteBlanche}>
              {alertes.slice(0, 4).map(a => (
                <CarteAlerte
                  key={a.id} alerte={a}
                  onPress={() => dispatch(marquerLue(a.id))}
                />
              ))}
            </View>
          </View>
        )}

        {/* ── Accès rapide ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitre}>Accès rapide</Text>
          <View style={styles.accesGrid}>
            {[
              { icone: 'sprout', label: 'Fertilité', route: '/(tabs)/fertilite', couleur: '#4CAF50' },
              { icone: 'magnify', label: 'Diagnostic', route: '/(tabs)/diagnostic', couleur: '#2196F3' },
              { icone: 'water', label: 'Irrigation', route: '/(tabs)/irrigation', couleur: '#03A9F4' },
            ].map(item => (
              <TouchableOpacity
                key={item.route}
                style={styles.accesBtn}
                onPress={() => router.push(item.route as any)}
              >
                <View style={[styles.accesIcone, { backgroundColor: item.couleur + '18' }]}>
                  <MaterialCommunityIcons name={item.icone as any} size={30} color={item.couleur} />
                </View>
                <Text style={styles.accesBtnLabel}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>

      <ModalCreerParcelle
        visible={modalParcelle}
        onFermer={() => setModalParcelle(false)}
      />
    </View>
  );
}

// ================================================================
// STYLES
// ================================================================
const CARD_W = (SW - Spacing.base * 2 - 10) / 2;

const styles = StyleSheet.create({
  // En-tête dégradé
  entete: {
    paddingTop: 54, paddingBottom: 16,
    paddingHorizontal: Spacing.base,
    flexDirection: 'row', alignItems: 'center',
  },
  salutation: { fontSize: 14, color: 'rgba(255,255,255,0.85)' },
  nomParcelle: { fontSize: 22, fontWeight: '700', color: '#fff', marginTop: 2 },

  // Badge En ligne
  enLigneBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  pointVert: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#69F0AE' },
  enLigneText: { fontSize: 12, color: '#fff', fontWeight: '500' },

  // Chips parcelles
  chipParcelle: {
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
  },
  chipParcelleActive: {
    backgroundColor: '#fff',
  },
  chipTexte: { fontSize: 13, color: '#fff', fontWeight: '500' },
  chipAjouter: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)',
  },

  // Sections
  section: { paddingHorizontal: Spacing.base, marginTop: 16 },
  sectionEntete: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 10,
  },
  sectionTitre: { fontSize: 15, fontWeight: '700', color: '#212121', marginBottom: 10 },
  carteBlanche: { backgroundColor: '#fff', borderRadius: 14, padding: 16, ...Shadows.sm },

  // Carte météo
  carteMeteo: {
    backgroundColor: '#1565C0', borderRadius: 14,
    padding: 18, flexDirection: 'row',
    alignItems: 'center', ...Shadows.md,
  },
  meteoIndispo: { color: 'rgba(255,255,255,0.6)', fontSize: 13, marginTop: 8 },
  meteoTemp: { fontSize: 48, fontWeight: '700', color: '#fff' },
  meteoDesc: { fontSize: 14, color: 'rgba(255,255,255,0.9)', textTransform: 'capitalize' },
  meteoVille: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  meteoDetail: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 6 },
  previsions: { flexDirection: 'row', gap: 14, marginTop: 12 },
  previsionItem: { flexDirection: 'row', gap: 4 },
  previsionJour: { fontSize: 12, color: 'rgba(255,255,255,0.75)' },
  previsionTemp: { fontSize: 12, color: '#fff' },

  // KPIs
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  carteKPI: {
    backgroundColor: '#fff', borderRadius: 14,
    padding: 14, width: CARD_W, ...Shadows.sm,
  },
  kpiEntete: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  kpiLabel: { fontSize: 11, color: '#9E9E9E', fontWeight: '600', letterSpacing: 0.5 },
  kpiDiviseur: { height: 2, width: 24, borderRadius: 2, marginBottom: 8 },
  kpiValeur: { fontSize: 26, fontWeight: '700', color: '#212121' },
  kpiUnite: { fontSize: 13, color: '#9E9E9E', fontWeight: '400' },
  kpiSousTitre: { fontSize: 11, fontWeight: '500', marginTop: 4 },

  // Boutons période graphique
  btnPeriodeActif: {
    paddingHorizontal: 12, paddingVertical: 4,
    borderRadius: 8, backgroundColor: Colors.vert[800],
  },
  btnPeriodeActifText: { fontSize: 12, color: '#fff', fontWeight: '600' },
  btnPeriode: {
    paddingHorizontal: 12, paddingVertical: 4,
    borderRadius: 8, backgroundColor: '#EEEEEE',
  },
  btnPeriodeText: { fontSize: 12, color: '#757575', fontWeight: '600' },

  // Alertes
  carteAlerte: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10,
    paddingVertical: 10, borderBottomWidth: 0.5, borderBottomColor: '#F0F0F0',
  },
  alertePastille: { width: 8, height: 8, borderRadius: 4, marginTop: 4 },
  alerteTitre: { fontSize: 13, fontWeight: '600' },
  alerteMessage: { fontSize: 12, color: '#616161', marginTop: 2 },
  alerteDate: { fontSize: 11, color: '#9E9E9E', marginTop: 3 },
  pointNonLu: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.vert[700], marginTop: 4 },

  // Accès rapide
  accesGrid: { flexDirection: 'row', gap: 10 },
  accesBtn: {
    flex: 1, backgroundColor: '#fff', borderRadius: 14,
    padding: 14, alignItems: 'center', ...Shadows.sm,
  },
  accesIcone: {
    width: 54, height: 54, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', marginBottom: 8,
  },
  accesBtnLabel: { fontSize: 12, color: '#212121', fontWeight: '500' },
});