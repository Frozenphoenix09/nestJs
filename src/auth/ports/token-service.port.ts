export type JwtAccessPayload = { sub: string; email: string };
export type JwtRefreshPayload = { sub: string; typ: 'refresh' };

export interface TokenService {
  issueTokens(user: { id: string; email: string }): Promise<{
    accessToken: string;
    refreshToken: string;
  }>;

  verifyRefreshToken(token: string): Promise<JwtRefreshPayload>;
}

export const TOKEN_SERVICE = Symbol('TOKEN_SERVICE');
