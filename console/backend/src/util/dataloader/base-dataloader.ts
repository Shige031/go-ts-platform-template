import DataLoader from 'dataloader';

export abstract class BaseDataloader<K, V> {
  protected readonly dataloader: DataLoader<K, V>;

  constructor() {
    // bind() が any 扱いになりやすいので、型が保たれるラッパー関数にする
    this.dataloader = new DataLoader<K, V>((keys) => this.batchLoad(keys));
  }

  protected abstract batchLoad(keys: readonly K[]): Promise<Array<V | Error>>;

  public load(key: K): Promise<V> {
    return this.dataloader.load(key);
  }

  public async loadMany(keys: readonly K[]): Promise<V[]> {
    if (keys.length === 0) return [];

    const res = await this.dataloader.loadMany(keys);
    const errors = res.filter((x): x is Error => x instanceof Error);
    if (errors.length > 0) throw errors[0];
    return res as V[];
  }
}
