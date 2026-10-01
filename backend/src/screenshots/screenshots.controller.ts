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
import { CreateScreenshotDto } from './dto/create-screenshot.dto';
import { UpdateScreenshotDto } from './dto/update-screenshot.dto';
import { ScreenshotsService } from './screenshots.service';

@ApiTags('Screenshots')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('screenshots')
export class ScreenshotsController {
  constructor(
    private readonly screenshotsService: ScreenshotsService,
  ) {}

  @Post(':tradeId')
  create(
    @Req() req,
    @Param('tradeId') tradeId: string,
    @Body() dto: CreateScreenshotDto,
  ) {
    return this.screenshotsService.create(
      req.user.userId,
      tradeId,
      dto,
    );
  }

  @Get(':tradeId')
  findAll(
    @Req() req,
    @Param('tradeId') tradeId: string,
  ) {
    return this.screenshotsService.findAll(
      req.user.userId,
      tradeId,
    );
  }

  @Get(':tradeId/:screenshotId')
  findOne(
    @Req() req,
    @Param('tradeId') tradeId: string,
    @Param('screenshotId') screenshotId: string,
  ) {
    return this.screenshotsService.findOne(
      req.user.userId,
      tradeId,
      screenshotId,
    );
  }

  @Patch(':tradeId/:screenshotId')
  update(
    @Req() req,
    @Param('tradeId') tradeId: string,
    @Param('screenshotId') screenshotId: string,
    @Body() dto: UpdateScreenshotDto,
  ) {
    return this.screenshotsService.update(
      req.user.userId,
      tradeId,
      screenshotId,
      dto,
    );
  }

  @Delete(':tradeId/:screenshotId')
  remove(
    @Req() req,
    @Param('tradeId') tradeId: string,
    @Param('screenshotId') screenshotId: string,
  ) {
    return this.screenshotsService.remove(
      req.user.userId,
      tradeId,
      screenshotId,
    );
  }
}