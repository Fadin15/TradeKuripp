import { Test, TestingModule } from '@nestjs/testing';
import { SetupsController } from './setups.controller';

describe('SetupsController', () => {
  let controller: SetupsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SetupsController],
    }).compile();

    controller = module.get<SetupsController>(SetupsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
