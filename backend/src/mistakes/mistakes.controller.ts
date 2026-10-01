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
import { CreateMistakeDto } from './dto/create-mistake.dto';
import { UpdateMistakeDto } from './dto/update-mistake.dto';
import { MistakesService } from './mistakes.service';

@ApiTags('Mistakes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('mistakes')
export class MistakesController {
  constructor(private readonly mistakesService: MistakesService) {}

  @Post()
  create(@Req() req, @Body() dto: CreateMistakeDto) {
    return this.mistakesService.create(req.user.userId, dto);
  }

  @Get()
  findAll(@Req() req) {
    return this.mistakesService.findAll(req.user.userId);
  }

  @Get(':id')
  findOne(@Req() req, @Param('id') id: string) {
    return this.mistakesService.findOne(req.user.userId, id);
  }

  @Patch(':id')
  update(
    @Req() req,
    @Param('id') id: string,
    @Body() dto: UpdateMistakeDto,
  ) {
    return this.mistakesService.update(req.user.userId, id, dto);
  }


  @Post(':mistakeId/trades/:tradeId')
attachToTrade(
  @Req() req,
  @Param('mistakeId') mistakeId: string,
  @Param('tradeId') tradeId: string,
) {
  return this.mistakesService.attachToTrade(
    req.user.userId,
    mistakeId,
    tradeId,
  );
}

@Delete(':mistakeId/trades/:tradeId')
detachFromTrade(
  @Req() req,
  @Param('mistakeId') mistakeId: string,
  @Param('tradeId') tradeId: string,
) {
  return this.mistakesService.detachFromTrade(
    req.user.userId,
    mistakeId,
    tradeId,
  );
}

  @Delete(':id')
  remove(@Req() req, @Param('id') id: string) {
    return this.mistakesService.remove(req.user.userId, id);
  }
}