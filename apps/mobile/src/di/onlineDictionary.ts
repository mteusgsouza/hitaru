import type { OnlineDictionary } from '@hitaru/core';
import { JishoDictionary } from '@hitaru/jisho';

export const createOnlineDictionary = (): OnlineDictionary => new JishoDictionary();
