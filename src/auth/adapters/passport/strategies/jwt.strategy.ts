import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

type JwtAccessPayload = { sub: string; email: string };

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

function getCookieValue(req: unknown, name: string): string | null {
  const cookieHeader =
    typeof req === 'object' && req !== null && 'headers' in req
      ? (req as { headers?: { cookie?: unknown } }).headers?.cookie
      : undefined;
  if (typeof cookieHeader !== 'string' || cookieHeader.length === 0)
    return null;

  for (const part of cookieHeader.split(';')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex);
    if (key !== name) continue;
    const value = trimmed.slice(eqIndex + 1);
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  }
  return null;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        (req) => getCookieValue(req, 'access_token'),
      ]),
      secretOrKey: getSecret(
        configService,
        'JWT_ACCESS_SECRET',
        'dev-access-secret',
      ),
    });
  }

  validate(payload: JwtAccessPayload) {
    return { userId: payload.sub, email: payload.email };
  }
}
