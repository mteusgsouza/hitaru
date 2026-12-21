import { aDeckPackage, makeTestContext, type TestContext } from '@hitaru/core/testing';
import { renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { ServicesProvider } from '@/di/ServicesProvider';

export const newContext = (noteCount = 3) => makeTestContext([aDeckPackage(noteCount)]);

/** Roda um hook com os serviços reais do app sobre adaptadores em memória. */
export function renderServiceHook<T>(hook: () => T, ctx: TestContext) {
  const createAdapters = async () => ctx;
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ServicesProvider createAdapters={createAdapters} clock={ctx.clock}>
      {children}
    </ServicesProvider>
  );
  return renderHook(hook, { wrapper });
}
