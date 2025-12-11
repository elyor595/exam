import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { CategoriesModule } from './category/category.module';
import { ProductModule } from './products/products.module';
import { OrdersModule } from './orders/orders.module';
import { CartModule } from './cart/cart.module';
import { BrandsModule } from './brands/brands.module';
import { WishlistModule } from './wishlist/wishlist.module';
import { ReviewModule } from './review/review.module';
import { PaymentModule } from './payment/payment.module';
@Module({
  imports: [
    ConfigModule.forRoot({envFilePath: ".env", isGlobal: true}),
    TypeOrmModule.forRoot({
    type: "postgres",
    username: "postgres",
    host: "localhost",
    port: 5432,
    database: "exam",
    password: "2200",
    autoLoadEntities: true,
    synchronize: true
  }),
    AuthModule,
    CategoriesModule,
    ProductModule,
    OrdersModule,
    CartModule,
    BrandsModule,
    WishlistModule,
    ReviewModule,
    PaymentModule
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}