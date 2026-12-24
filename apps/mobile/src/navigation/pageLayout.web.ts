import { createElement } from 'react';
import { PageTransition, type PageLayout } from './PageTransition';

// Mesma extensão da versão do celular: o Metro procura todos os `.ts` antes de qualquer `.tsx`.
export const pageLayout: PageLayout | undefined = (props) => createElement(PageTransition, props);
