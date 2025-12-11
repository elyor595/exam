import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from '../entities/review.entity';
import { Product } from '../entities/products.entity';
import { Auth } from '../entities/auth.entity';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewService {
  constructor(
    @InjectRepository(Review)
    private reviewsRepo: Repository<Review>,
    @InjectRepository(Product)
    private productRepo: Repository<Product>,
  ) {}

  async addReview(userId: number, productId: number, dto: CreateReviewDto) {
    const product = await this.productRepo.findOneBy({ id: productId });
    if (!product) throw new NotFoundException(`Product with ID ${productId} not found`);

    const existing = await this.reviewsRepo.findOne({
      where: { user: { id: userId }, product: { id: productId } },
    });
    if (existing) throw new BadRequestException('You have already reviewed this product');

    const user = new Auth();
    user.id = userId;

    const review = this.reviewsRepo.create({
      user,
      product,
      rating: dto.rating,
      comment: dto.comment,
    });

    return this.reviewsRepo.save(review);
  }

  async getReviews(productId: number) {
    return this.reviewsRepo.find({
      where: { product: { id: productId } },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }
}