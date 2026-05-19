// src/presentation/hooks/useMeteo.ts
import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from './useStore';
import { setMeteo, setChargementMeteo } from '../store/slices/meteoSlice';
import * as Location from 'expo-location';

export function useMeteo() {
  const dispatch = useAppDispatch();
  const { donneeActuelle, chargement } = useAppSelector(s => s.meteo);

  const rafraichir = useCallback(async () => {
    try {
      dispatch(setChargementMeteo(true));
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const loc = await Location.getCurrentPositionAsync({});
      const apiKey = process.env.EXPO_PUBLIC_WEATHER_API_KEY;
      if (!apiKey) return;
      const resp = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${loc.coords.latitude}&lon=${loc.coords.longitude}&appid=${apiKey}&units=metric&lang=fr`
      );
      const data = await resp.json();
      if (data.cod === 200) {
        dispatch(setMeteo({
          id: 'current',
          ville: data.name,
          temperatureC: data.main.temp,
          temperatureRessenti: data.main.feels_like,
          humiditePct: data.main.humidity,
          pressionHpa: data.main.pressure,
          vitesseVentMs: data.wind.speed,
          descriptionMeteo: data.weather[0].description,
          iconeMeteo: data.weather[0].icon,
          precipitationMm: data.rain?.['1h'] ?? 0,
          uvIndex: undefined,
          enregistreA: new Date(),
        }));
      }
    } catch { /* offline */ } finally {
      dispatch(setChargementMeteo(false));
    }
  }, []);

  return { donneeActuelle, chargement, rafraichir };
}
