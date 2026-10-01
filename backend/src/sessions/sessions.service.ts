import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateSessionDto } from './dto/create-session.dto';
import { UpdateSessionDto } from './dto/update-session.dto';

@Injectable()
export class SessionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateSessionDto) {
    const existingSession =
      await this.prisma.session.findUnique({
        where: {
          userId_name: {
            userId,
            name: dto.name.trim(),
          },
        },
      });

    if (existingSession) {
      throw new ConflictException(
        'A session with this name already exists',
      );
    }

    return this.prisma.session.create({
      data: {
        userId,
        name: dto.name.trim(),
        startTime: dto.startTime,
        endTime: dto.endTime,
        description: dto.description?.trim() || null,
      },
    });
  }

  async findAll(userId: string) {
    return this.prisma.session.findMany({
      where: {
        userId,
      },
      orderBy: {
        name: 'asc',
      },
    });
  }

  async findOne(userId: string, id: string) {
    const session = await this.prisma.session.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    return session;
  }

  async update(
    userId: string,
    id: string,
    dto: UpdateSessionDto,
  ) {
    const session = await this.prisma.session.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    if (dto.name !== undefined) {
      const existingSession =
        await this.prisma.session.findFirst({
          where: {
            userId,
            name: dto.name.trim(),
            NOT: {
              id,
            },
          },
        });

      if (existingSession) {
        throw new ConflictException(
          'A session with this name already exists',
        );
      }
    }

    return this.prisma.session.update({
      where: {
        id: session.id,
      },
      data: {
        name:
          dto.name !== undefined
            ? dto.name.trim()
            : undefined,

        startTime:
          dto.startTime !== undefined
            ? dto.startTime
            : undefined,

        endTime:
          dto.endTime !== undefined
            ? dto.endTime
            : undefined,

        description:
          dto.description !== undefined
            ? dto.description.trim() || null
            : undefined,
      },
    });
  }

  async remove(userId: string, id: string) {
    const session = await this.prisma.session.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    await this.prisma.session.delete({
      where: {
        id: session.id,
      },
    });

    return {
      message: 'Session deleted successfully',
    };
  }
}