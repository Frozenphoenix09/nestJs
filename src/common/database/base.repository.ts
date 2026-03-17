export type PageResult<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
};

export interface IBaseRepo<
  TEntity,
  TId extends string | number,
  TCreate = Partial<TEntity>,
  TFindOptions = unknown,
  TWhere = unknown,
  TPatch = Partial<TEntity>,
  TUpdateResult = unknown,
  TDeleteResult = unknown,
> {
  create(data: TCreate): TEntity;
  save(data: TCreate): Promise<TEntity>;
  saveMany(data: TCreate[]): Promise<TEntity[]>;
  find(options?: TFindOptions): Promise<TEntity[]>;
  findBy(where: TWhere): Promise<TEntity[]>;
  findOneBy(where: TWhere): Promise<TEntity | null>;
  findById(id: TId): Promise<TEntity | null>;
  existsBy(where: TWhere): Promise<boolean>;
  paginate(
    page: number,
    limit: number,
    options?: unknown,
  ): Promise<PageResult<TEntity>>;
  updateByIdPatch(id: TId, patch: TPatch): Promise<TUpdateResult>;
  deleteById(id: TId): Promise<TDeleteResult>;
}
