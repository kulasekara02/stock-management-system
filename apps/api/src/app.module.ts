import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CacheModule } from '@nestjs/cache-manager';
import { BullModule } from '@nestjs/bull';

import { appConfig } from './config/app.config';
import { databaseConfig } from './config/database.config';
import { jwtConfig } from './config/jwt.config';
import { redisConfig } from './config/redis.config';
import { DatabaseModule } from './database/database.module';

import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { ItemsModule } from './modules/items/items.module';
import { WarehousesModule } from './modules/warehouses/warehouses.module';
import { SuppliersModule } from './modules/suppliers/suppliers.module';
import { CustomersModule } from './modules/customers/customers.module';
import { PurchaseOrdersModule } from './modules/purchase-orders/purchase-orders.module';
import { SalesOrdersModule } from './modules/sales-orders/sales-orders.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { TransfersModule } from './modules/transfers/transfers.module';
import { AdjustmentsModule } from './modules/adjustments/adjustments.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { ReportsModule } from './modules/reports/reports.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { SettingsModule } from './modules/settings/settings.module';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, databaseConfig, jwtConfig, redisConfig],
      envFilePath: ['.env.local', '.env'],
    }),

    // Database
    TypeOrmModule.forRootAsync({
      useFactory: () => ({
        type: 'oracle',
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '1521', 10),
        serviceName: process.env.DB_SERVICE_NAME || 'FREEPDB1',
        username: process.env.DB_USER || process.env.DB_USERNAME || 'stock_user',
        password: process.env.DB_PASSWORD || '',
        synchronize: process.env.NODE_ENV === 'development',
        logging: process.env.NODE_ENV === 'development',
        autoLoadEntities: true,
        poolSize: parseInt(process.env.DB_POOL_MAX || '10', 10),
        extra: {
          // Connection timeout settings
          connectTimeout: 30000,
          retryAttempts: 5,
          retryDelay: 3000,
        },
      }),
    }),

    // Cache
    CacheModule.register({
      isGlobal: true,
    }),

    // Queue
    BullModule.forRoot({
      redis: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379', 10),
        password: process.env.REDIS_PASSWORD || undefined,
      },
    }),

    // Database module
    DatabaseModule,

    // Feature modules
    AuthModule,
    UsersModule,
    ItemsModule,
    WarehousesModule,
    SuppliersModule,
    CustomersModule,
    PurchaseOrdersModule,
    SalesOrdersModule,
    InventoryModule,
    TransfersModule,
    AdjustmentsModule,
    DashboardModule,
    ReportsModule,
    NotificationsModule,
    SettingsModule,
  ],
})
export class AppModule {}
