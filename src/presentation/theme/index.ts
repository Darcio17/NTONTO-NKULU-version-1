// src/presentation/theme/index.ts
// Système de design NTOTO NKULU — couleurs, typographie, espacements

import { MD3LightTheme } from 'react-native-paper';
import { Platform } from 'react-native';

// ===================== HELPERS FONTS =====================
// Fallback vers fonts système si Poppins/Roboto non disponibles
const F = {
  poppinsBold: Platform.select({ ios: 'System', android: 'sans-serif-medium' }) as string,
  poppinsSemiBold: Platform.select({ ios: 'System', android: 'sans-serif-medium' }) as string,
  poppinsRegular: Platform.select({ ios: 'System', android: 'sans-serif' }) as string,
  robotoBold: Platform.select({ ios: 'System', android: 'sans-serif-medium' }) as string,
  robotoMedium: Platform.select({ ios: 'System', android: 'sans-serif-medium' }) as string,
  robotoRegular: Platform.select({ ios: 'System', android: 'sans-serif' }) as string,
};

// ===================== COULEURS =====================
export const Colors = {
  vert: {
    50:  '#E8F5E9',
    100: '#C8E6C9',
    200: '#A5D6A7',
    300: '#81C784',
    400: '#66BB6A',
    500: '#4CAF50',
    600: '#43A047',
    700: '#388E3C',
    800: '#2E7D32',
    900: '#1B5E20',
  },
  bleu: {
    50:  '#E3F2FD',
    100: '#BBDEFB',
    400: '#42A5F5',
    600: '#1E88E5',
    700: '#1565C0',
    800: '#0D47A1',
    900: '#0A2342',
  },
  terre: {
    100: '#EFEBE9',
    200: '#D7CCC8',
    400: '#A1887F',
    600: '#6D4C41',
    800: '#3E2723',
  },
  blanc:     '#FAFAFA',
  blanc_pur: '#FFFFFF',
  noir:      '#1A1A1A',
  gris: {
    50:  '#FAFAFA',
    100: '#F5F5F5',
    200: '#EEEEEE',
    300: '#E0E0E0',
    400: '#BDBDBD',
    500: '#9E9E9E',
    600: '#757575',
    700: '#616161',
    800: '#424242',
    900: '#212121',
  },
  succes:       '#2E7D32',
  avertissement:'#F57F17',
  erreur:       '#C62828',
  info:         '#1565C0',
  fertile:      '#2E7D32',
  moyen:        '#F9A825',
  pauvre:       '#C62828',
  faible:       '#43A047',
  modere:       '#FB8C00',
  critique:     '#E53935',
  sain:         '#00897B',
} as const;

// ===================== TYPOGRAPHIE =====================
// fontFamily: utilise les fonts custom si chargées, sinon système
export const Typography = {
  fonts: {
    titre:       'Poppins-Bold',
    titreMedium: 'Poppins-SemiBold',
    titreLight:  'Poppins-Regular',
    corps:       'Roboto-Regular',
    corpsMedium: 'Roboto-Medium',
    corpsGras:   'Roboto-Bold',
  },
  // Fallback système (utilisé dans StyleSheet si font non chargée)
  fallback: F,
  tailles: {
    xs:      11,
    sm:      13,
    base:    16,
    md:      18,
    lg:      20,
    xl:      24,
    xxl:     28,
    xxxl:    34,
    display: 42,
  },
} as const;

// ===================== ESPACEMENTS =====================
export const Spacing = {
  xs:      4,
  sm:      8,
  md:      12,
  base:    16,
  lg:      20,
  xl:      24,
  xxl:     32,
  xxxl:    48,
  section: 64,
} as const;

// ===================== RAYONS =====================
export const BorderRadius = {
  sm:     6,
  md:     10,
  lg:     16,
  xl:     24,
  pill:   100,
  circle: 9999,
} as const;

// ===================== OMBRES =====================
export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
} as const;

// ===================== THÈME PAPER =====================
export const PaperTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary:          Colors.vert[800],
    primaryContainer: Colors.vert[100],
    secondary:        Colors.bleu[700],
    secondaryContainer: Colors.bleu[100],
    tertiary:         Colors.terre[400],
    background:       Colors.blanc,
    surface:          Colors.blanc_pur,
    surfaceVariant:   Colors.gris[100],
    error:            Colors.erreur,
    onPrimary:        Colors.blanc_pur,
    onSecondary:      Colors.blanc_pur,
    onBackground:     Colors.noir,
    onSurface:        Colors.noir,
    outline:          Colors.gris[300],
  },
  roundness: 3,
};

export default { Colors, Typography, Spacing, BorderRadius, Shadows, PaperTheme };
