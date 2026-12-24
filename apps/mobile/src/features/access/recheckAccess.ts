import { createContext, useContext } from 'react';

export const RecheckContext = createContext<() => Promise<void>>(async () => undefined);

/** Chame depois de sair da conta ou apagá-la: onde a conta é obrigatória, o app volta às telas de acesso. */
export const useRecheckAccess = () => useContext(RecheckContext);
