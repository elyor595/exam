import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Wishlist } from '../entities/wishlist.entity';
import { Repository } from 'typeorm';
import { Product } from '../entities/products.entity';
import { Auth } from '../entities/auth.entity';
import { CreateWishlistDto } from './dto/create-wishlist.dto';

@Injectable()
export class WishlistService {
  constructor(
    @InjectRepository(Wishlist)
    private wishlistRepo: Repository<Wishlist>,

    @InjectRepository(Product)
    private productRepo: Repository<Product>,
  ) {}

  async add(user: Auth, dto: CreateWishlistDto) {
    const product = await this.productRepo.findOne({ where: { id: dto.productId } });
    if (!product) return { message: 'Product not found' };

    const exists = await this.wishlistRepo.findOne({
      where: { user: { id: user.id }, product: { id: dto.productId } },
    });

    if (exists) {
      return { message: 'Product already in wishlist' };
    }

    const item = this.wishlistRepo.create({
      user,
      product,
    });

    return this.wishlistRepo.save(item);
  }

  findAll(user: Auth) {
    return this.wishlistRepo.find({
      where: { user: { id: user.id } },
      relations: ['product'],
    });
  }

  async remove(id: number, user: Auth) {
    return this.wishlistRepo.delete({
      id,
      user: { id: user.id },
    });
  }
}