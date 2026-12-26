import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ShipmentsModule } from './shipments/shipments.module';
import { QuotesModule } from './quotes/quotes.module';
import { TrackingModule } from './tracking/tracking.module';

const REQUIRED_ENV = ['DATABASE_URL', 'JWT_SECRET'] as const;

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: (config: Record<string, unknown>) => {
        const missing = REQUIRED_ENV.filter((key) => !config[key]);
        if (missing.length > 0) {
          throw new Error(
            `Missing required environment variable(s): ${missing.join(', ')}. Copy backend/.env.example to backend/.env and fill in the values.`,
          );
        }
        return config;
      },
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    ShipmentsModule,
    QuotesModule,
    TrackingModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
