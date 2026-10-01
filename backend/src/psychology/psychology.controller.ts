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
import { CreatePsychologyDto } from './dto/create-psychology.dto';
import { UpdatePsychologyDto } from './dto/update-psychology.dto';
import { PsychologyService } from './psychology.service';

interface AuthenticatedRequest extends Request {
  user: {
    userId: string;
    email: string;
    role: string;
  };
}

@ApiTags('Psychology')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('psychology')
export class PsychologyController {
  constructor(
    private readonly psychologyService: PsychologyService,
  ) {}

  @Post()
  async create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreatePsychologyDto,
  ) {
    return this.psychologyService.create(
      req.user.userId,
      dto,
    );
  }

  @Get()
  async findAll(@Req() req: AuthenticatedRequest) {
    return this.psychologyService.findAll(
      req.user.userId,
    );
  }

  @Get(':id')
  async findOne(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.psychologyService.findOne(
      req.user.userId,
      id,
    );
  }

  @Patch(':id')
  async update(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UpdatePsychologyDto,
  ) {
    return this.psychologyService.update(
      req.user.userId,
      id,
      dto,
    );
  }

  @Delete(':id')
  async remove(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.psychologyService.remove(
      req.user.userId,
      id,
    );
  }
}