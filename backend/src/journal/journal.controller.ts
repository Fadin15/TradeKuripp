import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateJournalDto } from './dto/create-journal.dto';
import { UpdateJournalDto } from './dto/update-journal.dto';
import { JournalService } from './journal.service';

@ApiTags('Journal')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('journal')
export class JournalController {
  constructor(private readonly journalService: JournalService) {}

  @Post(':tradeId')
  create(
    @Req() req,
    @Param('tradeId') tradeId: string,
    @Body() dto: CreateJournalDto,
  ) {
    return this.journalService.create(
      req.user.userId,
      tradeId,
      dto,
    );
  }

  @Get(':tradeId')
  findOne(
    @Req() req,
    @Param('tradeId') tradeId: string,
  ) {
    return this.journalService.findOne(
      req.user.userId,
      tradeId,
    );
  }

  @Patch(':tradeId')
  update(
    @Req() req,
    @Param('tradeId') tradeId: string,
    @Body() dto: UpdateJournalDto,
  ) {
    return this.journalService.update(
      req.user.userId,
      tradeId,
      dto,
    );
  }

  @Delete(':tradeId')
  remove(
    @Req() req,
    @Param('tradeId') tradeId: string,
  ) {
    return this.journalService.remove(
      req.user.userId,
      tradeId,
    );
  }
}