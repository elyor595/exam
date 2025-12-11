import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Cart } from '../entities/cart.entity';
import { Repository } from 'typeorm';
import { Product } from '../entities/products.entity';
import { AddToCartDto } from './dto/cart.dto';
import { Auth } from '../entities/auth.entity';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(Cart)
    private cartRepo: Repository<Cart>,

    @InjectRepository(Product)
    private productRepo: Repository<Product>,
  ) {}

  async addToCart(user: Auth, dto: AddToCartDto) {
    const product = await this.productRepo.findOne({ where: { id: dto.productId } });
    if (!product) return { message: 'Product not found' };

    let cartItem = await this.cartRepo.findOne({
      where: { user: { id: user.id }, product: { id: dto.productId } },
      relations: ['product'],
    });

    if (cartItem) {
      cartItem.quantity += dto.quantity;
      return this.cartRepo.save(cartItem);
    }

    cartItem = this.cartRepo.create({
      user,
      product,
      quantity: dto.quantity,
    });

    return this.cartRepo.save(cartItem);
  }

  findAll(user: Auth) {
    return this.cartRepo.find({
      where: { user: { id: user.id } },
      relations: ['product'],
    });
  }

  async updateQuantity(id: number, user: Auth, quantity: number) {
    const item = await this.cartRepo.findOne({
      where: { id, user: { id: user.id } },
      relations: ['product'],
    });

    if (!item) return { message: 'Item not found' };

    item.quantity = quantity;

    return this.cartRepo.save(item);
  }

  remove(id: number, user: Auth) {
    return this.cartRepo.delete({ id, user: { id: user.id } });
  }

  clear(user: Auth) {
    return this.cartRepo.delete({ user: { id: user.id } });
  }
}