import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';

@Injectable()
export class TagsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateTagDto) {
    const name = dto.name.trim();

    const existingTag = await this.prisma.tag.findUnique({
      where: {
        userId_name: {
          userId,
          name,
        },
      },
    });

    if (existingTag) {
      throw new ConflictException(
        'A tag with this name already exists',
      );
    }

    return this.prisma.tag.create({
      data: {
        userId,
        name,
      },
    });
  }

  async findAll(userId: string) {
    return this.prisma.tag.findMany({
      where: {
        userId,
      },
      orderBy: {
        name: 'asc',
      },
    });
  }

  async findOne(userId: string, id: string) {
    const tag = await this.prisma.tag.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!tag) {
      throw new NotFoundException('Tag not found');
    }

    return tag;
  }

  async update(
    userId: string,
    id: string,
    dto: UpdateTagDto,
  ) {
    const tag = await this.prisma.tag.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!tag) {
      throw new NotFoundException('Tag not found');
    }

    if (dto.name !== undefined) {
      const name = dto.name.trim();

      const existingTag =
        await this.prisma.tag.findFirst({
          where: {
            userId,
            name,
            NOT: {
              id,
            },
          },
        });

      if (existingTag) {
        throw new ConflictException(
          'A tag with this name already exists',
        );
      }
    }

    return this.prisma.tag.update({
      where: {
        id: tag.id,
      },
      data: {
        name:
          dto.name !== undefined
            ? dto.name.trim()
            : undefined,
      },
    });
  }

  async attachToTrade(
  userId: string,
  tagId: string,
  tradeId: string,
) {
  const tag = await this.prisma.tag.findFirst({
    where: {
      id: tagId,
      userId,
    },
  });

  if (!tag) {
    throw new NotFoundException('Tag not found');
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

  const existingTag = await this.prisma.tradeTag.findUnique({
    where: {
      tradeId_tagId: {
        tradeId,
        tagId,
      },
    },
  });

  if (existingTag) {
    throw new ConflictException(
      'Tag is already attached to this trade',
    );
  }

  return this.prisma.tradeTag.create({
    data: {
      tradeId,
      tagId,
    },
  });
}

async detachFromTrade(
  userId: string,
  tagId: string,
  tradeId: string,
) {
  const tag = await this.prisma.tag.findFirst({
    where: {
      id: tagId,
      userId,
    },
  });

  if (!tag) {
    throw new NotFoundException('Tag not found');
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

  const tradeTag = await this.prisma.tradeTag.findUnique({
    where: {
      tradeId_tagId: {
        tradeId,
        tagId,
      },
    },
  });

  if (!tradeTag) {
    throw new NotFoundException(
      'Tag is not attached to this trade',
    );
  }

  await this.prisma.tradeTag.delete({
    where: {
      tradeId_tagId: {
        tradeId,
        tagId,
      },
    },
  });

  return {
    message: 'Tag removed from trade successfully',
  };
}




  async remove(userId: string, id: string) {
    const tag = await this.prisma.tag.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!tag) {
      throw new NotFoundException('Tag not found');
    }

    await this.prisma.tag.delete({
      where: {
        id: tag.id,
      },
    });

    return {
      message: 'Tag deleted successfully',
    };
  }
}