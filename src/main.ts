import { NestFactory } from '@nestjs/core';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { join } from 'node:path';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { flattenValidationErrors } from './common/validation/validation-errors';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const configService = app.get(ConfigService);
  const frontendUrl = configService.get<string>('FRONTEND_URL');
  const allowedOriginsRaw = configService.get<string>('CORS_ALLOWED_ORIGINS');
  const allowedOrigins = [
    ...(allowedOriginsRaw
      ? allowedOriginsRaw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : []),
    ...(frontendUrl ? [frontendUrl] : []),
  ];
  const uniqueAllowedOrigins = Array.from(new Set(allowedOrigins));
  if (uniqueAllowedOrigins.length === 0)
    throw new Error('CORS_ALLOWED_ORIGINS or FRONTEND_URL is required');
  app.enableCors({
    origin:
      uniqueAllowedOrigins.length > 0
        ? (origin, callback) => {
            if (!origin) return callback(null, true);
            if (uniqueAllowedOrigins.includes(origin))
              return callback(null, true);
            return callback(new Error('Not allowed by CORS'), false);
          }
        : false,
    credentials: true,
  });
  app.useStaticAssets(join(process.cwd(), 'public'));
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
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
