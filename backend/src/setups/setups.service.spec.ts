import { Test, TestingModule } from '@nestjs/testing';
import { SetupsService } from './setups.service';

describe('SetupsService', () => {
  let service: SetupsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SetupsService],
    }).compile();

    service = module.get<SetupsService>(SetupsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
