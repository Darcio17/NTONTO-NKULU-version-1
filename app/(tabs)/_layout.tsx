// app/(tabs)/_layout.tsx
// Bottom Navigation Bar — 4 onglets principaux

import { Tabs } from 'expo-router';
import { View, StyleSheet, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSelector } from 'react-redux';
import { RootState } from '../../src/presentation/store';
import { Colors, Typography } from '../../src/presentation/theme';

interface TabIconProps {
  name: string;
  focused: boolean;
  badge?: number;
}

function TabIcon({ name, focused, badge }: TabIconProps) {
  return (
    <View style={styles.iconWrapper}>
      <MaterialCommunityIcons
        name={name as any}
        size={26}
        color={focused ? Colors.vert[800] : Colors.gris[400]}
      />
      {badge ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge > 9 ? '9+' : badge}</Text>
        </View>
      ) : null}
    </View>
  );
}

export default function TabsLayout() {
  const { nonLues } = useSelector((s: RootState) => s.alertes);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: Colors.vert[800],
        tabBarInactiveTintColor: Colors.gris[400],
        tabBarLabelStyle: styles.tabLabel,
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Accueil',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="view-dashboard" focused={focused} badge={nonLues} />
          ),
        }}
      />
      <Tabs.Screen
        name="diagnostic"
        options={{
          title: 'Diagnostic',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="leaf-maple" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="fertilite"
        options={{
          title: 'Fertilité',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="test-tube" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="irrigation"
        options={{
          title: 'Irrigation',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="water-pump" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="profil"
        options={{
          title: 'Profil',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="account-circle" focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.blanc_pur,
    borderTopWidth: 1,
    borderTopColor: Colors.gris[200],
    height: 70,
    paddingBottom: 10,
    paddingTop: 6,
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  tabLabel: {
    fontFamily: 'Roboto-Medium',
    fontSize: 11,
    marginTop: 2,
  },
  iconWrapper: { position: 'relative', alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    backgroundColor: Colors.erreur,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: { color: '#fff', fontSize: 10, fontFamily: 'Roboto-Bold' },
});
