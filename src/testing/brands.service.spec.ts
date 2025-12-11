import { Test, TestingModule } from '@nestjs/testing';
import { BrandsService } from '../brands/brands.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Brand } from '../entities/brands.entity';
import { NotFoundException } from '@nestjs/common';

describe('BrandsService', () => {
  let service: BrandsService;
  let brandRepo: any;

  const mockBrand = { id: 1, name: 'Nike', image: 'nike.png', products: [] };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BrandsService,
        {
          provide: getRepositoryToken(Brand),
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

    service = module.get<BrandsService>(BrandsService);
    brandRepo = module.get(getRepositoryToken(Brand));
  });

  describe('create', () => {
    it('should create a brand', async () => {
      const dto = { name: 'Nike', image: 'nike.png' };
      brandRepo.create.mockReturnValue(dto);
      brandRepo.save.mockResolvedValue(mockBrand);

      const result = await service.create(dto);

      expect(brandRepo.create).toHaveBeenCalledWith(dto);
      expect(brandRepo.save).toHaveBeenCalledWith(dto);
      expect(result).toEqual(mockBrand);
    });
  });

  describe('findAll', () => {
    it('should return all brands', async () => {
      brandRepo.find.mockResolvedValue([mockBrand]);
      const result = await service.findAll();
      expect(result).toEqual([mockBrand]);
    });
  });

  describe('findOne', () => {
    it('should return a brand by id', async () => {
      brandRepo.findOne.mockResolvedValue(mockBrand);
      const result = await service.findOne(1);
      expect(brandRepo.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(result).toEqual(mockBrand);
    });

    it('should throw NotFoundException if brand not found', async () => {
      brandRepo.findOne.mockResolvedValue(null);
      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a brand', async () => {
      const dto = { name: 'Adidas' };
      brandRepo.findOne.mockResolvedValue(mockBrand);
      brandRepo.update.mockResolvedValue({ affected: 1 });
      brandRepo.findOne.mockResolvedValue({ ...mockBrand, ...dto });

      const result = await service.update(1, dto);

      expect(brandRepo.update).toHaveBeenCalledWith(1, dto);
      expect(result.name).toBe('Adidas');
    });

    it('should throw NotFoundException if brand not found', async () => {
      brandRepo.findOne.mockResolvedValue(null);
      await expect(service.update(999, { name: 'Adidas' })).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete a brand', async () => {
      brandRepo.findOne.mockResolvedValue(mockBrand);
      brandRepo.delete.mockResolvedValue({ affected: 1 });

      const result = await service.remove(1);
      expect(brandRepo.delete).toHaveBeenCalledWith(1);
      expect(result).toEqual({ affected: 1 });
    });

    it('should throw NotFoundException if brand not found', async () => {
      brandRepo.findOne.mockResolvedValue(null);
      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });
});