import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { StartTradingDto } from './dto/start-trading.dto';
import { TradingService } from './trading.service';

@Controller('vaults')
export class VaultsController {
  constructor(private readonly tradingService: TradingService) {}

  @Post(':vaultAddress/start')
  start(
    @Param('vaultAddress') vaultAddress: string,
    @Body() dto: StartTradingDto,
  ) {
    return this.tradingService.startTrading(vaultAddress, dto);
  }

  @Post(':vaultAddress/stop')
  stop(@Param('vaultAddress') vaultAddress: string) {
    return this.tradingService.stopTrading(vaultAddress);
  }

  @Get(':vaultAddress/status')
  status(@Param('vaultAddress') vaultAddress: string) {
    return this.tradingService.getStatus(vaultAddress);
  }
}
