import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { HealthController } from './health/health.controller';
import { AuthModule } from './auth/auth.module';
import { AccountsModule } from './accounts/accounts.module';
import { TradesModule } from './trades/trades.module';
import { SetupsModule } from './setups/setups.module';
import { SessionsModule } from './sessions/sessions.module';
import { TagsModule } from './tags/tags.module';
import { PsychologyModule } from './psychology/psychology.module';
import { MistakesModule } from './mistakes/mistakes.module';
import { JournalModule } from './journal/journal.module';
import { ScreenshotsModule } from './screenshots/screenshots.module';
import { AnalyticsModule } from './analytics/analytics.module';

@Module({
  imports: [PrismaModule, AuthModule, AccountsModule, TradesModule, SetupsModule, SessionsModule, TagsModule, PsychologyModule, MistakesModule, JournalModule, ScreenshotsModule, AnalyticsModule],
  controllers: [AppController, HealthController],
  providers: [AppService],
})
export class AppModule {}
