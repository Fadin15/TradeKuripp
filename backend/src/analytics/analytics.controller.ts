import {
  Controller,
  Get,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';

import { AnalyticsService } from './analytics.service';
import { AnalyticsQueryDto } from './dto/analytics-query.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

interface AuthenticatedRequest extends Request {
  user: {
    userId: string;
  };
}

@ApiTags('Analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(
    private readonly analyticsService: AnalyticsService,
  ) {}



  @Get('summary')
  getSummary(
    @Req() req: AuthenticatedRequest,
    @Query() query: AnalyticsQueryDto,
  ) {
    return this.analyticsService.getSummary(
      req.user.userId,
      query,
    );
  }

  @Get('equity-curve')
getEquityCurve(
  @Req() req: AuthenticatedRequest,
  @Query() query: AnalyticsQueryDto,
) {
  return this.analyticsService.getEquityCurve(
    req.user.userId,
    query,
  );
}


@Get('by-setup')
getBySetup(
  @Req() req: AuthenticatedRequest,
  @Query() query: AnalyticsQueryDto,
) {
  return this.analyticsService.getBySetup(
    req.user.userId,
    query,
  );
}


@Get('by-session')
getBySession(
  @Req() req: AuthenticatedRequest,
  @Query() query: AnalyticsQueryDto,
) {
  return this.analyticsService.getBySession(
    req.user.userId,
    query,
  );
}


@Get('calendar')
getCalendar(
  @Req() req: AuthenticatedRequest,
  @Query() query: AnalyticsQueryDto,
) {
  return this.analyticsService.getCalendar(
    req.user.userId,
    query,
  );
}

@Get('by-direction')
getByDirection(
  @Req() req: AuthenticatedRequest,
  @Query() query: AnalyticsQueryDto,
) {
  return this.analyticsService.getByDirection(
    req.user.userId,
    query,
  );
}

@Get('r-distribution')
getRDistribution(
  @Req() req: AuthenticatedRequest,
  @Query() query: AnalyticsQueryDto,
) {
  return this.analyticsService.getRDistribution(
    req.user.userId,
    query,
  );
}
@Get('by-symbol')
getBySymbol(
  @Req() req: AuthenticatedRequest,
  @Query() query: AnalyticsQueryDto,
) {
  return this.analyticsService.getBySymbol(
    req.user.userId,
    query,
  );
}


}