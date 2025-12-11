import { Controller, Post, Get, Delete, Put, Body, Param, UseGuards, Req } from '@nestjs/common';
import { CartService } from './cart.service';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { AddToCartDto } from './dto/cart.dto';

@Controller('cart')
@UseGuards(JwtAuthGuard)
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post()
  add(@Req() req, @Body() dto: AddToCartDto) {
    return this.cartService.addToCart(req.user, dto);
  }

  @Get()
  getAll(@Req() req) {
    return this.cartService.findAll(req.user);
  }

  @Put(':id')
  updateQuantity(
    @Param('id') id: number,
    @Req() req,
    @Body('quantity') quantity: number,
  ) {
    return this.cartService.updateQuantity(id, req.user, quantity);
  }

  @Delete(':id')
  remove(@Param('id') id: number, @Req() req) {
    return this.cartService.remove(id, req.user);
  }

  @Delete()
  clear(@Req() req) {
    return this.cartService.clear(req.user);
  }
}