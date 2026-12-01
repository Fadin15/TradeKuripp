import { AnalyticsService } from './analytics.service';
jest.mock('../auth/jwt-auth.guard', () => ({ JwtAuthGuard: class { canActivate() { return true; } } }));
import { Test, TestingModule } from '@nestjs/testing';
import { AnalyticsController } from './analytics.controller';

describe('AnalyticsController', () => {
  let controller: AnalyticsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AnalyticsController],
      providers: [{ provide: AnalyticsService, useValue: {} }],
    }).compile();

    controller = module.get<AnalyticsController>(AnalyticsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
