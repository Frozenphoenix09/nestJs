import {
  DeepPartial,
  DeleteResult,
  FindManyOptions,
  FindOptionsWhere,
  ObjectLiteral,
  QueryDeepPartialEntity,
  Repository,
  UpdateResult,
} from 'typeorm';
import type { IBaseRepo, PageResult } from '../base.repository';

export abstract class BaseRepository<
  T extends ObjectLiteral & { id: TId },
  TId extends string | number,
> implements IBaseRepo<
  T,
  TId,
  DeepPartial<T>,
  FindManyOptions<T>,
  FindOptionsWhere<T> | FindOptionsWhere<T>[],
  QueryDeepPartialEntity<T>,
  UpdateResult,
  DeleteResult
> {
  constructor(protected readonly repository: Repository<T>) {}

  create(data: DeepPartial<T>): T {
    return this.repository.create(data);
  }

  save(data: DeepPartial<T>): Promise<T> {
    return this.repository.save(data);
  }

  saveMany(data: DeepPartial<T>[]): Promise<T[]> {
    return this.repository.save(data);
  }

  find(options?: FindManyOptions<T>): Promise<T[]> {
    return this.repository.find(options);
  }

  findBy(where: FindOptionsWhere<T> | FindOptionsWhere<T>[]): Promise<T[]> {
    return this.repository.findBy(where);
  }

  findOneBy(
    where: FindOptionsWhere<T> | FindOptionsWhere<T>[],
  ): Promise<T | null> {
    return this.repository.findOneBy(where);
  }

  findById(id: TId): Promise<T | null> {
    return this.repository.findOne({ where: { id } as FindOptionsWhere<T> });
  }

  existsBy(
    where: FindOptionsWhere<T> | FindOptionsWhere<T>[],
  ): Promise<boolean> {
    return this.repository.existsBy(where);
  }

  async paginate(
    page: number,
    limit: number,
    options?: Omit<FindManyOptions<T>, 'skip' | 'take'>,
  ): Promise<PageResult<T>> {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));
    const [items, total] = await this.repository.findAndCount({
      ...options,
      skip: (safePage - 1) * safeLimit,
      take: safeLimit,
    });
    return { items, total, page: safePage, limit: safeLimit };
  }

  updateByIdPatch(
    id: TId,
    patch: QueryDeepPartialEntity<T>,
  ): Promise<UpdateResult> {
    return this.repository.update(id, patch);
  }

  deleteById(id: TId): Promise<DeleteResult> {
    return this.repository.delete(id);
  }
}
