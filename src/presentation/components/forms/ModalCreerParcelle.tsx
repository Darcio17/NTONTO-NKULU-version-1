// src/presentation/components/forms/ModalCreerParcelle.tsx
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Modal, ScrollView, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { creerParcelle } from '../../store/slices/parcelleSlice';
import { AppDispatch, RootState } from '../../store';
import { Colors, Spacing, BorderRadius } from '../../theme';
import * as Location from 'expo-location';

const CULTURES = ['Manioc', 'Maïs', 'Arachide', 'Haricot', 'Tomate', 'Piment', 'Patate douce', 'Igname', 'Niébé', 'Ananas', 'Autre'];

interface Props {
  visible: boolean;
  onFermer: () => void;
}

export default function ModalCreerParcelle({ visible, onFermer }: Props) {
  const dispatch = useDispatch<AppDispatch>();
  const userId = useSelector((s: RootState) => s.auth.utilisateur?.id);
  const [nom, setNom] = useState('');
  const [superficie, setSuperficie] = useState('');
  const [culture, setCulture] = useState('Manioc');
  const [description, setDescription] = useState('');
  const [geolocating, setGeolocating] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [chargement, setChargement] = useState(false);

  const obtLocalisation = async () => {
    setGeolocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') { Alert.alert('Permission refusée'); return; }
      const loc = await Location.getCurrentPositionAsync({});
      setCoords({ lat: loc.coords.latitude, lng: loc.coords.longitude });
    } catch { Alert.alert('Erreur', 'Impossible d\'obtenir la localisation.'); }
    finally { setGeolocating(false); }
  };

  const valider = async () => {
    if (!nom.trim()) { Alert.alert('Requis', 'Le nom de la parcelle est requis.'); return; }
    if (!userId) return;
    setChargement(true);
    try {
      await dispatch(creerParcelle({
        userId,
        nom: nom.trim(),
        superficieHectares: superficie ? parseFloat(superficie) : undefined,
        culturePrincipale: culture,
        description: description || undefined,
        latitude: coords?.lat,
        longitude: coords?.lng,
        actif: true,
      }));
      onFermer();
      setNom(''); setSuperficie(''); setDescription(''); setCoords(null);
    } catch (e: any) {
      Alert.alert('Erreur', e.message);
    } finally {
      setChargement(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.entete}>
          <TouchableOpacity onPress={onFermer}><MaterialCommunityIcons name="close" size={24} color={Colors.gris[700]} /></TouchableOpacity>
          <Text style={styles.titre}>Nouvelle parcelle</Text>
          <View style={{ width: 32 }} />
        </View>
        <ScrollView style={styles.corps} keyboardShouldPersistTaps="handled">
          {/* Nom */}
          <Text style={styles.label}>Nom de la parcelle *</Text>
          <TextInput style={styles.input} value={nom} onChangeText={setNom} placeholder="Ex: Champ nord Loudima" placeholderTextColor={Colors.gris[400]} />
          {/* Superficie */}
          <Text style={styles.label}>Superficie (hectares)</Text>
          <TextInput style={styles.input} value={superficie} onChangeText={setSuperficie} keyboardType="decimal-pad" placeholder="1.5" placeholderTextColor={Colors.gris[400]} />
          {/* Culture */}
          <Text style={styles.label}>Culture principale</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
            {CULTURES.map(c => (
              <TouchableOpacity
                key={c}
                style={[styles.chipBtn, culture === c && styles.chipActif]}
                onPress={() => setCulture(c)}
              >
                <Text style={[styles.chipText, culture === c && { color: '#fff' }]}>{c}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          {/* Localisation */}
          <Text style={styles.label}>Localisation GPS</Text>
          <TouchableOpacity style={styles.btnGeo} onPress={obtLocalisation} disabled={geolocating}>
            <MaterialCommunityIcons name="crosshairs-gps" size={20} color={Colors.vert[800]} />
            <Text style={styles.btnGeoText}>
              {geolocating ? 'Localisation...' : coords ? `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}` : 'Obtenir ma position'}
            </Text>
          </TouchableOpacity>
          {/* Description */}
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.inputMulti]}
            value={description}
            onChangeText={setDescription}
            placeholder="Caractéristiques, observations..."
            placeholderTextColor={Colors.gris[400]}
            multiline
            numberOfLines={3}
          />
          <TouchableOpacity
            style={[styles.btnValider, chargement && { backgroundColor: Colors.gris[400] }]}
            onPress={valider}
            disabled={chargement}
          >
            <MaterialCommunityIcons name="check" size={20} color="#fff" />
            <Text style={styles.btnValiderText}>{chargement ? 'Création...' : 'Créer la parcelle'}</Text>
          </TouchableOpacity>
          <View style={{ height: 50 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  entete: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.base, paddingTop: Platform.OS === 'ios' ? 56 : Spacing.base, borderBottomWidth: 1, borderBottomColor: Colors.gris[200] },
  titre: { fontFamily: 'Poppins-SemiBold', fontSize: 18, color: Colors.noir },
  corps: { flex: 1, padding: Spacing.base },
  label: { fontFamily: 'Roboto-Medium', fontSize: 14, color: Colors.noir, marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: Colors.blanc_pur, borderRadius: BorderRadius.sm, borderWidth: 1.5, borderColor: Colors.gris[300], paddingHorizontal: 14, paddingVertical: 12, fontFamily: 'Roboto-Regular', fontSize: 15, color: Colors.noir },
  inputMulti: { minHeight: 80, textAlignVertical: 'top' },
  chipBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: BorderRadius.pill, borderWidth: 1.5, borderColor: Colors.gris[300], marginRight: 8, backgroundColor: Colors.blanc_pur },
  chipActif: { backgroundColor: Colors.vert[800], borderColor: Colors.vert[800] },
  chipText: { fontFamily: 'Roboto-Medium', fontSize: 13, color: Colors.gris[700] },
  btnGeo: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.vert[50], borderRadius: BorderRadius.sm, borderWidth: 1.5, borderColor: Colors.vert[300], paddingHorizontal: 14, paddingVertical: 12 },
  btnGeoText: { fontFamily: 'Roboto-Regular', fontSize: 14, color: Colors.vert[800] },
  btnValider: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: Colors.vert[800], borderRadius: BorderRadius.pill, paddingVertical: 16, marginTop: 24 },
  btnValiderText: { fontFamily: 'Roboto-Medium', fontSize: 16, color: '#fff' },
});
