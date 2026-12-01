import { MistakesService } from './mistakes.service';
jest.mock('../auth/jwt-auth.guard', () => ({ JwtAuthGuard: class { canActivate() { return true; } } }));
import { Test, TestingModule } from '@nestjs/testing';
import { MistakesController } from './mistakes.controller';

describe('MistakesController', () => {
  let controller: MistakesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MistakesController],
      providers: [{ provide: MistakesService, useValue: {} }],
    }).compile();

    controller = module.get<MistakesController>(MistakesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
