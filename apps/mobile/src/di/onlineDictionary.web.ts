import type { OnlineDictionary } from '@hitaru/core';
import { JishoDictionary } from '@hitaru/jisho';
import { isDesktop } from './isDesktop';

/** Função da Vercel em `apps/mobile/api/jisho.ts`: o Jisho não aceita pedidos vindos direto do navegador. */
const PATH = '/api/jisho';
const SITE = 'https://hitaru.mateusgsouza.com.br';

export const createOnlineDictionary = (): OnlineDictionary => new JishoDictionary({ url: isDesktop() ? `${SITE}${PATH}` : PATH });
