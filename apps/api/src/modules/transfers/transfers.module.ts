import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { TransfersController } from './transfers.controller';
import { TransfersService } from './transfers.service';
import { StockTransfer } from './entities/transfer.entity';
import { StockTransferItem } from './entities/transfer-item.entity';
import { InventoryModule } from '../inventory/inventory.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([StockTransfer, StockTransferItem]),
    InventoryModule,
  ],
  controllers: [TransfersController],
  providers: [TransfersService],
  exports: [TransfersService],
})
export class TransfersModule {}
