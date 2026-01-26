import { IsString, IsOptional, IsUUID, IsArray, IsNumber, ValidateNested, ArrayMinSize, Min, IsIn } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { StockAdjustmentReason } from '@stock-management/shared';

class CreateAdjustmentItemDto {
  @ApiProperty({ description: 'Item ID' })
  @IsUUID()
  itemId: string;

  @ApiProperty({ description: 'Adjusted (new) quantity', example: 95 })
  @IsNumber()
  @Min(0)
  adjustedQuantity: number;

  @ApiPropertyOptional({ description: 'Batch number' })
  @IsOptional()
  @IsString()
  batchNumber?: string;

  @ApiPropertyOptional({ description: 'Notes' })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class CreateAdjustmentDto {
  @ApiProperty({ description: 'Warehouse ID' })
  @IsUUID()
  warehouseId: string;

  @ApiProperty({ description: 'Adjustment reason', enum: ['COUNT_VARIANCE', 'DAMAGE', 'THEFT', 'EXPIRY', 'FOUND', 'CORRECTION', 'OTHER'] })
  @IsIn(['COUNT_VARIANCE', 'DAMAGE', 'THEFT', 'EXPIRY', 'FOUND', 'CORRECTION', 'OTHER'])
  reason: StockAdjustmentReason;

  @ApiProperty({ description: 'Items to adjust', type: [CreateAdjustmentItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateAdjustmentItemDto)
  items: CreateAdjustmentItemDto[];

  @ApiPropertyOptional({ description: 'Notes' })
  @IsOptional()
  @IsString()
  notes?: string;
}
