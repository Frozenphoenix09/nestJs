import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { ExamGradingModule } from './exam-grading/exam-grading.module';
import { ExamModule } from './exam/exam.module';
import { PromptModule } from './prompt/prompt.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const prod = config.get<string>('NODE_ENV') === 'production';
        const host = config.get<string>('DB_HOST') ?? (prod ? '' : 'localhost');
        const username =
          config.get<string>('DB_USER') ?? (prod ? '' : 'postgres');
        const password =
          config.get<string>('DB_PASSWORD') ?? (prod ? '' : 'postgres');
        const database =
          config.get<string>('DB_NAME') ?? (prod ? '' : 'module_in_nest');
        if (prod && (!host || !username || !password || !database))
          throw new Error(
            'DB_HOST, DB_USER, DB_PASSWORD, DB_NAME are required in production',
          );

        const dbSync = config.get<string>('DB_SYNC', 'false') === 'true';
        const dbMigrationsRun =
          config.get<string>('DB_MIGRATIONS_RUN', 'false') === 'true';
        if (dbSync && dbMigrationsRun)
          throw new Error('Cannot enable both DB_SYNC and DB_MIGRATIONS_RUN');
        if (prod && dbSync)
          throw new Error('DB_SYNC must be false in production');

        return {
          type: 'postgres',
          host,
          port: config.get<number>('DB_PORT', 5432),
          username,
          password,
          database,
          autoLoadEntities: true,
          synchronize: dbSync,
          migrations: prod
            ? ['dist/migrations/*{.js}']
            : ['src/migrations/*{.ts,.js}'],
          migrationsTableName: 'typeorm_migrations',
          migrationsRun: dbMigrationsRun,
        };
      },
    }),
    AuthModule,
    ExamModule,
    PromptModule,
    ExamGradingModule,
  ],
})
export class AppModule {}
