import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { AuthModule } from './modules/auth/auth.module'
import { UsersModule } from './modules/users/users.module'
import { StoresModule } from './modules/stores/stores.module'
import { ProductsModule } from './modules/products/products.module'
import { OrdersModule } from './modules/orders/orders.module'
import { DashboardModule } from './modules/dashboard/dashboard.module'
import { ExpensesModule } from './modules/expenses/expenses.module'
import { PosImportsModule } from './modules/pos-imports/pos-imports.module'
import { PrismaModule } from './common/prisma/prisma.module'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    StoresModule,
    ProductsModule,
    OrdersModule,
    DashboardModule,
    ExpensesModule,
    PosImportsModule,
  ],
})
export class AppModule {}
