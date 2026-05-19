// src/presentation/components/common/BanniereOffline.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { Colors } from '../../theme';

export default function BanniereOffline() {
  const { estConnecteInternet, itemsEnAttente } = useSelector((s: RootState) => s.app);
  if (estConnecteInternet) return null;
  return (
    <View style={styles.banniere}>
      <MaterialCommunityIcons name="wifi-off" size={16} color="#fff" />
      <Text style={styles.texte}>
        Hors ligne — {itemsEnAttente > 0 ? `${itemsEnAttente} en attente de sync` : 'données locales'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banniere: {
    backgroundColor: Colors.avertissement,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 6,
  },
  texte: { fontFamily: 'Roboto-Medium', fontSize: 13, color: '#fff' },
});
