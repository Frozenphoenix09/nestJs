import {
  BadRequestException,
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter';
import { flattenValidationErrors } from '../src/common/validation/validation-errors';

let didSync = false;

export function setDefaultTestEnv() {
  process.env.NODE_ENV ??= 'test';
  process.env.PORT ??= '3000';

  process.env.DB_HOST ??= 'localhost';
  process.env.DB_PORT ??= '5432';
  process.env.DB_USER ??= 'postgres';
  process.env.DB_PASSWORD ??= 'postgres';
  process.env.DB_NAME ??= 'module_in_nest';
  process.env.DB_MIGRATIONS_RUN ??= 'false';
  process.env.DB_SYNC ??= 'true';

  process.env.JWT_ACCESS_SECRET ??= 'test-access-secret';
  process.env.JWT_REFRESH_SECRET ??= 'test-refresh-secret';
  process.env.JWT_ACCESS_TTL ??= '15m';
  process.env.JWT_REFRESH_TTL ??= '7d';

  process.env.FRONTEND_URL ??= 'http://localhost:5173';
  process.env.CORS_ALLOWED_ORIGINS ??= 'http://localhost:5173';

  process.env.GOOGLE_CLIENT_ID ??= 'test-google-client-id';
  process.env.GOOGLE_CLIENT_SECRET ??= 'test-google-client-secret';
  process.env.GOOGLE_CALLBACK_URL ??=
    'http://localhost:3000/auth/google/callback';
}

export async function bootstrapE2eApp(): Promise<{
  app: INestApplication;
  dataSource: DataSource;
}> {
  setDefaultTestEnv();

  const moduleFixture = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleFixture.createNestApplication();
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
      exceptionFactory: (errors) =>
        new BadRequestException({
          message: 'Dữ liệu không hợp lệ',
          errors: flattenValidationErrors(errors),
        }),
    }),
  );

  await app.init();
  const dataSource = app.get(DataSource);
  if (!didSync) {
    await dataSource.synchronize(true);
    didSync = true;
  }

  return {
    app,
    dataSource,
  };
}

export function getHttpServer(app: INestApplication): App {
  return app.getHttpServer() as App;
}

export async function resetDatabase(dataSource: DataSource): Promise<void> {
  const runner = dataSource.createQueryRunner();
  await runner.connect();
  try {
    const uniqueTableNames = Array.from(
      new Set(
        dataSource.entityMetadatas
          .map((m) => m.tableName)
          .filter((name) => name !== 'typeorm_migrations'),
      ),
    );

    if (uniqueTableNames.length === 0) return;

    const quoteTableName = (name: string) =>
      name
        .split('.')
        .map((p) => `"${p.replaceAll('"', '""')}"`)
        .join('.');

    await runner.query(
      `TRUNCATE TABLE ${uniqueTableNames
        .sort()
        .map(quoteTableName)
        .join(', ')} RESTART IDENTITY CASCADE;`,
    );
  } finally {
    await runner.release();
  }
}

export async function registerUser(
  app: INestApplication,
  input?: { email?: string; password?: string },
) {
  const email =
    input?.email ??
    `e2e_${Date.now()}_${Math.random().toString(16).slice(2)}@test.local`;
  const password = input?.password ?? 'Password123!';

  const res = await request(getHttpServer(app))
    .post('/auth/register')
    .send({ email, password })
    .expect(201);

  const body = res.body as {
    user: { id: string; email: string };
    accessToken: string;
    refreshToken: string;
  };

  return {
    email,
    password,
    user: body.user,
    accessToken: body.accessToken,
    refreshToken: body.refreshToken,
  };
}

export async function loginUser(
  app: INestApplication,
  input: { email: string; password: string },
) {
  const res = await request(getHttpServer(app))
    .post('/auth/login')
    .send({ email: input.email, password: input.password })
    .expect(200);

  const body = res.body as {
    user: { id: string; email: string };
    accessToken: string;
    refreshToken: string;
  };

  return {
    user: body.user,
    accessToken: body.accessToken,
    refreshToken: body.refreshToken,
  };
}
