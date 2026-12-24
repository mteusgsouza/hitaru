/** Mapa genérico por id: base comum dos repositórios em memória. */
export class Store<T extends { id: string }> {
  readonly items = new Map<string, T>();
  get = async (id: string) => this.items.get(id) ?? null;
  all = async () => [...this.items.values()];
  put = async (item: T) => void this.items.set(item.id, item);
  putMany = async (items: T[]) => items.forEach((i) => this.items.set(i.id, i));
  removeMany = async (ids: string[]) => ids.forEach((id) => this.items.delete(id));
  remove = async (id: string) => void this.items.delete(id);
  /** Traz para cá o que mudou entre `base` e `next`. */
  apply = (base: ReadonlyMap<string, T>, next: ReadonlyMap<string, T>) => {
    next.forEach((item, id) => base.get(id) !== item && this.items.set(id, item));
    base.forEach((_, id) => !next.has(id) && this.items.delete(id));
  };
  where = (fn: (item: T) => boolean) => [...this.items.values()].filter(fn);
}
