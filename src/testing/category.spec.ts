import { Test, TestingModule } from '@nestjs/testing';
import { CategoriesService } from '../category/category.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Category } from '../entities/category.entity';
import { NotFoundException } from '@nestjs/common';

describe('CategoriesService', () => {
  let service: CategoriesService;
  let categoryRepo: any;

  const mockCategory = { id: 1, name: 'Electronics', image: 'electronics.png', products: [] };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoriesService,
        {
          provide: getRepositoryToken(Category),
          useValue: {
            find: jest.fn(),
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<CategoriesService>(CategoriesService);
    categoryRepo = module.get(getRepositoryToken(Category));
  });

  describe('create', () => {
    it('should create a category', async () => {
      const dto = { name: 'Electronics', image: 'electronics.png' };
      categoryRepo.create.mockReturnValue(dto);
      categoryRepo.save.mockResolvedValue(mockCategory);

      const result = await service.create(dto);

      expect(categoryRepo.create).toHaveBeenCalledWith(dto);
      expect(categoryRepo.save).toHaveBeenCalledWith(dto);
      expect(result).toEqual(mockCategory);
    });
  });

  describe('findAll', () => {
    it('should return all categories', async () => {
      categoryRepo.find.mockResolvedValue([mockCategory]);
      const result = await service.findAll();
      expect(result).toEqual([mockCategory]);
    });
  });

  describe('findOne', () => {
    it('should return a category by id', async () => {
      categoryRepo.findOne.mockResolvedValue(mockCategory);
      const result = await service.findOne(1);
      expect(categoryRepo.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(result).toEqual(mockCategory);
    });

    it('should throw NotFoundException if category not found', async () => {
      categoryRepo.findOne.mockResolvedValue(null);
      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a category', async () => {
      const dto = { name: 'Gadgets' };
      categoryRepo.findOne.mockResolvedValue(mockCategory);
      categoryRepo.update.mockResolvedValue({ affected: 1 });
      categoryRepo.findOne.mockResolvedValue({ ...mockCategory, ...dto });

      const result = await service.update(1, dto);

      expect(categoryRepo.update).toHaveBeenCalledWith(1, dto);
      expect(result.name).toBe('Gadgets');
    });

    it('should throw NotFoundException if category not found', async () => {
      categoryRepo.findOne.mockResolvedValue(null);
      await expect(service.update(999, { name: 'Gadgets' })).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete a category', async () => {
      categoryRepo.findOne.mockResolvedValue(mockCategory);
      categoryRepo.delete.mockResolvedValue({ affected: 1 });

      const result = await service.remove(1);
      expect(categoryRepo.delete).toHaveBeenCalledWith(1);
      expect(result).toEqual({ affected: 1 });
    });

    it('should throw NotFoundException if category not found', async () => {
      categoryRepo.findOne.mockResolvedValue(null);
      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });
});