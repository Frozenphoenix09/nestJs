export type UserId = string;

export type UserModel = {
  id: UserId;
  email: string;
  passwordHash: string;
  refreshTokenHash: string | null;
};

export type CreateUserInput = {
  email: string;
  passwordHash: string;
};

export interface UsersRepository {
  getById(userId: UserId): Promise<UserModel | null>;
  findByEmail(email: string): Promise<UserModel | null>;
  createUser(data: CreateUserInput): Promise<UserModel>;
  updateRefreshTokenHash(userId: UserId, rtHash: string | null): Promise<void>;
}

export const USERS_REPOSITORY = Symbol('USERS_REPOSITORY');
