import 'dotenv/config';
import { DataSource } from 'typeorm';

const prod = process.env.NODE_ENV === 'production';
const host = process.env.DB_HOST ?? (prod ? '' : 'localhost');
const username = process.env.DB_USER ?? (prod ? '' : 'postgres');
const password = process.env.DB_PASSWORD ?? (prod ? '' : 'postgres');
const database = process.env.DB_NAME ?? (prod ? '' : 'module_in_nest');
if (prod && (!host || !username || !password || !database))
  throw new Error(
    'DB_HOST, DB_USER, DB_PASSWORD, DB_NAME are required in production',
  );

const dataSource = new DataSource({
  type: 'postgres',
  host,
  port: Number(process.env.DB_PORT ?? 5432),
  username,
  password,
  database,
  entities: ['src/**/*.entity{.ts,.js}'],
  migrations: ['src/migrations/*{.ts,.js}'],
  migrationsTableName: 'typeorm_migrations',
  synchronize: false,
});

export default dataSource;
