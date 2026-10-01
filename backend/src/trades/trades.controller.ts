import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
  Delete,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { TradesService } from './trades.service';
import { CreateTradeDto } from './dto/create-trade.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CloseTradeDto } from './dto/close-trade.dto';
import { TradeQueryDto } from './dto/trade-query.dto';

interface AuthenticatedRequest extends Request {
  user: {
    userId: string;
    email: string;
    role: string;
  };
}

@ApiTags('Trades')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('trades')
export class TradesController {
  constructor(private readonly tradesService: TradesService) {}

 @Get()
findAll(@Req() req, @Query() query: TradeQueryDto) {
  return this.tradesService.findAll(
    req.user.userId,
    query,
  );
}
  @Get(':id')
  async findOne(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.tradesService.findOne(req.user.userId, id);
  }
  
  @Post()
  async create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateTradeDto,
  ) {
    return this.tradesService.create(
      req.user.userId,
      dto,
    );
  }

  @Post(':id/close')
  async close(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: CloseTradeDto,
  ) {
    return this.tradesService.close(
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
  return this.tradesService.remove(req.user.userId, id);
}
}