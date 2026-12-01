import { TagsService } from './tags.service';
jest.mock('../auth/jwt-auth.guard', () => ({ JwtAuthGuard: class { canActivate() { return true; } } }));
import { Test, TestingModule } from '@nestjs/testing';
import { TagsController } from './tags.controller';

describe('TagsController', () => {
  let controller: TagsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TagsController],
      providers: [{ provide: TagsService, useValue: {} }],
    }).compile();

    controller = module.get<TagsController>(TagsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
