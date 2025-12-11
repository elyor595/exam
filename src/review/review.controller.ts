import { Controller, Get, Post, Param, Body, UseGuards } from '@nestjs/common';
import { ReviewService } from './review.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { CurrentUser } from '../auth/current-user.decorator';

@Controller('products/:productId/review')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Get()
  findAll(@Param('productId') productId: number) {
    return this.reviewService.getReviews(productId);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @CurrentUser() user,
    @Param('productId') productId: number,
    @Body() dto: CreateReviewDto
  ) {
    return this.reviewService.addReview(user.id, productId, dto);
  }
}