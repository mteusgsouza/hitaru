import { useWindowDimensions } from 'react-native';

/** Largura a partir da qual cabem a navegação lateral e a coluna de leitura. */
export const WIDE_LAYOUT = 900;

export const useWideLayout = () => useWindowDimensions().width >= WIDE_LAYOUT;
