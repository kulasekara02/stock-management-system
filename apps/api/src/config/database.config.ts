import { registerAs } from '@nestjs/config';
import { DataSource, DataSourceOptions } from 'typeorm';

export const databaseConfig = registerAs('database', () => ({
  type: 'oracle' as const,
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '1521', 10),
  serviceName: process.env.DB_SERVICE_NAME || 'FREEPDB1',
  username: process.env.DB_USERNAME || 'stock_user',
  password: process.env.DB_PASSWORD || '',
  poolMin: parseInt(process.env.DB_POOL_MIN || '2', 10),
  poolMax: parseInt(process.env.DB_POOL_MAX || '10', 10),
  synchronize: process.env.NODE_ENV === 'development',
  logging: process.env.NODE_ENV === 'development',
}));

export type DatabaseConfig = ReturnType<typeof databaseConfig>;

// TypeORM DataSource for CLI commands (migrations)
const dataSourceOptions: DataSourceOptions = {
  type: 'oracle',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '1521', 10),
  serviceName: process.env.DB_SERVICE_NAME || 'FREEPDB1',
  username: process.env.DB_USERNAME || 'stock_user',
  password: process.env.DB_PASSWORD || '',
  entities: ['src/**/*.entity.ts'],
  migrations: ['src/database/migrations/*.ts'],
  synchronize: false,
  logging: true,
};

export const AppDataSource = new DataSource(dataSourceOptions);
