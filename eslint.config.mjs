// @ts-check
import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['**/node_modules/**', '**/.expo/**', '**/dist/**', '**/coverage/**', '**/src-tauri/**', '**/*.config.*', '**/jest.setup.js'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      // Arquivos e funções curtos: força separar responsabilidades.
      'max-lines': ['error', { max: 200, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': ['warn', { max: 60, skipBlankLines: true, skipComments: true }],
      complexity: ['warn', 10],
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },
  {
    // O domínio não conhece frameworks nem bibliotecas concretas (Dependency Inversion).
    files: ['packages/core/src/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['react', 'react-*', 'expo', 'expo-*', '@expo/*'], message: 'core é TS puro.' },
            { group: ['ts-fsrs', '@hitaru/srs-fsrs', '@hitaru/ui'], message: 'Use as portas do core.' },
          ],
        },
      ],
    },
  },
  {
    files: ['apps/mobile/src/**/*.{ts,tsx}'],
    ignores: ['apps/mobile/src/navigation/openScreen.ts', '**/*.test.*'],
    rules: {
      'no-restricted-properties': ['error', { object: 'router', property: 'push', message: 'Use openScreen: dois toques abririam a tela duas vezes.' }],
    },
  },
  {
    files: ['**/*.test.ts', '**/*.test.tsx'],
    rules: { 'max-lines-per-function': 'off' },
  },
);
