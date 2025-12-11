import { Test, TestingModule } from '@nestjs/testing';
import { ProductService } from '../products/products.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Product } from '../entities/products.entity';
import { Category } from '../entities/category.entity';
import { Brand } from '../entities/brands.entity';
import { NotFoundException } from '@nestjs/common';

describe('ProductService', () => {
  let service: ProductService;
  let productRepo: any;
  let categoryRepo: any;
  let brandRepo: any;

  const mockCategory: Category = { id: 1, name: 'Electronics', image: 'cat.png', products: [] } as Category;
  const mockBrand: Brand = { id: 1, name: 'Nike', image: 'brand.png', products: [] } as Brand;
  const mockProduct: Product = {
    id: 1,
    title: 'Product 1',
    description: 'Description',
    price: 100,
    image: 'img.png',
    category: mockCategory,
    brand: mockBrand,
    reviews: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  } as Product;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductService,
        {
          provide: getRepositoryToken(Product),
          useValue: {
            save: jest.fn(),
            findOne: jest.fn(),
            createQueryBuilder: jest.fn().mockReturnValue({
              leftJoinAndSelect: jest.fn().mockReturnThis(),
              andWhere: jest.fn().mockReturnThis(),
              orderBy: jest.fn().mockReturnThis(),
              skip: jest.fn().mockReturnThis(),
              take: jest.fn().mockReturnThis(),
              getManyAndCount: jest.fn().mockResolvedValue([[mockProduct], 1]),
            }),
            delete: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Category),
          useValue: { findOne: jest.fn() },
        },
        {
          provide: getRepositoryToken(Brand),
          useValue: { findOne: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<ProductService>(ProductService);
    productRepo = module.get(getRepositoryToken(Product));
    categoryRepo = module.get(getRepositoryToken(Category));
    brandRepo = module.get(getRepositoryToken(Brand));
  });

  describe('create', () => {
    it('should create a product with category and brand', async () => {
      categoryRepo.findOne.mockResolvedValue(mockCategory);
      brandRepo.findOne.mockResolvedValue(mockBrand);
      productRepo.save.mockResolvedValue(mockProduct);

      const dto = {
        title: 'Product 1',
        description: 'Description',
        price: 100,
        image: 'img.png',
        categoryId: 1,
        brandId: 1,
      };

      const result = await service.create(dto);

      expect(categoryRepo.findOne).toHaveBeenCalledWith({ where: { id: dto.categoryId } });
      expect(brandRepo.findOne).toHaveBeenCalledWith({ where: { id: dto.brandId } });
      expect(productRepo.save).toHaveBeenCalled();
      expect(result).toEqual(mockProduct);
    });

    it('should create a product without category and brand', async () => {
      productRepo.save.mockResolvedValue(mockProduct);

      const dto = { title: 'Product 1', description: 'Desc', price: 100, image: 'img.png' };
      const result = await service.create(dto);

      expect(productRepo.save).toHaveBeenCalled();
      expect(result).toEqual(mockProduct);
    });
  });

  describe('findAll', () => {
    it('should return paginated products', async () => {
      const query = { page: 1, limit: 10 };
      const result = await service.findAll(query);

      expect(productRepo.createQueryBuilder).toHaveBeenCalled();
      expect(result.items).toEqual([mockProduct]);
      expect(result.total).toBe(1);
    });
  });

  describe('findOne', () => {
    it('should return a product by id', async () => {
      productRepo.findOne.mockResolvedValue(mockProduct);

      const result = await service.findOne(1);
      expect(productRepo.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: ['category', 'brand'],
      });
      expect(result).toEqual(mockProduct);
    });
  });

  describe('update', () => {
    it('should update product with category and brand', async () => {
      const dto = { title: 'Updated', categoryId: 1, brandId: 1 };
      productRepo.findOne.mockResolvedValue({ ...mockProduct });
      categoryRepo.findOne.mockResolvedValue(mockCategory);
      brandRepo.findOne.mockResolvedValue(mockBrand);
      productRepo.save.mockImplementation(item => Promise.resolve(item));

      const result = await service.update(1, dto);

      expect(categoryRepo.findOne).toHaveBeenCalledWith({ where: { id: dto.categoryId } });
      expect(brandRepo.findOne).toHaveBeenCalledWith({ where: { id: dto.brandId } });
      expect(result!.title).toBe('Updated');
    });

    it('should throw NotFoundException if category not found', async () => {
      const dto = { categoryId: 999 };
      productRepo.findOne.mockResolvedValue({ ...mockProduct });
      categoryRepo.findOne.mockResolvedValue(null);

      await expect(service.update(1, dto)).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException if brand not found', async () => {
      const dto = { brandId: 999 };
      productRepo.findOne.mockResolvedValue({ ...mockProduct });
      categoryRepo.findOne.mockResolvedValue(mockCategory);
      brandRepo.findOne.mockResolvedValue(null);

      await expect(service.update(1, dto)).rejects.toThrow(NotFoundException);
    });

    it('should return null if product not found', async () => {
      productRepo.findOne.mockResolvedValue(null);

      const result = await service.update(999, { title: 'Test' });
      expect(result).toBeNull();
    });
  });

  describe('remove', () => {
    it('should delete a product', async () => {
      productRepo.delete.mockResolvedValue({ affected: 1 });
      const result = await service.remove(1);

      expect(productRepo.delete).toHaveBeenCalledWith(1);
      expect(result).toEqual({ affected: 1 });
    });
  });
});