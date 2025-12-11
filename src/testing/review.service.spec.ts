import { Test, TestingModule } from '@nestjs/testing';
import { ReviewService } from '../review/review.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Review } from '../entities/review.entity';
import { Product } from '../entities/products.entity';
import { Auth } from '../entities/auth.entity';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('ReviewService', () => {
  let service: ReviewService;
  let reviewsRepo: any;
  let productRepo: any;

  const mockProduct: Product = { id: 1, title: 'Product 1' } as Product;
  const mockUser: Auth = { id: 1, username: 'user' } as Auth;
  const mockReview: Review = {
    id: 1,
    product: mockProduct,
    user: mockUser,
    rating: 5,
    comment: 'Great!',
    createdAt: new Date(),
  } as Review;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReviewService,
        {
          provide: getRepositoryToken(Review),
          useValue: {
            findOne: jest.fn(),
            find: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Product),
          useValue: {
            findOneBy: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ReviewService>(ReviewService);
    reviewsRepo = module.get(getRepositoryToken(Review));
    productRepo = module.get(getRepositoryToken(Product));
  });

  describe('addReview', () => {
    it('should add a review successfully', async () => {
      productRepo.findOneBy.mockResolvedValue(mockProduct);
      reviewsRepo.findOne.mockResolvedValue(null);
      reviewsRepo.create.mockReturnValue(mockReview);
      reviewsRepo.save.mockResolvedValue(mockReview);

      const dto = { rating: 5, comment: 'Great!' };
      const result = await service.addReview(1, 1, dto);

      expect(productRepo.findOneBy).toHaveBeenCalledWith({ id: 1 });
      expect(reviewsRepo.findOne).toHaveBeenCalledWith({
        where: { user: { id: 1 }, product: { id: 1 } },
      });
      expect(reviewsRepo.create).toHaveBeenCalledWith({
        user: { id: 1 },
        product: mockProduct,
        rating: 5,
        comment: 'Great!',
      });
      expect(reviewsRepo.save).toHaveBeenCalledWith(mockReview);
      expect(result).toEqual(mockReview);
    });

    it('should throw NotFoundException if product does not exist', async () => {
      productRepo.findOneBy.mockResolvedValue(null);

      const dto = { rating: 5, comment: 'Great!' };
      await expect(service.addReview(1, 999, dto)).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if review already exists', async () => {
      productRepo.findOneBy.mockResolvedValue(mockProduct);
      reviewsRepo.findOne.mockResolvedValue(mockReview);

      const dto = { rating: 5, comment: 'Great!' };
      await expect(service.addReview(1, 1, dto)).rejects.toThrow(BadRequestException);
    });
  });

  describe('getReviews', () => {
    it('should return reviews for a product', async () => {
      reviewsRepo.find.mockResolvedValue([mockReview]);

      const result = await service.getReviews(1);

      expect(reviewsRepo.find).toHaveBeenCalledWith({
        where: { product: { id: 1 } },
        relations: ['user'],
        order: { createdAt: 'DESC' },
      });
      expect(result).toEqual([mockReview]);
    });
  });
});