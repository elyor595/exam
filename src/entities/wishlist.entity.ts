import { Entity, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';
import { Auth } from '../entities/auth.entity';
import { Product } from '../entities/products.entity';

@Entity()
export class Wishlist {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Auth, { onDelete: 'CASCADE' })
  user: Auth;

  @ManyToOne(() => Product, { onDelete: 'CASCADE' })
  product: Product;
}