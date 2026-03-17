import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseRepository } from '../../../common/database/typeorm/base.repository';
import { User } from './user.entity';
import type {
  CreateUserInput,
  UserId,
  UserModel,
  UsersRepository,
} from '../../ports/users.repository';

@Injectable()
export class TypeOrmUsersRepository
  extends BaseRepository<User, UserId>
  implements UsersRepository
{
  constructor(@InjectRepository(User) repo: Repository<User>) {
    super(repo);
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  async getById(userId: UserId): Promise<UserModel | null> {
    const u = await super.findById(userId);
    return u
      ? {
          id: u.id,
          email: u.email,
          passwordHash: u.passwordHash,
          refreshTokenHash: u.refreshTokenHash,
        }
      : null;
  }

  async findByEmail(email: string): Promise<UserModel | null> {
    const normalizedEmail = this.normalizeEmail(email);
    const u = await this.findOneBy({ normalizedEmail });
    return u
      ? {
          id: u.id,
          email: u.email,
          passwordHash: u.passwordHash,
          refreshTokenHash: u.refreshTokenHash,
        }
      : null;
  }

  async createUser(data: CreateUserInput): Promise<UserModel> {
    const normalizedEmail = this.normalizeEmail(data.email);
    const entity = super.create({
      email: normalizedEmail,
      normalizedEmail,
      passwordHash: data.passwordHash,
      refreshTokenHash: null,
    });
    const saved = await super.save(entity);
    return {
      id: saved.id,
      email: saved.email,
      passwordHash: saved.passwordHash,
      refreshTokenHash: saved.refreshTokenHash,
    };
  }

  async updateRefreshTokenHash(
    userId: UserId,
    rtHash: string | null,
  ): Promise<void> {
    await this.updateByIdPatch(userId, { refreshTokenHash: rtHash });
  }
}
