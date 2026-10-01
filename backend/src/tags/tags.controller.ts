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
import { Request } from 'express';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';
import { TagsService } from './tags.service';

interface AuthenticatedRequest extends Request {
  user: {
    userId: string;
    email: string;
    role: string;
  };
}

@ApiTags('Tags')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tags')
export class TagsController {
  constructor(
    private readonly tagsService: TagsService,
  ) {}

  @Post()
  async create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateTagDto,
  ) {
    return this.tagsService.create(
      req.user.userId,
      dto,
    );
  }

  @Get()
  async findAll(@Req() req: AuthenticatedRequest) {
    return this.tagsService.findAll(
      req.user.userId,
    );
  }

  @Get(':id')
  async findOne(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.tagsService.findOne(
      req.user.userId,
      id,
    );
  }

  @Patch(':id')
  async update(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UpdateTagDto,
  ) {
    return this.tagsService.update(
      req.user.userId,
      id,
      dto,
    );
  }

  @Post(':tagId/trades/:tradeId')
async attachToTrade(
  @Req() req: AuthenticatedRequest,
  @Param('tagId') tagId: string,
  @Param('tradeId') tradeId: string,
) {
  return this.tagsService.attachToTrade(
    req.user.userId,
    tagId,
    tradeId,
  );
}

@Delete(':tagId/trades/:tradeId')
async detachFromTrade(
  @Req() req: AuthenticatedRequest,
  @Param('tagId') tagId: string,
  @Param('tradeId') tradeId: string,
) {
  return this.tagsService.detachFromTrade(
    req.user.userId,
    tagId,
    tradeId,
  );
}

  @Delete(':id')
  async remove(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.tagsService.remove(
      req.user.userId,
      id,
    );
  }
}