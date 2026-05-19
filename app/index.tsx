/*import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../src/presentation/store';
import { chargerSession } from '../src/presentation/store/slices/authSlice';
import { Colors } from '../src/presentation/theme';
import { supabase } from '../src/lib/supabase';

export default function IndexPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { estConnecte } = useSelector((s: RootState) => s.auth);
  const { onboardingTermine } = useSelector((s: RootState) => s.app);

  useEffect(() => {
    // Vider l'ancienne session invalide avant de charger
    supabase.auth.signOut().finally(() => {
      dispatch(chargerSession()).then(() => {
        if (!onboardingTermine) {
          router.replace('/(onboarding)');
        } else if (estConnecte) {
          router.replace('./(tabs)');
        } else {
          router.replace('/(auth)/connexion');
        }
      });
    });
  }, []);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={Colors.vert[800]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.blanc },
});
*/

import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../src/presentation/theme';

export default function IndexPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/(tabs)/dashboard');
  }, []);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={Colors.vert[800]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.blanc },
});