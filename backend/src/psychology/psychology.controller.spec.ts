import { PsychologyService } from './psychology.service';
jest.mock('../auth/jwt-auth.guard', () => ({ JwtAuthGuard: class { canActivate() { return true; } } }));
import { Test, TestingModule } from '@nestjs/testing';
import { PsychologyController } from './psychology.controller';

describe('PsychologyController', () => {
  let controller: PsychologyController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PsychologyController],
      providers: [{ provide: PsychologyService, useValue: {} }],
    }).compile();

    controller = module.get<PsychologyController>(PsychologyController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
