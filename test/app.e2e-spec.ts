import request from 'supertest';
import { bootstrapE2eApp, getHttpServer } from './e2e-helpers';

describe('AppController (e2e)', () => {
  let app: import('@nestjs/common').INestApplication;

  beforeAll(async () => {
    ({ app } = await bootstrapE2eApp());
  });

  afterAll(async () => {
    await app.close();
  });

  it('/auth/me (GET) should return 401 without token', () => {
    return request(getHttpServer(app)).get('/auth/me').expect(401);
  });
});
