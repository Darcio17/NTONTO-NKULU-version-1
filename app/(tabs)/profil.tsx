// app/(tabs)/profil.tsx
// Page profil utilisateur — style glassmorphism avec dégradé NTOTO NKULU

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert, Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppDispatch, RootState } from '../../src/presentation/store';
import { deconnexion } from '../../src/presentation/store/slices/authSlice';
import { setLangue } from '../../src/presentation/store/slices/appSlice';
import { Colors, Spacing, BorderRadius, Shadows } from '../../src/presentation/theme';

// ================================================================
// COMPOSANT LIGNE DE MENU
// ================================================================
interface LigneMenuProps {
  icone: string;
  label: string;
  valeur?: string;
  danger?: boolean;
  onPress?: () => void;
  switch?: boolean;
  switchValeur?: boolean;
  onSwitch?: (v: boolean) => void;
}

function LigneMenu({ icone, label, valeur, danger, onPress, ...props }: LigneMenuProps) {
  const couleur = danger ? '#FF5252' : Colors.noir;
  return (
    <TouchableOpacity
      style={styles.ligne}
      onPress={onPress}
      disabled={!onPress && !props.switch}
    >
      {/* Icône colorée selon le type */}
      <View style={[
        styles.ligneIconeWrap,
        { backgroundColor: danger ? 'rgba(255,82,82,0.1)' : 'rgba(46,125,50,0.1)' }
      ]}>
        <MaterialCommunityIcons
          name={icone as any}
          size={20}
          color={danger ? '#FF5252' : Colors.vert[800]}
        />
      </View>

      {/* Label */}
      <Text style={[styles.ligneLabel, { color: couleur }]}>{label}</Text>

      {/* Valeur optionnelle */}
      {valeur && <Text style={styles.ligneValeur}>{valeur}</Text>}

      {/* Switch ou chevron */}
      {props.switch
        ? (
          <Switch
            value={props.switchValeur}
            onValueChange={props.onSwitch}
            trackColor={{ true: Colors.vert[600], false: Colors.gris[300] }}
            thumbColor={props.switchValeur ? '#fff' : '#fff'}
          />
        )
        : (
          <MaterialCommunityIcons
            name="chevron-right"
            size={20}
            color={Colors.gris[300]}
          />
        )
      }
    </TouchableOpacity>
  );
}

// ================================================================
// ÉCRAN PROFIL
// ================================================================
export default function ProfilScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();

  // Données Redux
  const { utilisateur } = useSelector((s: RootState) => s.auth);
  const { estConnecteInternet, langue } = useSelector((s: RootState) => s.app);

  // États locaux
  const [notifsMaladies, setNotifsMaladies] = useState(true);
  const [notifsIrrigation, setNotifsIrrigation] = useState(true);

  // Initiale de l'utilisateur pour l'avatar
  const initiale = utilisateur?.nomComplet?.[0]?.toUpperCase() ?? 'U';

  // Déconnexion avec confirmation
  const handleDeconnexion = () => {
    Alert.alert(
      'Déconnexion',
      'Voulez-vous vous déconnecter ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Déconnecter',
          style: 'destructive',
          onPress: async () => {
            await dispatch(deconnexion());
            router.replace('/(auth)/connexion');
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* ── En-tête avec dégradé glassmorphism ── */}
      <LinearGradient
        colors={['#0A2342', '#1B5E20', '#0D47A1']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.entete}
      >
        {/* Avatar avec initiale */}
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarInitiale}>{initiale}</Text>
        </View>

        {/* Nom et localité */}
        <Text style={styles.nomUtilisateur}>
          {utilisateur?.nomComplet ?? 'Utilisateur'}
        </Text>
        <Text style={styles.localite}>
          {utilisateur?.localite ?? 'Congo-Brazzaville'}
        </Text>

        {/* Badge En ligne / Hors ligne */}
        <View style={[
          styles.connexionBadge,
          {
            backgroundColor: estConnecteInternet
              ? 'rgba(105,240,174,0.2)'
              : 'rgba(255,82,82,0.2)',
          }
        ]}>
          <View style={[
            styles.connexionPoint,
            { backgroundColor: estConnecteInternet ? '#69F0AE' : '#FF5252' }
          ]} />
          <Text style={[
            styles.connexionTexte,
            { color: estConnecteInternet ? '#69F0AE' : '#FF5252' }
          ]}>
            {estConnecteInternet ? 'En ligne' : 'Hors ligne'}
          </Text>
        </View>
      </LinearGradient>

      {/* ── Section Mon compte ── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitre}>MON COMPTE</Text>
        <LigneMenu
          icone="account-edit"
          label="Modifier le profil"
          onPress={() => Alert.alert('Modifier le profil', 'Cette fonctionnalité sera disponible dans la prochaine version.', [{ text: 'OK' }])}
        />
        <LigneMenu
          icone="phone"
          label="Téléphone"
          valeur={utilisateur?.telephone ?? 'Non renseigné'}
        />
        <LigneMenu
          icone="translate"
          label="Langue"
          valeur={langue === 'fr' ? 'Français' : 'Lingala'}
          onPress={() => dispatch(setLangue(langue === 'fr' ? 'ln' : 'fr'))}
        />
      </View>

      {/* ── Section Notifications ── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitre}>NOTIFICATIONS</Text>
        <LigneMenu
          icone="bell"
          label="Alertes maladies"
          switch
          switchValeur={notifsMaladies}
          onSwitch={setNotifsMaladies}
        />
        <LigneMenu
          icone="water-alert"
          label="Alertes irrigation"
          switch
          switchValeur={notifsIrrigation}
          onSwitch={setNotifsIrrigation}
        />
      </View>

      {/* ── Section Données & Sync ── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitre}>DONNÉES & SYNC</Text>
        <LigneMenu
          icone="cloud-sync"
          label="Synchroniser maintenant"
          onPress={() => Alert.alert('Sync', 'Synchronisation démarrée...')}
        />
        <LigneMenu
          icone="database-export"
          label="Exporter mes données"
          onPress={() => Alert.alert('Export des données', 'L\'export au format CSV sera disponible dans la prochaine version.', [{ text: 'OK' }])}
        />
      </View>

      {/* ── Section À propos ── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitre}>À PROPOS</Text>
        <LigneMenu
          icone="information"
          label="Version"
          valeur="1.0.0"
        />
        <LigneMenu
          icone="school"
          label="Projet PFE — CFI-CIRAS"
          valeur="GL 2024/2025"
        />
      </View>

      {/* ── Bouton Déconnexion ── */}
      <View style={styles.sectionDeconnexion}>
        <LigneMenu
          icone="logout"
          label="Se déconnecter"
          danger
          onPress={handleDeconnexion}
        />
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

// ================================================================
// STYLES COMPLETS
// ================================================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },

  // En-tête avec dégradé
  entete: {
    paddingTop: 60,
    paddingBottom: 36,
    alignItems: 'center',
  },

  // Avatar — cercle glassmorphism
  avatarCircle: {
    width: 88, height: 88, borderRadius: 44,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 14,
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)',
  },
  avatarInitiale: {
    fontSize: 36, fontWeight: '700', color: '#fff',
  },

  // Nom utilisateur
  nomUtilisateur: {
    fontSize: 22, fontWeight: '700',
    color: '#fff', marginBottom: 4,
  },

  // Localité
  localite: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.65)',
    marginBottom: 12,
  },

  // Badge connexion
  connexionBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderRadius: 100, paddingHorizontal: 14, paddingVertical: 6,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
  },
  connexionPoint: { width: 8, height: 8, borderRadius: 4 },
  connexionTexte: { fontSize: 13, fontWeight: '500' },

  // Section carte blanche
  section: {
    marginTop: 16, marginHorizontal: 16,
    backgroundColor: '#fff', borderRadius: 16,
    ...Shadows.sm, overflow: 'hidden',
  },

  // Section déconnexion
  sectionDeconnexion: {
    marginTop: 16, marginHorizontal: 16,
    backgroundColor: '#fff', borderRadius: 16,
    ...Shadows.sm, overflow: 'hidden',
    marginBottom: 8,
  },

  // Titre de section — style majuscule espacé
  sectionTitre: {
    fontSize: 11, fontWeight: '700',
    color: Colors.gris[500],
    paddingHorizontal: Spacing.base,
    paddingTop: 14, paddingBottom: 4,
    letterSpacing: 1,
  },

  // Ligne de menu
  ligne: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: Spacing.base,
    borderTopWidth: 1, borderTopColor: '#F5F5F5',
  },

  // Icône avec fond coloré
  ligneIconeWrap: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },

  // Label de la ligne
  ligneLabel: {
    flex: 1, fontSize: 15, color: Colors.noir,
  },

  // Valeur optionnelle
  ligneValeur: {
    fontSize: 14, color: Colors.gris[400],
  },
});