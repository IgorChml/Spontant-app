export const theme = {
  colors: {
    primary: '#7F77DD',
    primaryDeep: '#534AB7',
    primaryLight: '#EEEDFE',
    accentTeal: '#1D9E75',
    accentTealLight: '#E1F5EE',
    accentAmber: '#EF9F27',
    accentAmberLight: '#FAEEDA',
    background: '#111111',
    surface: '#1C1C1C',
    surfaceElevated: '#1A1A2E',
    border: '#2A2A2E',
    textPrimary: '#F5F5F5',
    textSecondary: '#AAAAAA',
    textTertiary: '#666666',
    // backward-compat aliases
    text: '#F5F5F5',
    accent: '#7F77DD',
    destructive: '#f87171',
  },
  card: {
    background: '#1A1A2E',
    border: '#2A2A3E',
    borderRadius: 12,
    borderCurve: 'continuous' as const,
  },
  spacing: {
    xs: 6,
    sm: 10,
    md: 16,
    lg: 24,
  },
} as const;
