import request from 'supertest';
import type { INestApplication } from '@nestjs/common';
import {
  bootstrapE2eApp,
  getHttpServer,
  loginUser,
  registerUser,
  resetDatabase,
} from './e2e-helpers';

describe('Auth (e2e)', () => {
  let app: INestApplication;
  let accessToken: string;
  let refreshToken: string;
  let email: string;
  let password: string;

  beforeAll(async () => {
    const boot = await bootstrapE2eApp();
    app = boot.app;
    await resetDatabase(boot.dataSource);
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /auth/register', async () => {
    const res = await registerUser(app);
    email = res.email;
    password = res.password;
    accessToken = res.accessToken;
    refreshToken = res.refreshToken;

    expect(typeof res.user.id).toBe('string');
    expect(res.user.email).toBe(email);
    expect(typeof accessToken).toBe('string');
    expect(typeof refreshToken).toBe('string');
  });

  it('POST /auth/register with invalid body returns 400', async () => {
    await request(getHttpServer(app))
      .post('/auth/register')
      .send({ email: 'bad@test.local' })
      .expect(400);
  });

  it('POST /auth/register duplicate returns 409', async () => {
    await request(getHttpServer(app))
      .post('/auth/register')
      .send({ email, password })
      .expect(409);
  });

  it('POST /auth/login', async () => {
    const res = await loginUser(app, { email, password });
    expect(res.user.email).toBe(email);
    expect(typeof res.accessToken).toBe('string');
    expect(typeof res.refreshToken).toBe('string');
    accessToken = res.accessToken;
    refreshToken = res.refreshToken;
  });

  it('POST /auth/login with wrong password returns 401', async () => {
    await request(getHttpServer(app))
      .post('/auth/login')
      .send({ email, password: `${password}-wrong` })
      .expect(401);
  });

  it('GET /auth/me with bearer token', async () => {
    const res = await request(getHttpServer(app))
      .get('/auth/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    const body = res.body as { userId: string; email: string };
    expect(typeof body.userId).toBe('string');
    expect(body.email).toBe(email);
  });

  it('GET /auth/me with cookie token', async () => {
    const res = await request(getHttpServer(app))
      .get('/auth/me')
      .set('Cookie', `access_token=${encodeURIComponent(accessToken)}`)
      .expect(200);

    const body = res.body as { userId: string; email: string };
    expect(typeof body.userId).toBe('string');
    expect(body.email).toBe(email);
  });

  it('POST /auth/refresh', async () => {
    const res = await request(getHttpServer(app))
      .post('/auth/refresh')
      .send({ refreshToken })
      .expect(200);

    const body = res.body as { accessToken: string; refreshToken: string };
    expect(typeof body.accessToken).toBe('string');
    expect(typeof body.refreshToken).toBe('string');
    refreshToken = body.refreshToken;
  });

  it('POST /auth/refresh with invalid token returns 401', async () => {
    await request(getHttpServer(app))
      .post('/auth/refresh')
      .send({ refreshToken: `${refreshToken}-tampered` })
      .expect(401);
  });

  it('POST /auth/refresh-cookie', async () => {
    const res = await request(getHttpServer(app))
      .post('/auth/refresh-cookie')
      .set('Cookie', `refresh_token=${encodeURIComponent(refreshToken)}`)
      .expect(200);

    const body = res.body as { accessToken: string };
    expect(typeof body.accessToken).toBe('string');
    expect(Array.isArray(res.headers['set-cookie'])).toBe(true);
  });

  it('POST /auth/refresh-cookie without cookie returns 401', async () => {
    await request(getHttpServer(app)).post('/auth/refresh-cookie').expect(401);
  });

  it('GET /auth/google redirects', async () => {
    await request(getHttpServer(app)).get('/auth/google').expect(302);
  });

  it('GET /auth/google/callback is not 404', async () => {
    const res = await request(getHttpServer(app))
      .get('/auth/google/callback')
      .redirects(0);
    expect(res.status).not.toBe(404);
  });
});
