// src/presentation/components/common/CarteParcelle.tsx
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Parcelle } from '../../../domain/entities';
import { Colors, Spacing, BorderRadius, Shadows } from '../../theme';

interface Props {
  parcelle: Parcelle;
  active?: boolean;
  onPress?: () => void;
}

export default function CarteParcelle({ parcelle, active, onPress }: Props) {
  return (
    <TouchableOpacity
      style={[styles.carte, active && styles.carteActive]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={[styles.iconeWrap, { backgroundColor: active ? Colors.vert[800] : Colors.vert[50] }]}>
        <MaterialCommunityIcons name="map-marker" size={22} color={active ? '#fff' : Colors.vert[800]} />
      </View>
      <View style={styles.info}>
        <Text style={[styles.nom, active && styles.nomActif]}>{parcelle.nom}</Text>
        {parcelle.culturePrincipale && (
          <Text style={styles.culture}>{parcelle.culturePrincipale}</Text>
        )}
        {parcelle.superficieHectares && (
          <Text style={styles.superficie}>{parcelle.superficieHectares} ha</Text>
        )}
      </View>
      {active && <MaterialCommunityIcons name="check-circle" size={20} color={Colors.vert[800]} />}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  carte: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.blanc_pur,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    marginBottom: 8,
    borderWidth: 1.5,
    borderColor: Colors.gris[200],
    ...Shadows.sm,
  },
  carteActive: { borderColor: Colors.vert[800], backgroundColor: Colors.vert[50] },
  iconeWrap: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1 },
  nom: { fontFamily: 'Roboto-Medium', fontSize: 15, color: Colors.noir },
  nomActif: { color: Colors.vert[800] },
  culture: { fontFamily: 'Roboto-Regular', fontSize: 12, color: Colors.gris[500] },
  superficie: { fontFamily: 'Roboto-Regular', fontSize: 12, color: Colors.gris[400] },
});
