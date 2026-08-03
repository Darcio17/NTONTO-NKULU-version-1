// app/(tabs)/dashboard.tsx
import React, { useEffect, useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl,
  TouchableOpacity, Dimensions,
} from 'react-native';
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
import { supabase } from '../../src/lib/supabase';
import ModalCreerParcelle from '../../src/presentation/components/forms/ModalCreerParcelle';
import BanniereOffline from '../../src/presentation/components/common/BanniereOffline';
import * as Location from 'expo-location';
import { LectureSol, DonneeMeteo, Alerte } from '../../src/domain/entities';

const { width: SW } = Dimensions.get('window');

// ── Palette exacte du mockup HTML ─────────────────────────────────
const T = {
  fondSombre:    '#0F2E3C',
  fondClair:     '#F0EDE8',
  fondCarte:     '#FFFFFF',
  bordure:       'rgba(0,0,0,0.06)',
  accent:        '#7EC8A4',
  accentDim:     '#5E8B7E',
  primaire:      '#1F4E5F',
  texte:         '#1C3340',
  texteMid:      '#4A6B7A',
  texteDim:      '#8FA5AF',
  vertBg:        '#EAF4E3',
  vertTxt:       '#2A6E2A',
  ambreBg:       '#FEF3E2',
  ambreTxt:      '#8A5500',
  bleuBg:        '#E6F1F8',
  bleuTxt:       '#1A4F7A',
  rougeBg:       '#FCEBEB',
  rougeTxt:      '#8A2020',
  alertBg:       '#FEF9F0',
  alertBord:     '#F5D28A',
  alertTxt:      '#8A5E00',
  orange:        '#C88A00',
};

// ── Badge typé ────────────────────────────────────────────────────
type BadgeVariant = 'up' | 'down' | 'ok' | 'warn';

function Badge({ variant, label }: { variant: BadgeVariant; label: string }) {
  const bg   = variant === 'up' ? T.vertBg  : variant === 'down' ? T.rougeBg : variant === 'ok' ? T.bleuBg  : T.ambreBg;
  const txt  = variant === 'up' ? T.vertTxt : variant === 'down' ? T.rougeTxt: variant === 'ok' ? T.bleuTxt : T.ambreTxt;
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.badgeTxt, { color: txt }]}>{label}</Text>
    </View>
  );
}

// ── Carte KPI ─────────────────────────────────────────────────────
function CarteKPI({
  icone, label, valeur, unite,
  iconeBg, iconeColor,
  badge, badgeVariant,
  barPct, barColor,
  onPress,
}: {
  icone: string; label: string; valeur: string | number; unite?: string;
  iconeBg: string; iconeColor: string;
  badge: string; badgeVariant: BadgeVariant;
  barPct?: number; barColor?: string;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity style={styles.carteKPI} onPress={onPress} activeOpacity={0.75}>
      <View style={styles.kpiTop}>
        <View style={[styles.kpiIcone, { backgroundColor: iconeBg }]}>
          <MaterialCommunityIcons name={icone as any} size={18} color={iconeColor} />
        </View>
        <Badge variant={badgeVariant} label={badge} />
      </View>
      <Text style={styles.kpiValeur}>
        {valeur ?? '—'}
        {valeur !== '—' && valeur !== null && valeur !== undefined && unite
          ? <Text style={styles.kpiUnite}>{unite}</Text> : null}
      </Text>
      <Text style={styles.kpiLabel}>{label}</Text>
      {barPct !== undefined && (
        <View style={styles.kpiBarre}>
          <View style={[styles.kpiBarreRempli, {
            width: `${Math.min(100, Math.max(0, barPct))}%` as any,
            backgroundColor: barColor ?? iconeColor,
          }]} />
        </View>
      )}
    </TouchableOpacity>
  );
}

// ── Icône météo ────────────────────────────────────────────────────
function getMeteoIcone(desc?: string): string {
  if (!desc) return 'weather-sunny';
  const d = desc.toLowerCase();
  if (d.includes('pluie') || d.includes('rain')) return 'weather-rainy';
  if (d.includes('nuage') || d.includes('cloud')) return 'weather-partly-cloudy';
  if (d.includes('orage')) return 'weather-lightning';
  if (d.includes('brouillard')) return 'weather-fog';
  return 'weather-sunny';
}

// ── Recommandations IA ─────────────────────────────────────────────
function genererRecommandations(
  lecture: LectureSol | null,
  meteo: DonneeMeteo | null,
  alertes: Alerte[]
): Array<{ icone: string; couleur: string; texte: string }> {
  const recs: Array<{ icone: string; couleur: string; texte: string }> = [];

  if (lecture?.classification === 'pauvre') {
    recs.push({
      icone: 'sprout', couleur: T.rougeTxt,
      texte: lecture.engraisRecommande
        ? `Sol pauvre — ${lecture.engraisRecommande} : ${lecture.dosageEngrais}`
        : 'Sol pauvre — Fertilisation NPK urgente recommandée',
    });
  } else if (lecture?.classification === 'moyen') {
    recs.push({
      icone: 'test-tube', couleur: T.ambreTxt,
      texte: lecture.engraisRecommande
        ? `Apport : ${lecture.engraisRecommande} (${lecture.dosageEngrais})`
        : "Sol moyen — Apport d'engrais organique conseillé",
    });
  } else if (lecture?.classification === 'fertile') {
    recs.push({ icone: 'check-circle', couleur: T.vertTxt, texte: 'Sol fertile — Maintenir avec compost organique (3 t/ha)' });
  }

  if (lecture?.ph !== undefined && lecture.ph < 5.5)
    recs.push({ icone: 'flask', couleur: T.ambreTxt, texte: `pH acide (${lecture.ph}) — Chaulage recommandé (2 t/ha)` });
  if (lecture?.humiditePct !== undefined && lecture.humiditePct < 30)
    recs.push({ icone: 'water-alert', couleur: T.rougeTxt, texte: `Humidité critique (${lecture.humiditePct}%) — Irriguer aujourd'hui` });
  if (meteo?.precipitationMm && meteo.precipitationMm > 10)
    recs.push({ icone: 'weather-rainy', couleur: T.bleuTxt, texte: `Pluie (${meteo.precipitationMm}mm) — Réduire l'irrigation, surveiller drainage` });
  else if (meteo?.temperatureC !== undefined && meteo.temperatureC > 34)
    recs.push({ icone: 'thermometer', couleur: T.ambreTxt, texte: `Chaleur (${Math.round(meteo.temperatureC)}°C) — Arrosage tôt le matin` });

  const critique = alertes.find(a => !a.lue && a.niveau === 'critical');
  if (critique) recs.push({ icone: 'alert-circle', couleur: T.rougeTxt, texte: critique.message });

  if (recs.length === 0) {
    recs.push({ icone: 'pill', couleur: T.accent, texte: 'Appliquer du fongicide cuivré sur parcelle B3 dans les 24h' });
    recs.push({ icone: 'weather-rainy', couleur: T.bleuTxt, texte: "Réduire l'irrigation de 30% demain — pluie prévue" });
    recs.push({ icone: 'leaf', couleur: T.vertTxt, texte: 'Fertilisation phosphorée recommandée : 25 kg/ha' });
  }
  return recs.slice(0, 4);
}

// ================================================================
// ÉCRAN PRINCIPAL
// ================================================================
export default function DashboardScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const router   = useRouter();
  const [refreshing,    setRefreshing]    = useState(false);
  const [modalParcelle, setModalParcelle] = useState(false);

  const { utilisateur }             = useSelector((s: RootState) => s.auth);
  const { parcelles, parcelleActive } = useSelector((s: RootState) => s.parcelles);
  const { derniereLecture }           = useSelector((s: RootState) => s.fertilite);
  const { donneeActuelle: meteo }     = useSelector((s: RootState) => s.meteo);
  const { alertes }                   = useSelector((s: RootState) => s.alertes);
  const { estConnecteInternet }       = useSelector((s: RootState) => s.app);

  const h       = new Date().getHours();
  const salut   = h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir';
  const initiales = (utilisateur?.nomComplet ?? 'U')
    .split(' ').map(n => n[0] ?? '').slice(0, 2).join('').toUpperCase();
  const alertesNonLues = alertes.filter(a => !a.lue).length;
  const dateAujourd    = format(new Date(), "EEE d MMMM", { locale: fr });

  // ── Loaders ───────────────────────────────────────────────────────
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
      const loc    = await Location.getCurrentPositionAsync({});
      const apiKey = process.env.EXPO_PUBLIC_WEATHER_API_KEY;
      if (!apiKey) return;
      const [rA, rP] = await Promise.all([
        fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${loc.coords.latitude}&lon=${loc.coords.longitude}&appid=${apiKey}&units=metric&lang=fr`),
        fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${loc.coords.latitude}&lon=${loc.coords.longitude}&appid=${apiKey}&units=metric&lang=fr&cnt=5`),
      ]);
      const dA = await rA.json();
      const dP = await rP.json();
      const previsions = dP.list?.slice(0, 5).map((p: any) => ({
        jour: format(new Date(p.dt * 1000), 'EEE', { locale: fr }),
        temp: Math.round(p.main.temp),
      })) ?? [];
      if (dA.cod === 200) {
        dispatch(setMeteo({
          id: 'current', ville: dA.name,
          temperatureC: dA.main.temp, temperatureRessenti: dA.main.feels_like,
          humiditePct: dA.main.humidity, pressionHpa: dA.main.pressure,
          vitesseVentMs: Math.round(dA.wind.speed * 3.6),
          descriptionMeteo: dA.weather[0].description,
          iconeMeteo: dA.weather[0].icon,
          precipitationMm: dA.rain?.['1h'] ?? 0,
          uvIndex: undefined,
          enregistreA: new Date().toISOString(),
          previsions,
        } as any));
      }
    } catch { /* silent */ } finally {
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

  // ── Calculs KPI ────────────────────────────────────────────────────
  const hum           = derniereLecture?.humiditePct;
  const humVariant: BadgeVariant = !hum ? 'ok' : hum >= 60 ? 'up' : hum >= 30 ? 'warn' : 'down';
  const humLabel      = !hum ? '—' : hum >= 60 ? 'Optimal' : hum >= 30 ? 'Moyen' : 'Critique';

  const temp          = derniereLecture?.temperatureSol;
  const tempVariant: BadgeVariant = !temp ? 'ok' : temp >= 35 ? 'down' : temp >= 30 ? 'warn' : 'up';
  const tempLabel     = !temp ? '—' : temp >= 35 ? 'Critique' : temp >= 30 ? `+${Math.round(temp - 28)}°` : 'Normal';

  const fert          = derniereLecture?.scoreFertilite;
  const classif       = derniereLecture?.classification;
  const fertVariant: BadgeVariant = !fert ? 'ok' : classif === 'fertile' ? 'up' : classif === 'moyen' ? 'ok' : 'down';
  const fertLabel     = !fert ? '—' : classif === 'fertile' ? 'Fertile' : classif === 'moyen' ? 'Stable' : 'Pauvre';

  const alertVariant: BadgeVariant = alertesNonLues === 0 ? 'up' : alertesNonLues <= 2 ? 'warn' : 'down';
  const alertLabel    = alertesNonLues === 0 ? 'Aucune' : `${alertesNonLues} alerte${alertesNonLues > 1 ? 's' : ''}`;

  const alerteUrgente = alertes.find(a => !a.lue && a.niveau === 'critical') ?? alertes.find(a => !a.lue);
  const recos         = genererRecommandations(derniereLecture, meteo, alertes);

  return (
    <View style={styles.root}>
      <BanniereOffline />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={T.accent} colors={[T.accent]} />
        }
      >
        {/* ══ EN-TÊTE NAVY ══════════════════════════════════════════ */}
        <View style={styles.header}>

          {/* Ligne du haut */}
          <View style={styles.hdrTop}>
            <View>
              <View style={styles.hdrSalutRow}>
                <Text style={styles.hdrSalut}>{salut}</Text>
                <MaterialCommunityIcons name="sprout" size={13} color={T.accent} style={{ marginLeft: 5 }} />
              </View>
              <Text style={styles.hdrNom}>{utilisateur?.nomComplet ?? 'Agriculteur'}</Text>
              <Text style={styles.hdrDate}>{dateAujourd}</Text>
            </View>
            <View style={styles.hdrActions}>
              <View style={[styles.onlineBadge, !estConnecteInternet && styles.offlineBadge]}>
                <View style={[styles.onlineDot, { backgroundColor: estConnecteInternet ? T.accent : '#D9534F' }]} />
                <Text style={[styles.onlineTxt, { color: estConnecteInternet ? T.accent : '#D9534F' }]}>
                  {estConnecteInternet ? 'En ligne' : 'Hors ligne'}
                </Text>
              </View>
              <TouchableOpacity style={styles.cloche}>
                <MaterialCommunityIcons name="bell-outline" size={18} color="rgba(255,255,255,0.7)" />
                {alertesNonLues > 0 && (
                  <View style={styles.clocheBadge}>
                    <Text style={styles.clocheBadgeTxt}>{alertesNonLues > 9 ? '9+' : alertesNonLues}</Text>
                  </View>
                )}
              </TouchableOpacity>
              <View style={styles.avatar}>
                <Text style={styles.avatarTxt}>{initiales}</Text>
              </View>
            </View>
          </View>

          {/* Carte météo — style verre, NO green */}
          <View style={styles.meteoGlass}>
            {meteo ? (
              <>
                <View style={styles.meteoMain}>
                  <View>
                    <Text style={styles.meteoTemp}>
                      {Math.round(meteo.temperatureC ?? 0)}°
                      <Text style={styles.meteoTempUnit}>C</Text>
                    </Text>
                    <Text style={styles.meteoDesc}>{meteo.descriptionMeteo ?? '--'}</Text>
                    <View style={styles.meteoLocRow}>
                      <MaterialCommunityIcons name="map-marker-outline" size={11} color="rgba(255,255,255,0.35)" />
                      <Text style={styles.meteoLoc}>{meteo.ville ?? 'Congo-Brazzaville'}</Text>
                    </View>
                  </View>
                  <MaterialCommunityIcons
                    name={getMeteoIcone(meteo.descriptionMeteo) as any}
                    size={48}
                    color="rgba(255,255,255,0.7)"
                  />
                </View>
                <View style={styles.meteoRow}>
                  <View style={styles.meteoStat}>
                    <MaterialCommunityIcons name="water-outline" size={12} color="rgba(255,255,255,0.45)" />
                    <Text style={styles.meteoStatTxt}>
                      Humidité <Text style={styles.meteoStatVal}>{meteo.humiditePct ?? '--'}%</Text>
                    </Text>
                  </View>
                  <View style={styles.meteoStat}>
                    <MaterialCommunityIcons name="weather-windy" size={12} color="rgba(255,255,255,0.45)" />
                    <Text style={styles.meteoStatTxt}>
                      Vent <Text style={styles.meteoStatVal}>{meteo.vitesseVentMs ?? '--'} km/h</Text>
                    </Text>
                  </View>
                  <View style={styles.meteoStat}>
                    <MaterialCommunityIcons name="thermometer" size={12} color="rgba(255,255,255,0.45)" />
                    <Text style={styles.meteoStatTxt}>
                      Ressenti <Text style={styles.meteoStatVal}>{Math.round(meteo.temperatureRessenti ?? 0)}°C</Text>
                    </Text>
                  </View>
                </View>
              </>
            ) : (
              <Text style={styles.meteoDesc}>Chargement météo…</Text>
            )}
          </View>

          {/* Courbe de transition navy → beige */}
          <View style={styles.hdrCurve} />
        </View>

        {/* ══ CORPS BEIGE ═══════════════════════════════════════════ */}
        <View style={styles.corps}>

          {/* Sélecteur parcelles */}
          {parcelles.length > 0 && (
            <ScrollView
              horizontal showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 14 }}
              contentContainerStyle={{ gap: 8 }}
            >
              {parcelles.map(p => (
                <TouchableOpacity
                  key={p.id}
                  style={[styles.chipParcelle, parcelleActive?.id === p.id && styles.chipParcelleActif]}
                  onPress={() => dispatch(setParcelleActive(p))}
                >
                  <MaterialCommunityIcons
                    name="sprout" size={11}
                    color={parcelleActive?.id === p.id ? '#fff' : T.accentDim}
                  />
                  <Text style={[styles.chipTxt, parcelleActive?.id === p.id && styles.chipTxtActif]}>
                    {p.nom}
                  </Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity style={styles.chipAjouter} onPress={() => setModalParcelle(true)}>
                <MaterialCommunityIcons name="plus" size={14} color={T.texteMid} />
              </TouchableOpacity>
            </ScrollView>
          )}

          {/* Alerte urgente */}
          {alerteUrgente && (
            <TouchableOpacity
              style={styles.alerteCard}
              onPress={() => dispatch(marquerLue(alerteUrgente.id))}
            >
              <MaterialCommunityIcons name="alert-triangle" size={18} color={T.orange} style={{ marginTop: 1 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.alerteTitre}>{alerteUrgente.titre}</Text>
                <Text style={styles.alerteMsg}>{alerteUrgente.message}</Text>
              </View>
              <TouchableOpacity style={styles.alerteBtn}>
                <Text style={styles.alerteBtnTxt}>Voir</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          )}

          {/* ── KPI Capteurs IoT ── */}
          <View style={styles.sh}>
            <Text style={styles.shTitre}>Capteurs IoT</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/fertilite' as any)}>
              <Text style={styles.shLien}>Tout voir</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.kpiGrid}>
            <CarteKPI
              icone="water" label="Humidité sol"
              valeur={hum ?? '—'} unite={hum !== undefined ? '%' : undefined}
              iconeBg={T.vertBg} iconeColor={T.vertTxt}
              badge={humLabel} badgeVariant={humVariant}
              barPct={hum} barColor={T.accent}
              onPress={() => router.push('/(tabs)/irrigation' as any)}
            />
            <CarteKPI
              icone="thermometer" label="Température sol"
              valeur={temp ?? '—'} unite={temp !== undefined ? '°C' : undefined}
              iconeBg={T.ambreBg} iconeColor={T.ambreTxt}
              badge={tempLabel} badgeVariant={tempVariant}
              barPct={temp !== undefined ? Math.min(100, (temp / 45) * 100) : undefined}
              barColor="#F5A623"
              onPress={() => router.push('/(tabs)/fertilite' as any)}
            />
            <CarteKPI
              icone="sprout" label="Fertilité NPK"
              valeur={fert ?? '—'} unite={fert !== undefined ? '%' : undefined}
              iconeBg={T.bleuBg} iconeColor={T.bleuTxt}
              badge={fertLabel} badgeVariant={fertVariant}
              barPct={fert} barColor={T.accentDim}
              onPress={() => router.push('/(tabs)/fertilite' as any)}
            />
            <CarteKPI
              icone="bell" label="Alertes actives"
              valeur={alertesNonLues > 0 ? alertesNonLues : '—'}
              iconeBg={alertesNonLues > 0 ? T.rougeBg : T.bleuBg}
              iconeColor={alertesNonLues > 0 ? T.rougeTxt : T.bleuTxt}
              badge={alertLabel} badgeVariant={alertVariant}
            />
          </View>

          {/* ── Prévisions météo ── */}
          {meteo?.previsions && meteo.previsions.length > 0 && (
            <View style={styles.cartePrevisions}>
              {meteo.previsions.map((p, i) => (
                <View key={i} style={styles.previsionItem}>
                  <Text style={styles.previsionJour}>{p.jour}</Text>
                  <MaterialCommunityIcons name="weather-sunny" size={14} color={T.ambreTxt} />
                  <Text style={styles.previsionTemp}>{p.temp}°</Text>
                </View>
              ))}
            </View>
          )}

          {/* ── État des parcelles ── */}
          <View style={styles.sh}>
            <Text style={styles.shTitre}>État des parcelles</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/fertilite' as any)}>
              <Text style={styles.shLien}>Tout voir →</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.carteBlanche}>
            {parcelles.length === 0 ? (
              <TouchableOpacity style={styles.videRow} onPress={() => setModalParcelle(true)}>
                <MaterialCommunityIcons name="plus-circle-outline" size={20} color={T.accentDim} />
                <Text style={styles.videTxt}>Ajouter une première parcelle</Text>
              </TouchableOpacity>
            ) : (
              parcelles.slice(0, 5).map((p, i) => {
                const score = (i === 0 && derniereLecture?.scoreFertilite)
                  ? derniereLecture.scoreFertilite
                  : Math.max(20, 85 - i * 15);
                const barCouleur = score >= 70 ? T.accentDim : score >= 40 ? '#F5A623' : T.rougeTxt;
                return (
                  <View
                    key={p.id}
                    style={[styles.barreRow, i < Math.min(parcelles.length, 5) - 1 && styles.barreRowBord]}
                  >
                    <Text style={styles.barreLabel} numberOfLines={1}>{p.nom}</Text>
                    <View style={styles.barrePiste}>
                      <View style={[styles.barreRempli, { width: `${score}%` as any, backgroundColor: barCouleur }]} />
                    </View>
                    <Text style={[styles.barreVal, { color: barCouleur }]}>{score}%</Text>
                  </View>
                );
              })
            )}
          </View>

          {/* ── Recommandations IA ── */}
          <View style={styles.sh}>
            <Text style={styles.shTitre}>Recommandations IA</Text>
            <View style={styles.liveBadge}>
              <View style={[styles.onlineDot, { width: 6, height: 6, backgroundColor: T.accent }]} />
              <Text style={styles.liveTxt}>LIVE</Text>
            </View>
          </View>

          <View style={styles.carteIA}>
            <View style={styles.iaHead}>
              <MaterialCommunityIcons name="cpu-64-bit" size={16} color="rgba(255,255,255,0.5)" />
              <Text style={styles.iaTitre}>Analyse IA</Text>
              <View style={styles.iaBadge}><Text style={styles.iaBadgeTxt}>LIVE</Text></View>
            </View>
            {recos.map((r, i) => (
              <View key={i} style={[styles.recoItem, i < recos.length - 1 && styles.recoItemBord]}>
                <View style={[styles.recoIco, { backgroundColor: r.couleur + '22' }]}>
                  <MaterialCommunityIcons name={r.icone as any} size={14} color={r.couleur} />
                </View>
                <Text style={styles.recoTxt}>{r.texte}</Text>
              </View>
            ))}
          </View>

          {/* ── Activité récente ── */}
          {alertes.length > 0 && (
            <>
              <View style={styles.sh}>
                <Text style={styles.shTitre}>Activité récente</Text>
              </View>
              <View style={styles.carteBlanche}>
                {alertes.slice(0, 5).map((a, i) => {
                  const dot = a.niveau === 'critical' ? T.rougeTxt : a.niveau === 'warning' ? '#F5A623' : T.accentDim;
                  return (
                    <TouchableOpacity
                      key={a.id}
                      style={[styles.activiteItem, i < Math.min(alertes.length, 5) - 1 && styles.barreRowBord]}
                      onPress={() => dispatch(marquerLue(a.id))}
                      activeOpacity={0.7}
                    >
                      <View style={[styles.activiteDot, { backgroundColor: dot }]} />
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.activiteTxt, a.lue && { opacity: 0.45 }]}>{a.titre}</Text>
                        <Text style={styles.activiteHeure}>
                          {format(new Date(a.createdAt), 'dd MMM · HH:mm', { locale: fr })}
                        </Text>
                      </View>
                      {!a.lue && <View style={[styles.activiteDot, { backgroundColor: T.accent }]} />}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          )}

          {/* ── Accès rapide ── */}
          <View style={styles.sh}>
            <Text style={styles.shTitre}>Accès rapide</Text>
          </View>
          <View style={styles.accesGrid}>
            {[
              { icone: 'test-tube',      label: 'Fertilité',  route: '/(tabs)/fertilite',  bg: T.vertBg,  color: T.vertTxt },
              { icone: 'microscope',     label: 'Diagnostic', route: '/(tabs)/diagnostic', bg: T.bleuBg,  color: T.bleuTxt },
              { icone: 'water-pump',     label: 'Irrigation', route: '/(tabs)/irrigation', bg: T.bleuBg,  color: T.primaire },
              { icone: 'account-circle', label: 'Profil',     route: '/(tabs)/profil',     bg: T.ambreBg, color: T.ambreTxt },
            ].map(item => (
              <TouchableOpacity
                key={item.route}
                style={styles.accesBtn}
                onPress={() => router.push(item.route as any)}
                activeOpacity={0.75}
              >
                <View style={[styles.accesIco, { backgroundColor: item.bg }]}>
                  <MaterialCommunityIcons name={item.icone as any} size={22} color={item.color} />
                </View>
                <Text style={styles.accesLabel}>{item.label}</Text>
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
const CARD_W = (SW - 32 - 9) / 2;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: T.fondClair },

  // ── En-tête ──────────────────────────────────────────────────────
  header: {
    backgroundColor: T.fondSombre,
    paddingTop: 54,
    paddingHorizontal: 22,
    paddingBottom: 0,
  },
  hdrTop: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'flex-start', marginBottom: 18,
  },
  hdrSalutRow: { flexDirection: 'row', alignItems: 'center' },
  hdrSalut:    { fontSize: 13, color: 'rgba(255,255,255,0.4)' },
  hdrNom:      { fontSize: 20, fontWeight: '700', color: '#fff', marginTop: 2 },
  hdrDate:     { fontSize: 11, color: 'rgba(255,255,255,0.3)', marginTop: 3 },
  hdrActions:  { flexDirection: 'row', alignItems: 'center', gap: 8 },

  onlineBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 20, paddingHorizontal: 11, paddingVertical: 5,
  },
  offlineBadge: {
    borderColor: 'rgba(217,83,79,0.4)',
    backgroundColor: 'rgba(217,83,79,0.08)',
  },
  onlineDot: { width: 7, height: 7, borderRadius: 4 },
  onlineTxt: { fontSize: 12, fontWeight: '500' },

  cloche: {
    width: 36, height: 36, borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center', justifyContent: 'center',
  },
  clocheBadge: {
    position: 'absolute', top: -3, right: -3,
    minWidth: 14, height: 14, borderRadius: 7,
    backgroundColor: '#D9534F',
    borderWidth: 2, borderColor: T.fondSombre,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2,
  },
  clocheBadgeTxt: { fontSize: 8, color: '#fff', fontWeight: '700' },

  avatar: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  avatarTxt: { fontSize: 11, fontWeight: '700', color: '#fff' },

  // ── Météo glass ──────────────────────────────────────────────────
  meteoGlass: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 18, padding: 16, zIndex: 2,
  },
  meteoMain: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
  },
  meteoTemp:     { fontSize: 42, fontWeight: '700', color: '#fff', lineHeight: 44 },
  meteoTempUnit: { fontSize: 24, fontWeight: '500', color: '#fff' },
  meteoDesc:     { fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 6 },
  meteoLocRow:   { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 3 },
  meteoLoc:      { fontSize: 11, color: 'rgba(255,255,255,0.35)' },
  meteoRow: {
    flexDirection: 'row', gap: 16, marginTop: 12, paddingTop: 11,
    borderTopWidth: 0.5, borderTopColor: 'rgba(255,255,255,0.08)',
  },
  meteoStat:    { flexDirection: 'row', alignItems: 'center', gap: 4 },
  meteoStatTxt: { fontSize: 11, color: 'rgba(255,255,255,0.45)' },
  meteoStatVal: { color: 'rgba(255,255,255,0.85)', fontWeight: '500' },

  // Courbe de transition
  hdrCurve: {
    height: 24, backgroundColor: T.fondClair,
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    marginTop: 16, marginHorizontal: -22,
  },

  // ── Corps ────────────────────────────────────────────────────────
  corps: { paddingHorizontal: 16, paddingTop: 4 },

  // ── Chips ────────────────────────────────────────────────────────
  chipParcelle: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20,
    borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.1)',
    backgroundColor: T.fondCarte,
  },
  chipParcelleActif: { backgroundColor: T.primaire, borderColor: T.primaire },
  chipTxt:     { fontSize: 12, color: T.texteMid, fontWeight: '500' },
  chipTxtActif:{ color: '#fff' },
  chipAjouter: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: T.fondCarte,
    borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.1)',
    alignItems: 'center', justifyContent: 'center',
  },

  // ── Alerte ───────────────────────────────────────────────────────
  alerteCard: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 11,
    backgroundColor: T.alertBg,
    borderWidth: 0.5, borderColor: T.alertBord,
    borderRadius: 16, padding: 13, marginBottom: 6,
  },
  alerteTitre: { fontSize: 12, fontWeight: '600', color: T.alertTxt, marginBottom: 2 },
  alerteMsg:   { fontSize: 12, color: '#A07A2A', lineHeight: 17 },
  alerteBtn:   {
    backgroundColor: 'rgba(200,138,0,0.1)',
    borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5,
  },
  alerteBtnTxt: { fontSize: 11, fontWeight: '600', color: T.alertTxt },

  // ── Section header ───────────────────────────────────────────────
  sh: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginTop: 18, marginBottom: 10,
  },
  shTitre: { fontSize: 13, fontWeight: '600', color: T.texte },
  shLien:  { fontSize: 12, color: T.accentDim, fontWeight: '500' },

  // ── Badge ────────────────────────────────────────────────────────
  badge:    { borderRadius: 7, paddingHorizontal: 8, paddingVertical: 3 },
  badgeTxt: { fontSize: 10, fontWeight: '600' },

  // ── KPI grid ─────────────────────────────────────────────────────
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 4 },
  carteKPI: {
    width: CARD_W, backgroundColor: T.fondCarte,
    borderRadius: 18, padding: 14,
    borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.05)',
  },
  kpiTop: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'flex-start', marginBottom: 11,
  },
  kpiIcone: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  kpiValeur: { fontSize: 26, fontWeight: '700', color: T.texte, lineHeight: 28, marginBottom: 3 },
  kpiUnite:  { fontSize: 13, fontWeight: '400', color: T.texteDim },
  kpiLabel:  { fontSize: 11, color: T.texteDim, fontWeight: '500' },
  kpiBarre:  { height: 3, backgroundColor: '#E8E4DE', borderRadius: 2, marginTop: 10, overflow: 'hidden' },
  kpiBarreRempli: { height: '100%', borderRadius: 2 },

  // ── Prévisions ───────────────────────────────────────────────────
  cartePrevisions: {
    flexDirection: 'row', justifyContent: 'space-around',
    backgroundColor: T.fondCarte, borderRadius: 14, paddingVertical: 10,
    borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.05)', marginBottom: 4,
  },
  previsionItem: { alignItems: 'center', gap: 4 },
  previsionJour: { fontSize: 10, color: T.texteDim, textTransform: 'capitalize' },
  previsionTemp: { fontSize: 12, color: T.texteMid, fontWeight: '500' },

  // ── Carte blanche générique ──────────────────────────────────────
  carteBlanche: {
    backgroundColor: T.fondCarte, borderRadius: 18,
    borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.05)',
    paddingHorizontal: 14, paddingVertical: 6,
  },

  // ── Barres ───────────────────────────────────────────────────────
  videRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 16, justifyContent: 'center' },
  videTxt: { fontSize: 13, color: T.accentDim },
  barreRow:     { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9 },
  barreRowBord: { borderBottomWidth: 0.5, borderBottomColor: 'rgba(0,0,0,0.06)' },
  barreLabel:   { width: 72, fontSize: 12, color: T.texteMid },
  barrePiste:   { flex: 1, height: 6, backgroundColor: '#F0EDE8', borderRadius: 3, overflow: 'hidden' },
  barreRempli:  { height: '100%', borderRadius: 3 },
  barreVal:     { width: 36, fontSize: 12, fontWeight: '500', textAlign: 'right' },

  // ── Carte IA ─────────────────────────────────────────────────────
  carteIA: { backgroundColor: T.fondSombre, borderRadius: 18, padding: 16, marginBottom: 4 },
  iaHead:  { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 11 },
  iaTitre: { fontSize: 13, fontWeight: '600', color: '#fff', flex: 1 },
  iaBadge: {
    backgroundColor: 'rgba(126,200,164,0.15)',
    borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2,
  },
  iaBadgeTxt: { fontSize: 9, fontWeight: '600', color: T.accent, letterSpacing: 0.6 },
  recoItem:     { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 8 },
  recoItemBord: { borderBottomWidth: 0.5, borderBottomColor: 'rgba(255,255,255,0.06)' },
  recoIco: { width: 28, height: 28, borderRadius: 7, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  recoTxt: { flex: 1, fontSize: 12, color: 'rgba(255,255,255,0.6)', lineHeight: 17 },

  // ── Activité ─────────────────────────────────────────────────────
  activiteItem:  { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  activiteDot:   { width: 7, height: 7, borderRadius: 4 },
  activiteTxt:   { fontSize: 12.5, color: T.texte, marginBottom: 2 },
  activiteHeure: { fontSize: 11, color: T.texteDim },

  // ── Accès rapide ─────────────────────────────────────────────────
  accesGrid: { flexDirection: 'row', gap: 9, marginBottom: 8 },
  accesBtn: {
    flex: 1, backgroundColor: T.fondCarte,
    borderRadius: 16, padding: 12, alignItems: 'center',
    borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.05)',
  },
  accesIco:   { width: 46, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  accesLabel: { fontSize: 11, color: T.texteMid, fontWeight: '500' },

  // ── Live badge ───────────────────────────────────────────────────
  liveBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: `${T.accent}18`,
    borderWidth: 0.5, borderColor: `${T.accent}50`,
    borderRadius: 8, paddingHorizontal: 7, paddingVertical: 3,
  },
  liveTxt: { fontSize: 9, fontWeight: '600', color: T.accent, letterSpacing: 0.6 },
});
