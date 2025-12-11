import { Controller, Post, Delete, Get, Body, UseGuards, Req, Param } from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { CreateWishlistDto } from './dto/create-wishlist.dto';

@Controller('wishlist')
@UseGuards(JwtAuthGuard)
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Post()
  add(@Req() req, @Body() dto: CreateWishlistDto) {
    return this.wishlistService.add(req.user, dto);
  }

  @Get()
  getAll(@Req() req) {
    return this.wishlistService.findAll(req.user);
  }

  @Delete(':id')
  remove(@Param('id') id: number, @Req() req) {
    return this.wishlistService.remove(id, req.user);
  }
}