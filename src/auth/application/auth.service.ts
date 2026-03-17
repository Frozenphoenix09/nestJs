import {
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { UserModel, UsersRepository } from '../ports/users.repository';
import { PASSWORD_HASHER } from '../ports/password-hasher.port';
import type { PasswordHasher } from '../ports/password-hasher.port';
import { TOKEN_SERVICE } from '../ports/token-service.port';
import type { TokenService } from '../ports/token-service.port';
import { USERS_REPOSITORY } from '../ports/users.repository';
import type { LoginInput, RegisterInput } from './auth.inputs';

@Injectable()
export class AuthService {
  constructor(
    @Inject(USERS_REPOSITORY) private readonly usersRepository: UsersRepository,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: PasswordHasher,
    @Inject(TOKEN_SERVICE) private readonly tokenService: TokenService,
  ) {}

  async register(input: RegisterInput) {
    const existing = await this.usersRepository.findByEmail(input.email);
    if (existing) throw new ConflictException('email already exists');

    const passwordHash = await this.passwordHasher.hash(input.password);
    const user = await this.usersRepository.createUser({
      email: input.email,
      passwordHash,
    });

    return this.loginWithUser({ id: user.id, email: user.email });
  }

  async login(input: LoginInput) {
    const user = await this.usersRepository.findByEmail(input.email);
    if (!user) throw new UnauthorizedException('invalid credentials');

    const ok = await this.passwordHasher.verify(
      input.password,
      user.passwordHash,
    );
    if (!ok) throw new UnauthorizedException('invalid credentials');

    return this.loginWithUser({ id: user.id, email: user.email });
  }

  async loginWithUser(user: { id: string; email: string }) {
    const tokens = await this.tokenService.issueTokens(user);
    await this.usersRepository.updateRefreshTokenHash(
      user.id,
      await this.passwordHasher.hash(tokens.refreshToken),
    );
    return { user: { id: user.id, email: user.email }, ...tokens };
  }

  async refresh(refreshToken: string) {
    const payload = await this.tokenService.verifyRefreshToken(refreshToken);

    const user = await this.usersRepository.getById(payload.sub);
    if (!user?.refreshTokenHash)
      throw new UnauthorizedException('unauthorized');

    const ok = await this.passwordHasher.verify(
      refreshToken,
      user.refreshTokenHash,
    );
    if (!ok) throw new UnauthorizedException('unauthorized');

    const tokens = await this.tokenService.issueTokens({
      id: user.id,
      email: user.email,
    });
    await this.usersRepository.updateRefreshTokenHash(
      user.id,
      await this.passwordHasher.hash(tokens.refreshToken),
    );

    return { user: { id: user.id, email: user.email }, ...tokens };
  }

  async validateUser(
    email: string,
    password: string,
  ): Promise<UserModel | null> {
    const user = await this.usersRepository.findByEmail(email);
    if (!user) return null;

    const ok = await this.passwordHasher.verify(password, user.passwordHash);
    return ok ? user : null;
  }

  async validateGoogleUser(input: { email: string }): Promise<UserModel> {
    const existing = await this.usersRepository.findByEmail(input.email);
    if (existing) return existing;

    const passwordHash = await this.passwordHasher.hash(randomUUID());
    return this.usersRepository.createUser({
      email: input.email,
      passwordHash,
    });
  }
}
