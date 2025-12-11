import { IsOptional, IsString, IsNumberString } from 'class-validator';

export class FilterProductDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  brand?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsNumberString()
  minPrice?: number | string;

  @IsOptional()
  @IsNumberString()
  maxPrice?: number | string;

  @IsOptional()
  @IsString()
  sort?: 'price_asc' | 'price_desc' | 'rating_desc' | 'newest';

  @IsOptional()
  @IsNumberString()
  page?: number | string;

  @IsOptional()
  @IsNumberString()
  limit?: number | string;
}