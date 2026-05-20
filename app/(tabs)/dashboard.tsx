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
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { RootState, AppDispatch } from '../../src/presentation/store';
import { chargerParcelles, setParcelleActive } from '../../src/presentation/store/slices/parcelleSlice';
import { chargerLectures } from '../../src/presentation/store/slices/fertiliteSlice';
import { setMeteo, setChargementMeteo } from '../../src/presentation/store/slices/meteoSlice';
import { setAlertes, marquerLue } from '../../src/presentation/store/slices/alerteSlice';
import { Colors, Spacing, Shadows } from '../../src/presentation/theme';
import { supabase } from '../../src/lib/supabase';
import ModalCreerParcelle from '../../src/presentation/components/forms/ModalCreerParcelle';
import BanniereOffline from '../../src/presentation/components/common/BanniereOffline';
import * as Location from 'expo-location';

const { width: SW } = Dimensions.get('window');
const CARD_W = (SW - 48 - 12) / 2;

// ================================================================
// CARTE MÉTÉO AMÉLIORÉE
// ================================================================
function CarteMeteo({ meteo }: { meteo: any }) {
  const getIcone = (desc: string) => {
    if (!desc) return 'weather-sunny';
    const d = desc.toLowerCase();
    if (d.includes('pluie') || d.includes('rain')) return 'weather-rainy';
    if (d.includes('nuage') || d.includes('cloud')) return 'weather-partly-cloudy';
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
    <LinearGradient
      colors={['#1565C0', '#0D47A1', '#0A2342']}
      start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      style={styles.carteMeteo}
    >
      {/* Ligne principale */}
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <View style={{ flex: 1 }}>
          <Text style={styles.meteoTemp}>{Math.round(meteo.temperatureC ?? 0)}°C</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
            <MaterialCommunityIcons name={getIcone(meteo.descriptionMeteo) as any} size={16} color="#FFD54F" />
            <Text style={styles.meteoDesc}>{meteo.descriptionMeteo ?? '--'}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }}>
            <MaterialCommunityIcons name="map-marker" size={12} color="rgba(255,255,255,0.6)" />
            <Text style={styles.meteoVille}>{meteo.ville ?? '--'}, Congo-Brazzaville</Text>
          </View>
        </View>
        <MaterialCommunityIcons
          name={getIcone(meteo.descriptionMeteo) as any}
          size={56} color="#FFD54F" style={{ opacity: 0.9 }}
        />
      </View>

      {/* Détails en 3 colonnes */}
      <View style={styles.meteoDetails}>
        <View style={styles.meteoDetailItem}>
          <MaterialCommunityIcons name="water-outline" size={14} color="#64B5F6" />
          <Text style={styles.meteoDetailLabel}>Humidité</Text>
          <Text style={styles.meteoDetailValeur}>{meteo.humiditePct ?? '--'}%</Text>
        </View>
        <View style={styles.meteoDetailSeparateur} />
        <View style={styles.meteoDetailItem}>
          <MaterialCommunityIcons name="weather-windy" size={14} color="#64B5F6" />
          <Text style={styles.meteoDetailLabel}>Vent {meteo.vitesseVentMs ?? '--'} km/h</Text>
        </View>
        <View style={styles.meteoDetailSeparateur} />
        <View style={styles.meteoDetailItem}>
          <MaterialCommunityIcons name="thermometer" size={14} color="#64B5F6" />
          <Text style={styles.meteoDetailLabel}>Ressenti</Text>
          <Text style={styles.meteoDetailValeur}>{Math.round(meteo.temperatureRessenti ?? 0)}°C</Text>
        </View>
      </View>

      {/* Prévisions */}
      {meteo.previsions?.length > 0 && (
        <View style={styles.previsions}>
          {meteo.previsions.map((p: any, i: number) => (
            <View key={i} style={styles.previsionItem}>
              <Text style={[styles.previsionJour, i === 2 && { fontWeight: '700', color: '#fff' }]}>
                {p.jour}
              </Text>
              <Text style={[styles.previsionTemp, i === 2 && { fontWeight: '700' }]}>
                {p.temp}°
              </Text>
            </View>
          ))}
        </View>
      )}
    </LinearGradient>
  );
}

// ================================================================
// CARTE KPI NOUVELLE VERSION
// ================================================================
function CarteKPI({ icone, label, valeur, unite, couleur, sousTitre, tendance, onPress }: {
  icone: string; label: string; valeur: string | number;
  unite?: string; couleur: string; sousTitre?: string;
  tendance?: string; onPress?: () => void;
}) {
  return (
    <TouchableOpacity style={styles.carteKPI} onPress={onPress}>
      {/* Icône + tendance */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <View style={[styles.kpiIconeWrap, { backgroundColor: couleur + '18' }]}>
          <MaterialCommunityIcons name={icone as any} size={20} color={couleur} />
        </View>
        {tendance && (
          <Text style={[styles.kpiTendance, {
            color: tendance.startsWith('+') ? '#4CAF50' : '#FF5252'
          }]}>
            {tendance}
          </Text>
        )}
      </View>

      {/* Valeur grande */}
      <Text style={styles.kpiValeur}>
        {valeur ?? '--'}
        {valeur !== '--' && valeur !== null && valeur !== undefined && unite
          ? <Text style={styles.kpiUnite}>{unite}</Text>
          : null}
      </Text>

      {/* Label */}
      <Text style={styles.kpiLabel}>{label}</Text>

      {/* Sous-titre coloré */}
      {sousTitre ? (
        <Text style={[styles.kpiSousTitre, { color: couleur }]}>{sousTitre}</Text>
      ) : null}

      {/* Barre colorée en bas */}
      <View style={[styles.kpiBarre, { backgroundColor: couleur }]} />
    </TouchableOpacity>
  );
}

// ================================================================
// ÉCRAN PRINCIPAL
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
  const prenom = utilisateur?.nomComplet ?? 'Agriculteur';
  const alertesNonLues = alertes.filter(a => !a.lue).length;

  const chargerDonnees = useCallback(async () => {
    if (!utilisateur?.id) return;
    dispatch(chargerParcelles(utilisateur.id));
  }, [utilisateur]);

  useEffect(() => {
    if (parcelleActive?.id) dispatch(chargerLectures(parcelleActive.id));
  }, [parcelleActive?.id]);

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
          enregistreA: new Date().toISOString(),
          previsions,
        } as any));
      }
    } catch (e) {
      console.log('Erreur météo:', e);
    } finally {
      dispatch(setChargementMeteo(false));
    }
  }, []);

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

  const couleurFert = derniereLecture?.classification === 'fertile' ? '#4CAF50'
    : derniereLecture?.classification === 'pauvre' ? '#F44336' : '#FF9800';

  // Alerte critique (la première non lue)
  const alerteUrgente = alertes.find(a => !a.lue && a.niveau === 'critical')
    ?? alertes.find(a => !a.lue);

  return (
    <View style={{ flex: 1, backgroundColor: '#F0F4F8' }}>
      <BanniereOffline />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.vert[800]]} />
        }
      >
        {/* ── En-tête ── */}
        <LinearGradient
          colors={['#0D1B4B', '#0A3D7C', '#1565C0']}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={styles.entete}
        >
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={styles.salutationTexte}>{salut} 🌿</Text>
            </View>
            <Text style={styles.nomUtilisateur}>{prenom}</Text>
            {parcelleActive && (
              <Text style={styles.nomParcelle}>📍 {parcelleActive.nom}</Text>
            )}
          </View>
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            {/* Badge En ligne */}
            <View style={styles.enLigneBadge}>
              <View style={styles.pointVert} />
              <Text style={styles.enLigneText}>En ligne</Text>
            </View>
            {/* Cloche notifications */}
            <TouchableOpacity style={styles.clocheBadge}>
              <MaterialCommunityIcons name="bell" size={20} color="#fff" />
              {alertesNonLues > 0 && (
                <View style={styles.clocheCompteur}>
                  <Text style={styles.clocheCompteurText}>{alertesNonLues}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* ── Sélecteur parcelles ── */}
        {parcelles.length > 0 && (
          <LinearGradient
            colors={['#0D1B4B', '#0A3D7C']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
          >
            <ScrollView
              horizontal showsHorizontalScrollIndicator={false}
              style={{ paddingBottom: 14 }}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
            >
              {parcelles.map(p => (
                <TouchableOpacity
                  key={p.id}
                  style={[styles.chipParcelle, parcelleActive?.id === p.id && styles.chipParcelleActive]}
                  onPress={() => dispatch(setParcelleActive(p))}
                >
                  <Text style={[styles.chipTexte, parcelleActive?.id === p.id && { color: '#0D47A1' }]}>
                    {p.nom}
                  </Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity style={styles.chipAjouter} onPress={() => setModalParcelle(true)}>
                <MaterialCommunityIcons name="plus" size={16} color="#fff" />
              </TouchableOpacity>
            </ScrollView>
          </LinearGradient>
        )}

        <View style={styles.corps}>

          {/* ── Alerte urgente ── */}
          {alerteUrgente && (
            <TouchableOpacity
              style={styles.alerteUrgente}
              onPress={() => dispatch(marquerLue(alerteUrgente.id))}
            >
              <View style={styles.alerteUrgenteIcone}>
                <MaterialCommunityIcons name="alert-circle" size={22} color="#FF5252" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.alerteUrgenteTitre}>{alerteUrgente.titre}</Text>
                <Text style={styles.alerteUrgenteMessage}>{alerteUrgente.message}</Text>
              </View>
              <Text style={styles.alerteUrgenteVoir}>Voir →</Text>
            </TouchableOpacity>
          )}

          {/* ── Météo ── */}
          <CarteMeteo meteo={meteo} />

          {/* ── KPIs IoT ── */}
          <View style={styles.sectionEntete}>
            <Text style={styles.sectionTitre}>Données capteurs IoT</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/fertilite' as any)}>
              <Text style={styles.sectionLien}>Tout voir →</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.kpiGrid}>
            {/* Humidité */}
            <CarteKPI
              icone="water" label="Humidité sol" couleur="#2196F3"
              valeur={derniereLecture?.humiditePct ?? '--'} unite="%"
              sousTitre={derniereLecture?.humiditePct ? (derniereLecture.humiditePct >= 60 ? 'Stable' : 'Faible') : ''}
              tendance={derniereLecture?.humiditePct ? '+3%' : undefined}
              onPress={() => router.push('/(tabs)/irrigation' as any)}
            />
            {/* Température */}
            <CarteKPI
              icone="thermometer" label="Température" couleur="#FF7043"
              valeur={derniereLecture?.temperatureSol ?? '--'} unite="°C"
              sousTitre={derniereLecture?.temperatureSol ? 'Optimal' : ''}
              tendance={derniereLecture?.temperatureSol ? '+2°' : undefined}
              onPress={() => router.push('/(tabs)/fertilite' as any)}
            />
            {/* Fertilité NPK */}
            <CarteKPI
              icone="sprout" label="Fertilité NPK" couleur={couleurFert}
              valeur={derniereLecture?.scoreFertilite ?? '--'} unite="%"
              sousTitre={derniereLecture?.classification === 'fertile' ? 'Stable'
                : derniereLecture?.classification === 'pauvre' ? 'Critique' : ''}
              onPress={() => router.push('/(tabs)/fertilite' as any)}
            />
            {/* Alertes */}
            <CarteKPI
              icone="flash" label="ALERTES" couleur="#FF5252"
              valeur={alertesNonLues || '--'} unite=""
              sousTitre={alertesNonLues > 0 ? 'Actions requises' : ''}
              onPress={() => router.push('/(tabs)/fertilite' as any)}
            />
            {/* Azote */}
            <CarteKPI
              icone="alpha-n-circle" label="AZOTE (N)" couleur="#4CAF50"
              valeur={derniereLecture?.azoteN ?? '--'} unite="%"
              sousTitre="Niveau optimal"
              onPress={() => router.push('/(tabs)/fertilite' as any)}
            />
            {/* Phosphore */}
            <CarteKPI
              icone="alpha-p-circle" label="PHOSPHORE (P)" couleur="#FF9800"
              valeur={derniereLecture?.phosphoreP ?? '--'} unite="%"
              sousTitre={derniereLecture?.phosphoreP ? 'Légèrement bas' : ''}
              onPress={() => router.push('/(tabs)/fertilite' as any)}
            />
            {/* Potassium */}
            <CarteKPI
              icone="alpha-k-circle" label="POTASSIUM (K)" couleur="#9C27B0"
              valeur={derniereLecture?.potassiumK ?? '--'} unite="%"
              sousTitre={derniereLecture?.potassiumK ? 'Excellent' : ''}
              onPress={() => router.push('/(tabs)/fertilite' as any)}
            />
            {/* pH */}
            <CarteKPI
              icone="ph" label="pH SOL" couleur="#00BCD4"
              valeur={derniereLecture?.ph ?? '--'} unite=""
              sousTitre={derniereLecture?.ph
                ? derniereLecture.ph < 6 ? 'Acide'
                  : derniereLecture.ph > 7.5 ? 'Basique' : 'Neutre' : ''}
              onPress={() => router.push('/(tabs)/fertilite' as any)}
            />
          </View>

          {/* ── Recommandations IA ── */}
          <View style={styles.sectionEntete}>
            <Text style={styles.sectionTitre}>Recommandations IA</Text>
          </View>
          <LinearGradient
            colors={['#0A3D7C', '#1B5E20']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={styles.carteIA}
          >
            <View style={styles.carteIAEntete}>
              <View style={styles.carteIAIcone}>
                <MaterialCommunityIcons name="robot" size={20} color="#fff" />
              </View>
              <Text style={styles.carteIATitre}>Analyse IA</Text>
              <View style={styles.badgeLive}>
                <Text style={styles.badgeLiveText}>LIVE</Text>
              </View>
            </View>
            {[
              { emoji: '🍄', texte: 'Surveiller les signes de mildiou sur les parcelles humides' },
              { emoji: '🌧️', texte: "Réduire l'irrigation si pluie prévue dans les 24h" },
              { emoji: '🌱', texte: 'Fertilisation phosphorée recommandée : 25 kg/ha' },
            ].map((item, i) => (
              <View key={i} style={styles.carteIAItem}>
                <Text style={styles.carteIAEmoji}>{item.emoji}</Text>
                <Text style={styles.carteIATexte}>{item.texte}</Text>
              </View>
            ))}
          </LinearGradient>

          {/* ── Accès rapide ── */}
          <View style={styles.sectionEntete}>
            <Text style={styles.sectionTitre}>Accès rapide</Text>
          </View>
          <View style={styles.accesGrid}>
            {[
              { icone: 'sprout', label: 'Fertilité', route: '/(tabs)/fertilite', couleur: '#4CAF50' },
              { icone: 'magnify-scan', label: 'Diagnostic', route: '/(tabs)/diagnostic', couleur: '#2196F3' },
              { icone: 'water', label: 'Irrigation', route: '/(tabs)/irrigation', couleur: '#00BCD4' },
            ].map(item => (
              <TouchableOpacity
                key={item.route}
                style={styles.accesBtn}
                onPress={() => router.push(item.route as any)}
              >
                <View style={[styles.accesIcone, { backgroundColor: item.couleur + '18' }]}>
                  <MaterialCommunityIcons name={item.icone as any} size={28} color={item.couleur} />
                </View>
                <Text style={styles.accesBtnLabel}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

        </View>
        <View style={{ height: 32 }} />
      </ScrollView>

      <ModalCreerParcelle visible={modalParcelle} onFermer={() => setModalParcelle(false)} />
    </View>
  );
}

// ================================================================
// STYLES
// ================================================================
const styles = StyleSheet.create({
  // En-tête
  entete: {
    paddingTop: 54, paddingBottom: 18,
    paddingHorizontal: 20,
    flexDirection: 'row', alignItems: 'center',
  },
  salutationTexte: { fontSize: 13, color: 'rgba(255,255,255,0.75)' },
  nomUtilisateur: { fontSize: 24, fontWeight: '800', color: '#fff', marginTop: 2 },
  nomParcelle: { fontSize: 12, color: 'rgba(255,255,255,0.6)', marginTop: 3 },
  enLigneBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(105,240,174,0.15)',
    borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5,
    borderWidth: 1, borderColor: 'rgba(105,240,174,0.3)',
  },
  pointVert: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#69F0AE' },
  enLigneText: { fontSize: 12, color: '#69F0AE', fontWeight: '600' },
  clocheBadge: {
    width: 38, height: 38, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  clocheCompteur: {
    position: 'absolute', top: -4, right: -4,
    width: 18, height: 18, borderRadius: 9,
    backgroundColor: '#FF5252',
    alignItems: 'center', justifyContent: 'center',
  },
  clocheCompteurText: { fontSize: 10, color: '#fff', fontWeight: '700' },

  // Chips parcelles
  chipParcelle: {
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  chipParcelleActive: { backgroundColor: '#fff' },
  chipTexte: { fontSize: 13, color: '#fff', fontWeight: '500' },
  chipAjouter: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },

  // Corps
  corps: { paddingHorizontal: 16, paddingTop: 16 },

  // Alerte urgente
  alerteUrgente: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#fff',
    borderRadius: 14, padding: 14, marginBottom: 14,
    borderLeftWidth: 4, borderLeftColor: '#FF5252',
    ...Shadows.sm,
  },
  alerteUrgenteIcone: {
    width: 40, height: 40, borderRadius: 10,
    backgroundColor: 'rgba(255,82,82,0.1)',
    alignItems: 'center', justifyContent: 'center',
  },
  alerteUrgenteTitre: { fontSize: 14, fontWeight: '700', color: '#FF5252' },
  alerteUrgenteMessage: { fontSize: 12, color: '#616161', marginTop: 2 },
  alerteUrgenteVoir: { fontSize: 13, color: '#FF5252', fontWeight: '600' },

  // Météo
  carteMeteo: {
    borderRadius: 16, padding: 18, marginBottom: 16,
    ...Shadows.md,
  },
  meteoIndispo: { color: 'rgba(255,255,255,0.6)', fontSize: 13, marginTop: 8 },
  meteoTemp: { fontSize: 52, fontWeight: '700', color: '#fff', lineHeight: 58 },
  meteoDesc: { fontSize: 14, color: 'rgba(255,255,255,0.9)', textTransform: 'capitalize' },
  meteoVille: { fontSize: 12, color: 'rgba(255,255,255,0.6)' },
  meteoDetails: {
    flexDirection: 'row', alignItems: 'center',
    marginTop: 14, paddingTop: 14,
    borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)',
  },
  meteoDetailItem: { flex: 1, alignItems: 'center', gap: 3 },
  meteoDetailLabel: { fontSize: 11, color: 'rgba(255,255,255,0.65)', textAlign: 'center' },
  meteoDetailValeur: { fontSize: 13, color: '#fff', fontWeight: '600' },
  meteoDetailSeparateur: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.15)' },
  previsions: {
    flexDirection: 'row', gap: 0,
    marginTop: 12, justifyContent: 'space-between',
  },
  previsionItem: { alignItems: 'center', gap: 3 },
  previsionJour: { fontSize: 11, color: 'rgba(255,255,255,0.65)' },
  previsionTemp: { fontSize: 13, color: '#fff' },

  // Section
  sectionEntete: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 12, marginTop: 4,
  },
  sectionTitre: { fontSize: 16, fontWeight: '700', color: '#1A1A2E' },
  sectionLien: { fontSize: 13, color: '#1976D2', fontWeight: '600' },

  // KPIs
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 20 },
  carteKPI: {
    backgroundColor: '#fff', borderRadius: 14,
    padding: 14, width: CARD_W,
    ...Shadows.sm, overflow: 'hidden',
  },
  kpiIconeWrap: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  kpiTendance: { fontSize: 12, fontWeight: '700' },
  kpiValeur: { fontSize: 30, fontWeight: '800', color: '#1A1A2E', marginTop: 4 },
  kpiUnite: { fontSize: 14, color: '#9E9E9E', fontWeight: '400' },
  kpiLabel: { fontSize: 12, color: '#9E9E9E', marginTop: 2, fontWeight: '500' },
  kpiSousTitre: { fontSize: 11, fontWeight: '600', marginTop: 4 },
  kpiBarre: { height: 3, borderRadius: 2, marginTop: 10, width: '100%', opacity: 0.7 },

  // Carte IA
  carteIA: {
    borderRadius: 16, padding: 18, marginBottom: 20,
    ...Shadows.md,
  },
  carteIAEntete: {
    flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14,
  },
  carteIAIcone: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  carteIATitre: { fontSize: 15, fontWeight: '700', color: '#fff', flex: 1 },
  badgeLive: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)',
  },
  badgeLiveText: { fontSize: 11, color: '#fff', fontWeight: '700', letterSpacing: 1 },
  carteIAItem: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10,
    marginBottom: 10,
  },
  carteIAEmoji: { fontSize: 16, marginTop: 1 },
  carteIATexte: { flex: 1, fontSize: 14, color: 'rgba(255,255,255,0.9)', lineHeight: 20 },

  // Accès rapide
  accesGrid: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  accesBtn: {
    flex: 1, backgroundColor: '#fff', borderRadius: 14,
    padding: 14, alignItems: 'center', ...Shadows.sm,
  },
  accesIcone: {
    width: 52, height: 52, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', marginBottom: 8,
  },
  accesBtnLabel: { fontSize: 12, color: '#1A1A2E', fontWeight: '600' },
});