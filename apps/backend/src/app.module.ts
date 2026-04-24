import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { AdsModule } from './ads/ads.module';
import { CaptiveModule } from './captive/captive.module';
import { SessionsModule } from './sessions/sessions.module';
import { MikrotikModule } from './mikrotik/mikrotik.module';
import { StatsModule } from './stats/stats.module';
import { BusinessesModule } from './businesses/businesses.module';

@Module({
  imports: [PrismaModule, AuthModule, AdsModule, CaptiveModule, SessionsModule, MikrotikModule, StatsModule, BusinessesModule],
})
export class AppModule {}
