// O desenho (Skia) não roda no jest: os testes cobrem a lógica dos traços.
jest.mock('@/features/writing/StrokeCanvas', () => ({ StrokeCanvas: () => null }));

require('react-native-reanimated').setUpTests();

// Fora do navegador não existe "foco": o efeito de foco vira um efeito comum.
jest.mock('expo-router', () => {
  const { useEffect } = require('react');
  const router = { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true };
  return { router, useFocusEffect: (effect) => useEffect(effect, [effect]) };
});
