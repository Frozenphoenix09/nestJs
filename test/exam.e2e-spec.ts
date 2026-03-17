import request from 'supertest';
import type { INestApplication } from '@nestjs/common';
import {
  bootstrapE2eApp,
  getHttpServer,
  registerUser,
  resetDatabase,
} from './e2e-helpers';

describe('Exam (e2e)', () => {
  let app: INestApplication;
  let accessToken: string;
  let examId: number;

  beforeAll(async () => {
    const boot = await bootstrapE2eApp();
    app = boot.app;
    await resetDatabase(boot.dataSource);
    ({ accessToken } = await registerUser(app));
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /exam without token returns 401', async () => {
    await request(getHttpServer(app)).get('/exam').expect(401);
  });

  it('POST /exam', async () => {
    const res = await request(getHttpServer(app))
      .post('/exam')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ title: 'Exam 1', content: 'Answer goes here' })
      .expect(201);

    const body = res.body as { id: number; title: string; content: string };
    expect(typeof body.id).toBe('number');
    expect(body.title).toBe('Exam 1');
    expect(body.content).toBe('Answer goes here');
    examId = body.id;
  });

  it('POST /exam with invalid body returns 400', async () => {
    await request(getHttpServer(app))
      .post('/exam')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ content: 'Missing title' })
      .expect(400);
  });

  it('GET /exam', async () => {
    const res = await request(getHttpServer(app))
      .get('/exam')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    const body = res.body as unknown[];
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThanOrEqual(1);
  });

  it('GET /exam/:id', async () => {
    const res = await request(getHttpServer(app))
      .get(`/exam/${examId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    const body = res.body as { id: number };
    expect(body.id).toBe(examId);
  });

  it('GET /exam/:id returns 404 for non-existing id', async () => {
    await request(getHttpServer(app))
      .get('/exam/999999')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(404);
  });

  it('PATCH /exam/:id', async () => {
    const res = await request(getHttpServer(app))
      .patch(`/exam/${examId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ title: 'Exam 1 Updated' })
      .expect(200);

    expect(res.body).toEqual(
      expect.objectContaining({
        id: examId,
        title: 'Exam 1 Updated',
      }),
    );
  });

  it('PATCH /exam/:id with invalid id returns 400', async () => {
    await request(getHttpServer(app))
      .patch('/exam/0')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ title: 'x' })
      .expect(400);
  });

  it('GET /exam/:id with invalid id returns 400', async () => {
    await request(getHttpServer(app))
      .get('/exam/abc')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(400);
  });

  it('DELETE /exam/:id', async () => {
    await request(getHttpServer(app))
      .delete(`/exam/${examId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    await request(getHttpServer(app))
      .get(`/exam/${examId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(404);
  });
});
