import { useState } from 'react';
import { useWindowDimensions, type LayoutChangeEvent } from 'react-native';

export interface Size {
  width: number;
  height: number;
}

/** O espaço que a tela tem de verdade: numa janela larga, a navegação lateral ocupa parte dele. */
export function useSize() {
  const { width, height } = useWindowDimensions();
  const [measured, setMeasured] = useState<Size | null>(null);
  const onLayout = ({ nativeEvent }: LayoutChangeEvent) => {
    const { layout } = nativeEvent;
    setMeasured({ width: layout.width, height: layout.height });
  };
  return { size: measured ?? { width, height }, onLayout };
}
