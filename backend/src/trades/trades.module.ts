import { Module } from '@nestjs/common';
import { TradesController } from './trades.controller';
import { TradesService } from './trades.service';
import { TradeCalculationService } from './trade-calculation.service';

@Module({
  controllers: [TradesController],
  providers: [TradesService,
    TradeCalculationService
  ]
})
export class TradesModule {}
