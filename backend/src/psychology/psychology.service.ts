import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreatePsychologyDto } from './dto/create-psychology.dto';
import { UpdatePsychologyDto } from './dto/update-psychology.dto';

@Injectable()
export class PsychologyService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    userId: string,
    dto: CreatePsychologyDto,
  ) {
    const name = dto.name.trim();

    const existingPsychology =
      await this.prisma.psychology.findFirst({
        where: {
          userId,
          name,
          type: dto.type,
        },
      });

    if (existingPsychology) {
      throw new ConflictException(
        'A psychology entry with this name and type already exists',
      );
    }

    return this.prisma.psychology.create({
      data: {
        userId,
        name,
        type: dto.type,
        description:
          dto.description?.trim() || null,
      },
    });
  }

  async findAll(userId: string) {
    return this.prisma.psychology.findMany({
      where: {
        userId,
      },
      orderBy: [
        {
          type: 'asc',
        },
        {
          name: 'asc',
        },
      ],
    });
  }

  async findOne(userId: string, id: string) {
    const psychology =
      await this.prisma.psychology.findFirst({
        where: {
          id,
          userId,
        },
      });

    if (!psychology) {
      throw new NotFoundException(
        'Psychology entry not found',
      );
    }

    return psychology;
  }

  async update(
    userId: string,
    id: string,
    dto: UpdatePsychologyDto,
  ) {
    const psychology =
      await this.prisma.psychology.findFirst({
        where: {
          id,
          userId,
        },
      });

    if (!psychology) {
      throw new NotFoundException(
        'Psychology entry not found',
      );
    }

    const name = dto.name?.trim();
    const type = dto.type;

    if (name !== undefined || type !== undefined) {
      const existingPsychology =
        await this.prisma.psychology.findFirst({
          where: {
            userId,
            name: name ?? psychology.name,
            type: type ?? psychology.type,
            NOT: {
              id,
            },
          },
        });

      if (existingPsychology) {
        throw new ConflictException(
          'A psychology entry with this name and type already exists',
        );
      }
    }

    return this.prisma.psychology.update({
      where: {
        id: psychology.id,
      },
      data: {
        name:
          name !== undefined
            ? name
            : undefined,

        type:
          type !== undefined
            ? type
            : undefined,

        description:
          dto.description !== undefined
            ? dto.description.trim() || null
            : undefined,
      },
    });
  }

  async remove(userId: string, id: string) {
    const psychology =
      await this.prisma.psychology.findFirst({
        where: {
          id,
          userId,
        },
      });

    if (!psychology) {
      throw new NotFoundException(
        'Psychology entry not found',
      );
    }

    await this.prisma.psychology.delete({
      where: {
        id: psychology.id,
      },
    });

    return {
      message: 'Psychology entry deleted successfully',
    };
  }
}