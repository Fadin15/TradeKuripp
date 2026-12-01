import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateScreenshotDto } from './dto/create-screenshot.dto';
import { UpdateScreenshotDto } from './dto/update-screenshot.dto';

@Injectable()
export class ScreenshotsService {
  constructor(private readonly prisma: PrismaService) {}

  private async verifyTradeOwnership(
    userId: string,
    tradeId: string,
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

    return trade;
  }

  async create(
    userId: string,
    tradeId: string,
    dto: CreateScreenshotDto,
  ) {
    await this.verifyTradeOwnership(userId, tradeId);

    return this.prisma.screenshot.create({
      data: {
        tradeId,
        filename: dto.filename.trim(),
        mimeType: dto.mimeType,
        size: dto.size,
        storageKey: dto.storageKey.trim(),
        url: dto.url?.trim() || null,
        caption: dto.caption?.trim() || null,
      },
    });
  }

  async findAll(userId: string, tradeId: string) {
    await this.verifyTradeOwnership(userId, tradeId);

    return this.prisma.screenshot.findMany({
      where: {
        tradeId,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
  }

  async findOne(
    userId: string,
    tradeId: string,
    screenshotId: string,
  ) {
    await this.verifyTradeOwnership(userId, tradeId);

    const screenshot = await this.prisma.screenshot.findFirst({
      where: {
        id: screenshotId,
        tradeId,
      },
    });

    if (!screenshot) {
      throw new NotFoundException('Screenshot not found');
    }

    return screenshot;
  }

  async update(
    userId: string,
    tradeId: string,
    screenshotId: string,
    dto: UpdateScreenshotDto,
  ) {
    await this.verifyTradeOwnership(userId, tradeId);

    const screenshot = await this.prisma.screenshot.findFirst({
      where: {
        id: screenshotId,
        tradeId,
      },
    });

    if (!screenshot) {
      throw new NotFoundException('Screenshot not found');
    }

    return this.prisma.screenshot.update({
      where: {
        id: screenshot.id,
      },
      data: {
        caption:
          dto.caption !== undefined
            ? dto.caption?.trim() || null
            : undefined,
      },
    });
  }

  async remove(
    userId: string,
    tradeId: string,
    screenshotId: string,
  ) {
    await this.verifyTradeOwnership(userId, tradeId);

    const screenshot = await this.prisma.screenshot.findFirst({
      where: {
        id: screenshotId,
        tradeId,
      },
    });

    if (!screenshot) {
      throw new NotFoundException('Screenshot not found');
    }

    await this.prisma.screenshot.delete({
      where: {
        id: screenshot.id,
      },
    });

    return {
      message: 'Screenshot deleted successfully',
    };
  }
}