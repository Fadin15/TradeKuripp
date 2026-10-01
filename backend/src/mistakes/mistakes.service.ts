import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateMistakeDto } from './dto/create-mistake.dto';
import { UpdateMistakeDto } from './dto/update-mistake.dto';

@Injectable()
export class MistakesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateMistakeDto) {
    const name = dto.name.trim();

    const existingMistake = await this.prisma.mistake.findFirst({
      where: {
        userId,
        name,
        category: dto.category,
      },
    });

    if (existingMistake) {
      throw new ConflictException(
        'A mistake with this name and category already exists',
      );
    }

    return this.prisma.mistake.create({
      data: {
        userId,
        name,
        category: dto.category,
        description: dto.description?.trim() || null,
      },
    });
  }

  async findAll(userId: string) {
    return this.prisma.mistake.findMany({
      where: { userId },
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
  }

  async findOne(userId: string, id: string) {
    const mistake = await this.prisma.mistake.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!mistake) {
      throw new NotFoundException('Mistake not found');
    }

    return mistake;
  }

  async update(userId: string, id: string, dto: UpdateMistakeDto) {
    const mistake = await this.prisma.mistake.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!mistake) {
      throw new NotFoundException('Mistake not found');
    }

    const name = dto.name?.trim();
    const category = dto.category;

    if (name !== undefined || category !== undefined) {
      const existingMistake = await this.prisma.mistake.findFirst({
        where: {
          userId,
          name: name ?? mistake.name,
          category: category ?? mistake.category,
          NOT: {
            id,
          },
        },
      });

      if (existingMistake) {
        throw new ConflictException(
          'A mistake with this name and category already exists',
        );
      }
    }

    return this.prisma.mistake.update({
      where: {
        id: mistake.id,
      },
      data: {
        name: name !== undefined ? name : undefined,
        category: category !== undefined ? category : undefined,
        description:
          dto.description !== undefined
            ? dto.description.trim() || null
            : undefined,
      },
    });
  }


  async attachToTrade(
  userId: string,
  mistakeId: string,
  tradeId: string,
) {
  const mistake = await this.prisma.mistake.findFirst({
    where: {
      id: mistakeId,
      userId,
    },
  });

  if (!mistake) {
    throw new NotFoundException('Mistake not found');
  }

  const trade = await this.prisma.trade.findFirst({
    where: {
      id: tradeId,
      account: {
        userId,
      },
    },
  });

  if (!trade) {
    throw new NotFoundException('Trade not found');
  }

  const existingMistake = await this.prisma.tradeMistake.findUnique({
    where: {
      tradeId_mistakeId: {
        tradeId,
        mistakeId,
      },
    },
  });

  if (existingMistake) {
    throw new ConflictException(
      'This mistake is already attached to the trade',
    );
  }

  return this.prisma.tradeMistake.create({
    data: {
      tradeId,
      mistakeId,
    },
  });
}

async detachFromTrade(
  userId: string,
  mistakeId: string,
  tradeId: string,
) {
  const mistake = await this.prisma.mistake.findFirst({
    where: {
      id: mistakeId,
      userId,
    },
  });

  if (!mistake) {
    throw new NotFoundException('Mistake not found');
  }

  const trade = await this.prisma.trade.findFirst({
    where: {
      id: tradeId,
      account: {
        userId,
      },
    },
  });

  if (!trade) {
    throw new NotFoundException('Trade not found');
  }

  const tradeMistake = await this.prisma.tradeMistake.findUnique({
    where: {
      tradeId_mistakeId: {
        tradeId,
        mistakeId,
      },
    },
  });

  if (!tradeMistake) {
    throw new NotFoundException(
      'This mistake is not attached to the trade',
    );
  }

  await this.prisma.tradeMistake.delete({
    where: {
      tradeId_mistakeId: {
        tradeId,
        mistakeId,
      },
    },
  });

  return {
    message: 'Mistake removed from trade successfully',
  };
}

  async remove(userId: string, id: string) {
    const mistake = await this.prisma.mistake.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!mistake) {
      throw new NotFoundException('Mistake not found');
    }

    await this.prisma.mistake.delete({
      where: {
        id: mistake.id,
      },
    });

    return {
      message: 'Mistake deleted successfully',
    };
  }
}