import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { JwtAuthGuard } from '../adapters/passport/guards/jwt.guard';
import { GoogleAuthGuard } from '../adapters/passport/guards/google.guard';
import { LocalAuthGuard } from '../adapters/passport/guards/local.guard';
import { AuthService } from '../application/auth.service';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';
import { RegisterDto } from './dto/register.dto';

function isProdEnv(configService: ConfigService): boolean {
  return configService.get<string>('NODE_ENV') === 'production';
}

type CookieSameSite = 'lax' | 'strict' | 'none';

function getCookieValue(req: Request, name: string): string | null {
  const cookieHeader = req.headers.cookie;
  if (!cookieHeader) return null;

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

function getAuthCookieOptions(configService: ConfigService): {
  httpOnly: true;
  secure: boolean;
  sameSite: CookieSameSite;
  path: string;
} & {
  domain?: string;
} {
  const prod = isProdEnv(configService);
  const sameSite = (configService.get<string>('AUTH_COOKIE_SAMESITE') ??
    (prod ? 'lax' : 'lax')) as CookieSameSite;
  if (sameSite !== 'lax' && sameSite !== 'strict' && sameSite !== 'none')
    throw new Error('AUTH_COOKIE_SAMESITE must be lax|strict|none');

  const secureRaw = configService.get<string>('AUTH_COOKIE_SECURE');
  const secure = secureRaw ? secureRaw === 'true' : prod;
  if (sameSite === 'none' && !secure)
    throw new Error('SameSite=None requires Secure cookies');

  const domain = configService.get<string>('AUTH_COOKIE_DOMAIN')?.trim();
  return {
    httpOnly: true as const,
    secure,
    sameSite,
    path: '/',
    ...(domain ? { domain } : {}),
  };
}

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Post('register')
  register(@Body() body: RegisterDto) {
    return this.authService.register({
      email: body.email,
      password: body.password,
    });
  }

  @Post('login')
  @HttpCode(200)
  @UseGuards(LocalAuthGuard)
  login(@Body() _body: LoginDto, @Req() request: Request) {
    return this.authService.loginWithUser(
      request.user as { id: string; email: string },
    );
  }

  @Post('refresh')
  @HttpCode(200)
  refresh(@Body() body: RefreshDto) {
    return this.authService.refresh(body.refreshToken);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@Req() request: Request): unknown {
    return request.user as unknown;
  }

  @Get('google')
  @UseGuards(GoogleAuthGuard)
  googleAuth() {}

  @Get('google/callback')
  @UseGuards(GoogleAuthGuard)
  async googleCallback(@Req() request: Request, @Res() response: Response) {
    const result = await this.authService.loginWithUser(
      request.user as { id: string; email: string },
    );
    const prod = isProdEnv(this.configService);
    const frontendUrl = this.configService.get<string>(
      'FRONTEND_URL',
      prod ? '' : 'http://localhost:5173',
    );
    if (!frontendUrl) throw new Error('FRONTEND_URL is required in production');

    const cookieOptions = getAuthCookieOptions(this.configService);
    response.cookie('access_token', result.accessToken, cookieOptions);
    response.cookie('refresh_token', result.refreshToken, cookieOptions);

    return response.redirect(`${frontendUrl}/login`);
  }

  @Post('refresh-cookie')
  @HttpCode(200)
  async refreshCookie(@Req() request: Request, @Res() response: Response) {
    const refreshToken = getCookieValue(request, 'refresh_token');
    if (!refreshToken)
      return response.status(401).json({ message: 'unauthorized' });

    const result = await this.authService.refresh(refreshToken);

    const cookieOptions = getAuthCookieOptions(this.configService);
    response.cookie('access_token', result.accessToken, cookieOptions);
    response.cookie('refresh_token', result.refreshToken, cookieOptions);

    return response.json({
      user: result.user,
      accessToken: result.accessToken,
    });
  }
}
