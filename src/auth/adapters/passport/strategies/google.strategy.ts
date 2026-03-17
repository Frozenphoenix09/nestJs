import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-google-oauth20';
import { AuthService } from '../../../application/auth.service';

type GoogleProfile = {
  emails?: Array<{ value: string }>;
};

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(
    configService: ConfigService,
    private readonly authService: AuthService,
  ) {
    const prod = configService.get<string>('NODE_ENV') === 'production';
    const clientID =
      configService.get<string>('GOOGLE_CLIENT_ID') ??
      (prod ? '' : 'dev-google-client-id');
    const clientSecret =
      configService.get<string>('GOOGLE_CLIENT_SECRET') ??
      (prod ? '' : 'dev-google-client-secret');
    if (prod && (!clientID || !clientSecret))
      throw new Error(
        'GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are required in production',
      );

    super({
      clientID,
      clientSecret,
      callbackURL: configService.get<string>(
        'GOOGLE_CALLBACK_URL',
        'http://localhost:3000/auth/google/callback',
      ),
      scope: ['email', 'profile'],
    });
  }

  async validate(
    _accessToken: string,
    _refreshToken: string,
    profile: GoogleProfile,
  ) {
    const email = profile.emails?.[0]?.value;
    if (!email) throw new UnauthorizedException('google account has no email');
    const user = await this.authService.validateGoogleUser({ email });
    return { id: user.id, email: user.email };
  }
}
