import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CreateShipmentTables1720239281000 } from './migrations/1720239281000-CreateShipmentTables';
import { ShipmentModule } from './shipment/shipment.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432', 10),
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'your_postgres_password',
      database: process.env.DB_DATABASE || 'postgres',
      autoLoadEntities: true,
      synchronize: false,
      migrations: [CreateShipmentTables1720239281000],
      migrationsRun: true,
    }),
    ShipmentModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }

