import { Entity, PrimaryGeneratedColumn, ManyToOne, Column } from 'typeorm';
import { Auth } from '../entities/auth.entity';
import { Product } from '../entities/products.entity';

@Entity()
export class Cart {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Auth, { onDelete: 'CASCADE' })
  user: Auth;

  @ManyToOne(() => Product, { onDelete: 'CASCADE' })
  product: Product;

  @Column({ type: 'int', default: 1 })
  quantity: number;
}