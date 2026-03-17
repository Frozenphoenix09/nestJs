import request from 'supertest';
import type { INestApplication } from '@nestjs/common';
import {
  bootstrapE2eApp,
  getHttpServer,
  registerUser,
  resetDatabase,
} from './e2e-helpers';

describe('ExamGrading (e2e)', () => {
  let app: INestApplication;
  let accessToken: string;
  let examId: number;
  let promptId: number;
  let gradingId: number;
  let manualGradingId: number;

  beforeAll(async () => {
    const boot = await bootstrapE2eApp();
    app = boot.app;
    await resetDatabase(boot.dataSource);
    ({ accessToken } = await registerUser(app));

    const examRes = await request(getHttpServer(app))
      .post('/exam')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ title: 'Exam for grading', content: 'Exam content' })
      .expect(201);
    examId = (examRes.body as { id: number }).id;

    const promptRes = await request(getHttpServer(app))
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
        categoryId: 'default',
        messages: [{ role: 'system', content: 'You are a grader.' }],
        modelProvider: 'OpenAI',
      })
      .expect(201);
    promptId = (promptRes.body as { id: number }).id;
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /exam-grading without token returns 401', async () => {
    await request(getHttpServer(app)).get('/exam-grading').expect(401);
  });

  it('POST /exam-grading', async () => {
    const res = await request(getHttpServer(app))
      .post('/exam-grading')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        examId,
        promptId,
        score: 7.5,
        evaluation: 'Manual grading',
        gradedBy: 'human',
        status: 'completed',
      })
      .expect(201);

    const body = res.body as { id: number; status: string; score: number };
    expect(typeof body.id).toBe('number');
    expect(body.status).toBe('completed');
    expect(body.score).toBe(7.5);
    manualGradingId = body.id;
  });

  it('GET /exam-grading', async () => {
    const res = await request(getHttpServer(app))
      .get('/exam-grading')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    const body = res.body as Array<{ id: number }>;
    expect(Array.isArray(body)).toBe(true);
    expect(body.some((g) => g.id === manualGradingId)).toBe(true);
  });

  it('POST /exam-grading/grade', async () => {
    const res = await request(getHttpServer(app))
      .post('/exam-grading/grade')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ examId, promptId })
      .expect(200);

    const body = res.body as {
      id: number;
      examId: number;
      promptId: number;
      status: string;
      gradedBy: string | null;
    };
    expect(typeof body.id).toBe('number');
    expect(body.examId).toBe(examId);
    expect(body.promptId).toBe(promptId);
    expect(body.status).toBe('completed');
    expect(body.gradedBy).toBe('OpenAI');
    gradingId = body.id;
  });

  it('GET /exam-grading/:id', async () => {
    const res = await request(getHttpServer(app))
      .get(`/exam-grading/${gradingId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect((res.body as { id: number }).id).toBe(gradingId);
  });

  it('PATCH /exam-grading/:id', async () => {
    const res = await request(getHttpServer(app))
      .patch(`/exam-grading/${manualGradingId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ status: 'archived' })
      .expect(200);

    expect(res.body).toEqual(
      expect.objectContaining({
        id: manualGradingId,
        status: 'archived',
      }),
    );
  });

  it('GET /exam-grading/exam/:examId', async () => {
    const res = await request(getHttpServer(app))
      .get(`/exam-grading/exam/${examId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    const body = res.body as Array<{ id: number }>;
    expect(Array.isArray(body)).toBe(true);
    expect(body.some((g) => g.id === gradingId)).toBe(true);
  });

  it('GET /exam-grading/prompt/:promptId', async () => {
    const res = await request(getHttpServer(app))
      .get(`/exam-grading/prompt/${promptId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    const body = res.body as Array<{ id: number }>;
    expect(Array.isArray(body)).toBe(true);
    expect(body.some((g) => g.id === gradingId)).toBe(true);
  });

  it('POST /exam-grading/grade with invalid body returns 400', async () => {
    await request(getHttpServer(app))
      .post('/exam-grading/grade')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ examId: 0, promptId })
      .expect(400);
  });

  it('GET /exam-grading/:id with invalid id returns 400', async () => {
    await request(getHttpServer(app))
      .get('/exam-grading/abc')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(400);
  });

  it('GET /exam-grading/:id returns 404 for non-existing id', async () => {
    await request(getHttpServer(app))
      .get('/exam-grading/999999')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(404);
  });

  it('DELETE /exam-grading/:id', async () => {
    await request(getHttpServer(app))
      .delete(`/exam-grading/${manualGradingId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    await request(getHttpServer(app))
      .get(`/exam-grading/${manualGradingId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(404);
  });
});
