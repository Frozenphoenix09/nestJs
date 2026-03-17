import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type {
  JwtAccessPayload,
  JwtRefreshPayload,
  TokenService,
} from '../../ports/token-service.port';

type JwtTtl = `${number}${'ms' | 's' | 'm' | 'h' | 'd' | 'w' | 'y'}`;

function toJwtTtl(value: string | undefined, fallback: JwtTtl): JwtTtl {
  if (!value) return fallback;
  return /^\d+(ms|s|m|h|d|w|y)$/.test(value) ? (value as JwtTtl) : fallback;
}

function isProdEnv(configService: ConfigService): boolean {
  return configService.get<string>('NODE_ENV') === 'production';
}

function getSecret(
  configService: ConfigService,
  key: string,
  devFallback: string,
): string {
  const value = configService.get<string>(key);
  if (value) return value;
  if (isProdEnv(configService))
    throw new Error(`${key} is required in production`);
  return devFallback;
}

@Injectable()
export class JwtTokenService implements TokenService {
  constructor(
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
  ) {}

  async issueTokens(user: { id: string; email: string }) {
    const accessSecret = getSecret(
      this.configService,
      'JWT_ACCESS_SECRET',
      'dev-access-secret',
    );
    const refreshSecret = getSecret(
      this.configService,
      'JWT_REFRESH_SECRET',
      'dev-refresh-secret',
    );
    const accessTtl = toJwtTtl(
      this.configService.get<string>('JWT_ACCESS_TTL'),
      '15m',
    );
    const refreshTtl = toJwtTtl(
      this.configService.get<string>('JWT_REFRESH_TTL'),
      '7d',
    );

    const accessPayload: JwtAccessPayload = { sub: user.id, email: user.email };
    const refreshPayload: JwtRefreshPayload = { sub: user.id, typ: 'refresh' };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(accessPayload, {
        secret: accessSecret,
        expiresIn: accessTtl,
      }),
      this.jwtService.signAsync(refreshPayload, {
        secret: refreshSecret,
        expiresIn: refreshTtl,
      }),
    ]);

    return { accessToken, refreshToken };
  }

  async verifyRefreshToken(token: string): Promise<JwtRefreshPayload> {
    const refreshSecret = getSecret(
      this.configService,
      'JWT_REFRESH_SECRET',
      'dev-refresh-secret',
    );
    try {
      const payload = await this.jwtService.verifyAsync<JwtRefreshPayload>(
        token,
        { secret: refreshSecret },
      );
      if (payload.typ !== 'refresh') throw new Error('invalid token type');
      return payload;
    } catch {
      throw new UnauthorizedException('unauthorized');
    }
  }
}
