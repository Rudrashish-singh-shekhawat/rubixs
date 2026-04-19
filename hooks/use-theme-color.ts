import { appTheme, type AppThemeColorName } from '@/constants/theme';

export function useThemeColor(
  _props: { light?: string; dark?: string },
  colorName: AppThemeColorName
): string {
  return appTheme.colors[colorName];
}
