import { Test, TestingModule } from '@nestjs/testing';
import { SetupsService } from './setups.service';
import { PrismaService } from '../prisma/prisma.service';

describe('SetupsService', () => {
  let service: SetupsService;

  const prismaMock = {
    setup: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SetupsService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<SetupsService>(SetupsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});