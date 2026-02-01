import { Module } from '@nestjs/common';
import { DexModule } from '../dex/dex.module';
import { VaultsModule } from '../vaults/vaults.module';
import { TradingController } from './trading.controller';
import { TradingService } from './trading.service';
import { VaultsController } from './vaults.controller';

@Module({
  imports: [DexModule, VaultsModule],
  controllers: [TradingController, VaultsController],
  providers: [TradingService],
})
export class TradingModule {}
