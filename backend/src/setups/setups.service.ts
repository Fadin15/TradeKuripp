import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateSetupDto } from './dto/create-setup.dto';
import { UpdateSetupDto } from './dto/update-setup.dto';

@Injectable()
export class SetupsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateSetupDto) {
    const existingSetup = await this.prisma.setup.findUnique({
      where: {
        userId_name: {
          userId,
          name: dto.name,
        },
      },
    });

    if (existingSetup) {
      throw new ConflictException(
        'A setup with this name already exists',
      );
    }

    return this.prisma.setup.create({
      data: {
        userId,
        name: dto.name.trim(),
        description: dto.description?.trim() || null,
      },
    });
  }

  async findAll(userId: string) {
    return this.prisma.setup.findMany({
      where: {
        userId,
      },
      orderBy: {
        name: 'asc',
      },
    });
  }

  async findOne(userId: string, id: string) {
    const setup = await this.prisma.setup.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!setup) {
      throw new NotFoundException('Setup not found');
    }

    return setup;
  }

  async update(
    userId: string,
    id: string,
    dto: UpdateSetupDto,
  ) {
    const setup = await this.prisma.setup.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!setup) {
      throw new NotFoundException('Setup not found');
    }

    if (dto.name !== undefined) {
      const existingSetup =
        await this.prisma.setup.findFirst({
          where: {
            userId,
            name: dto.name,
            NOT: {
              id,
            },
          },
        });

      if (existingSetup) {
        throw new ConflictException(
          'A setup with this name already exists',
        );
      }
    }

    return this.prisma.setup.update({
      where: {
        id: setup.id,
      },
      data: {
        name:
          dto.name !== undefined
            ? dto.name.trim()
            : undefined,

        description:
          dto.description !== undefined
            ? dto.description.trim() || null
            : undefined,
      },
    });
  }

  async remove(userId: string, id: string) {
    const setup = await this.prisma.setup.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!setup) {
      throw new NotFoundException('Setup not found');
    }

    await this.prisma.setup.delete({
      where: {
        id: setup.id,
      },
    });

    return {
      message: 'Setup deleted successfully',
    };
  }
}