import { LoadSkiaWeb } from '@shopify/react-native-skia/lib/module/web';
import canvasKitWasm from 'canvaskit-wasm/bin/full/canvaskit.wasm';

/** Na web o Skia é o CanvasKit (wasm), baixado só quando alguém abre a escrita. */
export const loadSkia = () => LoadSkiaWeb({ locateFile: () => canvasKitWasm });
