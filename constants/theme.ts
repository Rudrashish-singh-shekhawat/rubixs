export const appTheme = {
  colors: {
    background: '#05080f',
    panel: '#0d1320',
    panelBorder: '#1f2b42',
    textPrimary: '#e2e8f0',
    textSecondary: '#94a3b8',
    accent: '#22d3ee',
    accentMuted: '#155e75',
    success: '#22c55e',
    danger: '#f43f5e',
    button: '#111a2d',
    buttonDisabled: '#0b1020',
  },
};

export type AppThemeColorName = keyof typeof appTheme.colors;
