import { IsNumber, IsArray } from 'class-validator';

class OrderItemDto {
  @IsNumber()
  productId: number;

  @IsNumber()
  quantity: number;
}

export class CreateOrderDto {
  @IsArray()
  items: OrderItemDto[];

  @IsNumber()
  totalPrice: number;
}