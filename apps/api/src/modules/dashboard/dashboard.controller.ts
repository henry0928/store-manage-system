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
      this.parseDateParam(from),
      this.parseDateParam(to),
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
      this.parseDateParam(from),
      this.parseDateParam(to),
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
      this.parseDateParam(from),
      this.parseDateParam(to),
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
      this.parseDateParam(from),
      this.parseDateParam(to),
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
      this.parseDateParam(from),
      this.parseDateParam(to),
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
      this.parseDateParam(from),
      this.parseDateParam(to),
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
      this.parseDateParam(from),
      this.parseDateParam(to),
    )
  }

  private parseDateParam(value: string): Date {
    const [year, month, day] = value.split('-').map(Number)
    if (year && month && day) return new Date(year, month - 1, day)
    return new Date(value)
  }
}
