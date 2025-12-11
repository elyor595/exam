import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReviewService } from './review.service';
import { ReviewController } from './review.controller';
import { Review } from '../entities/review.entity';
import { Product } from '../entities/products.entity';
import { Auth } from '../entities/auth.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Review, Product, Auth])],
  providers: [ReviewService],
  controllers: [ReviewController],
})
export class ReviewModule {}