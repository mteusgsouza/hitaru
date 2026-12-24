import type { TestContext } from '@hitaru/core/testing';
import { ThemeProvider } from '@hitaru/ui';
import { render } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { ServicesProvider } from '@/di/ServicesProvider';

/** Renderiza um componente com o tema e os serviços em memória. */
export function renderWithServices(element: ReactElement, ctx: TestContext) {
  const createAdapters = async () => ctx;
  return render(
    <ThemeProvider>
      <ServicesProvider createAdapters={createAdapters} clock={ctx.clock}>
        {element}
      </ServicesProvider>
    </ThemeProvider>,
  );
}
