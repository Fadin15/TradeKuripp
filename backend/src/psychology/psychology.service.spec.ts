import { Test, TestingModule } from '@nestjs/testing';
import { PsychologyService } from './psychology.service';

describe('PsychologyService', () => {
  let service: PsychologyService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PsychologyService],
    }).compile();

    service = module.get<PsychologyService>(PsychologyService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
