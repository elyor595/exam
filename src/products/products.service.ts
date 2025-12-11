import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from '../entities/products.entity';
import { Repository } from 'typeorm';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Category } from '../entities/category.entity';
import { Brand } from '../entities/brands.entity';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private productRepo: Repository<Product>,

    @InjectRepository(Category)
    private categoryRepo: Repository<Category>,

    @InjectRepository(Brand)
    private brandRepo: Repository<Brand>,
  ) {}

  async create(dto: CreateProductDto) {
    const category = await this.categoryRepo.findOne({ where: { id: dto.categoryId } });
    const brand = await this.brandRepo.findOne({ where: { id: dto.brandId } });

    const product = this.productRepo.create({
      ...dto,
      category,
      brand,
    });

    return this.productRepo.save(product);
  }

async findAll(query: any) {
  const {
    page = 1,
    limit = 10,
    minPrice,
    maxPrice,
    categoryId,
    brandId,
    sort = 'createdAt',
    order = 'DESC',
    search,
  } = query;

  const qb = this.productRepo.createQueryBuilder('product')
    .leftJoinAndSelect('product.category', 'category')
    .leftJoinAndSelect('product.brand', 'brand');

  // 🔍 Qidiruv — title yoki description bo‘yicha
  if (search) {
    qb.andWhere(
      '(LOWER(product.title) LIKE LOWER(:search) OR LOWER(product.description) LIKE LOWER(:search))',
      { search: `%${search}%` },
    );
  }

  if (minPrice) qb.andWhere('product.price >= :minPrice', { minPrice });
  if (maxPrice) qb.andWhere('product.price <= :maxPrice', { maxPrice });
  if (categoryId) qb.andWhere('category.id = :categoryId', { categoryId });
  if (brandId) qb.andWhere('brand.id = :brandId', { brandId });

  qb.orderBy(`product.${sort}`, order.toUpperCase() as 'ASC' | 'DESC');

  qb.skip((page - 1) * limit).take(limit);

  const [items, total] = await qb.getManyAndCount();

  return {
    page: Number(page),
    limit: Number(limit),
    total,
    items,
  };
}

  findOne(id: number) {
    return this.productRepo.findOne({
      where: { id },
      relations: ['category', 'brand'],
    });
  }

  async update(id: number, dto: UpdateProductDto) {
    const product = await this.productRepo.findOne({ where: { id } });
    if (!product) return null;

    if (dto.categoryId) {
      product.category = await this.categoryRepo.findOne({ where: { id: dto.categoryId } });
    }

    if (dto.brandId) {
      product.brand = await this.brandRepo.findOne({ where: { id: dto.brandId } });
    }

    Object.assign(product, dto);

    return this.productRepo.save(product);
  }

  remove(id: number) {
    return this.productRepo.delete(id);
  }
}
