import { Controller, Get, Query, UseGuards } from '@nestjs/common'
import { DashboardService } from './dashboard.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import type {
  DashboardSummary,
  ExpenseCategoryData,
  RevenueTrendData,
  RevenueExpenseData,
  ProductRankingData,
  PaymentMethodData,
  HourlySalesData,
} from '@pepper-ops/types'

@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  @Get('summary')
  async getSummary(
    @Query('storeId') storeId: string,
    @Query('from') from: string,
    @Query('to') to: string,
  ): Promise<DashboardSummary> {
    return this.dashboardService.getSummary(
      storeId,
      new Date(from),
      new Date(to),
    )
  }

  @Get('revenue-trend')
  async getRevenueTrend(
    @Query('storeId') storeId: string,
    @Query('from') from: string,
    @Query('to') to: string,
    @Query('days') days?: string,
  ): Promise<RevenueTrendData[]> {
    return this.dashboardService.getRevenueTrend(
      storeId,
      new Date(from),
      new Date(to),
      days ? parseInt(days) : 30,
    )
  }

  @Get('product-ranking')
  async getProductRanking(
    @Query('storeId') storeId: string,
    @Query('from') from: string,
    @Query('to') to: string,
  ): Promise<ProductRankingData[]> {
    return this.dashboardService.getProductRanking(
      storeId,
      new Date(from),
      new Date(to),
    )
  }

  @Get('revenue-expense')
  async getRevenueExpense(
    @Query('storeId') storeId: string,
    @Query('from') from: string,
    @Query('to') to: string,
    @Query('days') days?: string,
  ): Promise<RevenueExpenseData[]> {
    return this.dashboardService.getRevenueExpense(
      storeId,
      new Date(from),
      new Date(to),
      days ? parseInt(days) : 30,
    )
  }

  @Get('expense-categories')
  async getExpenseCategories(
    @Query('storeId') storeId: string,
    @Query('from') from: string,
    @Query('to') to: string,
  ): Promise<ExpenseCategoryData[]> {
    return this.dashboardService.getExpenseCategories(
      storeId,
      new Date(from),
      new Date(to),
    )
  }

  @Get('payment-methods')
  async getPaymentMethods(
    @Query('storeId') storeId: string,
    @Query('from') from: string,
    @Query('to') to: string,
  ): Promise<PaymentMethodData[]> {
    return this.dashboardService.getPaymentMethods(
      storeId,
      new Date(from),
      new Date(to),
    )
  }

  @Get('hourly-sales')
  async getHourlySales(
    @Query('storeId') storeId: string,
    @Query('from') from: string,
    @Query('to') to: string,
  ): Promise<HourlySalesData[]> {
    return this.dashboardService.getHourlySales(
      storeId,
      new Date(from),
      new Date(to),
    )
  }
}
