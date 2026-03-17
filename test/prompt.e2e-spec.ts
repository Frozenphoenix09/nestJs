import request from 'supertest';
import type { INestApplication } from '@nestjs/common';
import {
  bootstrapE2eApp,
  getHttpServer,
  registerUser,
  resetDatabase,
} from './e2e-helpers';

describe('Prompt (e2e)', () => {
  let app: INestApplication;
  let accessToken: string;
  let promptId: number;

  beforeAll(async () => {
    const boot = await bootstrapE2eApp();
    app = boot.app;
    await resetDatabase(boot.dataSource);
    ({ accessToken } = await registerUser(app));
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /prompt without token returns 401', async () => {
    await request(getHttpServer(app)).get('/prompt').expect(401);
  });

  it('POST /prompt', async () => {
    const res = await request(getHttpServer(app))
      .post('/prompt')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        purpose: 'Grade essay',
        instruction: 'Be strict',
        priority: 1,
        domain: 'education',
        stop: ['STOP'],
        model: 'gpt-4o-mini',
        temperature: 0.2,
        presencePenalty: 0,
        maxTokens: 256,
        frequencyPenalty: 0,
        topP: 1,
        isDefault: true,
        categoryId: 'default',
        release: true,
        messages: [
          { role: 'system', content: 'You are a grader.' },
          { role: 'user', content: 'Please grade the exam.' },
        ],
        modelProvider: 'OpenAI',
      })
      .expect(201);

    const body = res.body as { id: number; purpose: string; domain: string };
    expect(typeof body.id).toBe('number');
    expect(body.purpose).toBe('Grade essay');
    expect(body.domain).toBe('education');
    promptId = body.id;
  });

  it('POST /prompt with invalid body returns 400', async () => {
    await request(getHttpServer(app))
      .post('/prompt')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ purpose: 'Missing required fields' })
      .expect(400);
  });

  it('GET /prompt', async () => {
    const res = await request(getHttpServer(app))
      .get('/prompt')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    const body = res.body as unknown[];
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThanOrEqual(1);
  });

  it('GET /prompt/:id', async () => {
    const res = await request(getHttpServer(app))
      .get(`/prompt/${promptId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    const body = res.body as { id: number };
    expect(body.id).toBe(promptId);
  });

  it('GET /prompt/:id returns 404 for non-existing id', async () => {
    await request(getHttpServer(app))
      .get('/prompt/999999')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(404);
  });

  it('GET /prompt/:id with invalid id returns 400', async () => {
    await request(getHttpServer(app))
      .get('/prompt/abc')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(400);
  });

  it('PATCH /prompt/:id', async () => {
    const res = await request(getHttpServer(app))
      .patch(`/prompt/${promptId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ purpose: 'Grade essay v2' })
      .expect(200);

    expect(res.body).toEqual(
      expect.objectContaining({
        id: promptId,
        purpose: 'Grade essay v2',
      }),
    );
  });

  it('PATCH /prompt/:id with invalid id returns 400', async () => {
    await request(getHttpServer(app))
      .patch('/prompt/0')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ purpose: 'x' })
      .expect(400);
  });

  it('DELETE /prompt/:id', async () => {
    await request(getHttpServer(app))
      .delete(`/prompt/${promptId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    await request(getHttpServer(app))
      .get(`/prompt/${promptId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(404);
  });
});
