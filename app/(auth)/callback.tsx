// app/(auth)/callback.tsx
// Gère le retour de l'OAuth Google après redirection ntoto-nkulu://auth/callback
import { useEffect } from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { supabase } from '../../src/lib/supabase';

export default function AuthCallback() {
  const router = useRouter();

  const handleUrl = async (url: string) => {
    // Supabase renvoie les tokens dans le fragment (#) mais expo-linking
    // les parse parfois comme query params selon la version
    const parsed = Linking.parse(url);
    const params = parsed.queryParams ?? {};

    const accessToken = params['access_token'] as string | undefined;
    const refreshToken = params['refresh_token'] as string | undefined;

    if (accessToken) {
      const { error } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken ?? '',
      });
      if (!error) {
        router.replace('/(auth)/bienvenue');
        return;
      }
    }
    // Échec ou pas de token : retour connexion
    router.replace('/(auth)/connexion');
  };

  useEffect(() => {
    // URL de lancement (app ouverte via deep link)
    Linking.getInitialURL().then(url => {
      if (url) {
        handleUrl(url);
      } else {
        router.replace('/(auth)/connexion');
      }
    });

    // URL reçue pendant que l'app est déjà ouverte
    const sub = Linking.addEventListener('url', ({ url }) => handleUrl(url));
    return () => sub.remove();
  }, []);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#4CAF50" />
      <Text style={styles.texte}>Connexion en cours...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: '#0D1B4B',
    alignItems: 'center', justifyContent: 'center', gap: 16,
  },
  texte: { fontSize: 14, color: 'rgba(255,255,255,0.6)' },
});
