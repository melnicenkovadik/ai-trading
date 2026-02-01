import { Controller, Get } from '@nestjs/common';
import { TradingService } from './trading.service';

@Controller('strategies')
export class TradingController {
  constructor(private readonly tradingService: TradingService) {}

  @Get()
  list() {
    return this.tradingService.listStrategies();
  }
}
