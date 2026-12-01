import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateJournalDto } from './dto/create-journal.dto';
import { UpdateJournalDto } from './dto/update-journal.dto';

@Injectable()
export class JournalService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    userId: string,
    tradeId: string,
    dto: CreateJournalDto,
  ) {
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

    const existingJournal = await this.prisma.journalEntry.findUnique({
      where: {
        tradeId,
      },
    });

    if (existingJournal) {
      return this.update(userId, tradeId, dto);
    }

    return this.prisma.journalEntry.create({
      data: {
        tradeId,
        moodBefore: dto.moodBefore?.trim() || null,
        moodAfter: dto.moodAfter?.trim() || null,
        notes: dto.notes?.trim() || null,
      },
    });
  }

  async findOne(userId: string, tradeId: string) {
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

    const journal = await this.prisma.journalEntry.findUnique({
      where: {
        tradeId,
      },
    });

    if (!journal) {
      throw new NotFoundException('Journal entry not found');
    }

    return journal;
  }

  async update(
    userId: string,
    tradeId: string,
    dto: UpdateJournalDto,
  ) {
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

    const journal = await this.prisma.journalEntry.findUnique({
      where: {
        tradeId,
      },
    });

    if (!journal) {
      throw new NotFoundException('Journal entry not found');
    }

    return this.prisma.journalEntry.update({
      where: {
        tradeId,
      },
      data: {
        moodBefore:
          dto.moodBefore !== undefined
            ? dto.moodBefore?.trim() || null
            : undefined,

        moodAfter:
          dto.moodAfter !== undefined
            ? dto.moodAfter?.trim() || null
            : undefined,

        notes:
          dto.notes !== undefined
            ? dto.notes?.trim() || null
            : undefined,
      },
    });
  }

  async remove(userId: string, tradeId: string) {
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

    const journal = await this.prisma.journalEntry.findUnique({
      where: {
        tradeId,
      },
    });

    if (!journal) {
      throw new NotFoundException('Journal entry not found');
    }

    await this.prisma.journalEntry.delete({
      where: {
        tradeId,
      },
    });

    return {
      message: 'Journal entry deleted successfully',
    };
  }
}