require('react-native-reanimated').setUpTests();

// Fora do navegador não existe "foco": o efeito de foco vira um efeito comum.
jest.mock('expo-router', () => {
  const { useEffect } = require('react');
  return { useFocusEffect: (effect) => useEffect(effect, [effect]) };
});
