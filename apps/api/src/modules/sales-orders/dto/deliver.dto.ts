import {
  IsString,
  IsOptional,
  IsUUID,
  IsArray,
  IsNumber,
  ValidateNested,
  ArrayMinSize,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class DeliverItemDto {
  @ApiProperty({ description: 'Sales Order Item ID' })
  @IsUUID()
  salesOrderItemId: string;

  @ApiProperty({ description: 'Quantity to deliver', example: 5 })
  @IsNumber()
  @Min(0.0001)
  quantity: number;

  @ApiPropertyOptional({ description: 'Batch number' })
  @IsOptional()
  @IsString()
  batchNumber?: string;

  @ApiPropertyOptional({ description: 'Notes' })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class DeliverDto {
  @ApiProperty({ description: 'Items to deliver', type: [DeliverItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => DeliverItemDto)
  items: DeliverItemDto[];

  @ApiPropertyOptional({ description: 'Notes' })
  @IsOptional()
  @IsString()
  notes?: string;
}
