import { ScreenshotsService } from './screenshots.service';
jest.mock('../auth/jwt-auth.guard', () => ({ JwtAuthGuard: class { canActivate() { return true; } } }));
import { Test, TestingModule } from '@nestjs/testing';
import { ScreenshotsController } from './screenshots.controller';

describe('ScreenshotsController', () => {
  let controller: ScreenshotsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ScreenshotsController],
      providers: [{ provide: ScreenshotsService, useValue: {} }],
    }).compile();

    controller = module.get<ScreenshotsController>(ScreenshotsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
