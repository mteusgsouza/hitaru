import { Platform } from 'react-native';
import { isDesktop } from './isDesktop';

/**
 * Onde dá para usar o Hitaru sem conta: no site, que é a versão de teste, e no desenvolvimento local.
 * O app do celular e o do computador pedem conta.
 */
export const guestAccess = (development: boolean = __DEV__) => development || (Platform.OS === 'web' && !isDesktop());
