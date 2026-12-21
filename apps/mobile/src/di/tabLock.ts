/**
 * Só uma instância por vez pode abrir o banco. No aparelho isso já é garantido;
 * a versão web (`tabLock.web.ts`) cuida das abas.
 */
export function holdDatabaseTab(onReady: () => void, onBusy: () => void): void {
  void onBusy;
  onReady();
}
