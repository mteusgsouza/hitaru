/**
 * Nomes das famílias usadas pelo tema. Quem hospeda o design system (o app) precisa carregar
 * fontes com exatamente estes nomes. No React Native cada peso é uma família própria.
 */
export const fontFamilies = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  serifMedium: 'NotoSerifJP_500Medium',
  serifBold: 'NotoSerifJP_700Bold',
} as const;

export type FontWeightName = keyof typeof fontFamilies;
