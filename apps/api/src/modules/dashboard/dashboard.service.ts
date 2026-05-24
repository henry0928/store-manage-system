import { Injectable } from '@nestjs/common'
import { PrismaService } from '@/common/prisma/prisma.service'
import type {
  DashboardSummary,
  ExpenseCategoryData,
  RevenueTrendData,
  RevenueExpenseData,
  ProductRankingData,
  PaymentMethodData,
  HourlySalesData,
} from '@pepper-ops/types'
import { expenseCategoryLabels } from '@pepper-ops/types'

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getSummary(
    storeId: string,
    from: Date,
    to: Date,
  ): Promise<DashboardSummary> {
    const range = this.normalizeDateRange(from, to)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)

    // Today's revenue
    const todayOrders = await this.prisma.order.findMany({
      where: {
        storeId,
        status: 'COMPLETED',
        createdAt: {
          gte: today,
          lt: tomorrow,
        },
      },
    })
    const todayRevenue = todayOrders.reduce((sum, order) => sum + order.totalAmount, 0)

    // Yesterday's revenue
    const yesterdayOrders = await this.prisma.order.findMany({
      where: {
        storeId,
        status: 'COMPLETED',
        createdAt: {
          gte: yesterday,
          lt: today,
        },
      },
    })
    const yesterdayRevenue = yesterdayOrders.reduce((sum, order) => sum + order.totalAmount, 0)

    // Month to date revenue
    const mtdOrders = await this.prisma.order.findMany({
      where: {
        storeId,
        status: 'COMPLETED',
        createdAt: {
          gte: monthStart,
          lt: tomorrow,
        },
      },
    })
    const monthToDateRevenue = mtdOrders.reduce((sum, order) => sum + order.totalAmount, 0)

    const todayOrderCount = todayOrders.length
    const averageOrderValue =
      todayOrderCount > 0 ? Math.round(todayRevenue / todayOrderCount) : 0

    const rangeOrders = await this.prisma.order.findMany({
      where: {
        storeId,
        status: 'COMPLETED',
        createdAt: { gte: range.from, lte: range.to },
      },
      include: { items: true },
    })

    const rangeExpenses = await this.prisma.expense.findMany({
      where: {
        storeId,
        expenseDate: { gte: range.from, lte: range.to },
      },
    })

    const revenue = rangeOrders.reduce((sum, order) => sum + order.totalAmount, 0)
    const orderCount = rangeOrders.length
    const totalItemQuantity = rangeOrders.reduce(
      (sum, order) =>
        sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
      0,
    )
    const totalExpense = rangeExpenses.reduce(
      (sum, expense) => sum + expense.amount,
      0,
    )

    return {
      todayRevenue,
      todayOrders: todayOrderCount,
      averageOrderValue,
      monthToDateRevenue,
      yesterdayRevenue,
      revenue,
      orderCount,
      totalItemQuantity,
      totalExpense,
      estimatedNetProfit: revenue - totalExpense,
    }
  }

  async getRevenueTrend(
    storeId: string,
    from: Date,
    to: Date,
    days: number = 30,
  ): Promise<RevenueTrendData[]> {
    const range = this.normalizeDateRange(from, to)
    const orders = await this.prisma.order.findMany({
      where: {
        storeId,
        status: 'COMPLETED',
        createdAt: {
          gte: range.from,
          lte: range.to,
        },
      },
    })

    const revenueByDate: Map<string, number> = new Map()

    for (let i = 0; i < days; i++) {
      const date = new Date(range.from)
      date.setDate(date.getDate() + i)
      const dateStr = this.formatDate(date)
      revenueByDate.set(dateStr, 0)
    }

    orders.forEach((order) => {
      const dateStr = this.formatDate(order.createdAt)
      const current = revenueByDate.get(dateStr) || 0
      revenueByDate.set(dateStr, current + order.totalAmount)
    })

    return Array.from(revenueByDate.entries()).map(([date, revenue]) => ({
      date,
      revenue,
    }))
  }

  async getProductRanking(
    storeId: string,
    from: Date,
    to: Date,
  ): Promise<ProductRankingData[]> {
    const range = this.normalizeDateRange(from, to)
    const orders = await this.prisma.order.findMany({
      where: {
        storeId,
        status: 'COMPLETED',
        createdAt: { gte: range.from, lte: range.to },
      },
      include: { items: true },
    })

    const productMap: Map<string, { quantity: number; revenue: number; name: string }> =
      new Map()

    orders.forEach((order) => {
      order.items.forEach((item) => {
        const key = item.productId
        const current = productMap.get(key) || { quantity: 0, revenue: 0, name: '' }
        productMap.set(key, {
          quantity: current.quantity + item.quantity,
          revenue: current.revenue + item.subtotal,
          name: item.productNameSnapshot,
        })
      })
    })

    return Array.from(productMap.entries())
      .map(([productId, data]) => ({
        productId,
        productName: data.name,
        quantity: data.quantity,
        revenue: data.revenue,
      }))
      .sort((a, b) => b.quantity - a.quantity)
  }

  async getRevenueExpense(
    storeId: string,
    from: Date,
    to: Date,
    days: number = 30,
  ): Promise<RevenueExpenseData[]> {
    const range = this.normalizeDateRange(from, to)
    const [orders, expenses] = await Promise.all([
      this.prisma.order.findMany({
        where: {
          storeId,
          status: 'COMPLETED',
          createdAt: { gte: range.from, lte: range.to },
        },
      }),
      this.prisma.expense.findMany({
        where: {
          storeId,
          expenseDate: { gte: range.from, lte: range.to },
        },
      }),
    ])

    const byDate: Map<string, { revenue: number; expense: number }> = new Map()

    for (let i = 0; i < days; i++) {
      const date = new Date(range.from)
      date.setDate(date.getDate() + i)
      byDate.set(this.formatDate(date), { revenue: 0, expense: 0 })
    }

    orders.forEach((order) => {
      const date = this.formatDate(order.createdAt)
      const current = byDate.get(date) || { revenue: 0, expense: 0 }
      byDate.set(date, { ...current, revenue: current.revenue + order.totalAmount })
    })

    expenses.forEach((expense) => {
      const date = this.formatDate(expense.expenseDate)
      const current = byDate.get(date) || { revenue: 0, expense: 0 }
      byDate.set(date, { ...current, expense: current.expense + expense.amount })
    })

    return Array.from(byDate.entries()).map(([date, values]) => ({
      date,
      revenue: values.revenue,
      expense: values.expense,
    }))
  }

  async getExpenseCategories(
    storeId: string,
    from: Date,
    to: Date,
  ): Promise<ExpenseCategoryData[]> {
    const range = this.normalizeDateRange(from, to)
    const expenses = await this.prisma.expense.groupBy({
      by: ['category'],
      where: {
        storeId,
        expenseDate: { gte: range.from, lte: range.to },
      },
      _sum: { amount: true },
    })

    return expenses.map((expense) => ({
      category: expense.category,
      categoryLabel: expenseCategoryLabels[expense.category],
      amount: expense._sum.amount || 0,
    }))
  }

  async getPaymentMethods(
    storeId: string,
    from: Date,
    to: Date,
  ): Promise<PaymentMethodData[]> {
    const range = this.normalizeDateRange(from, to)
    const orders = await this.prisma.order.findMany({
      where: {
        storeId,
        status: 'COMPLETED',
        createdAt: { gte: range.from, lte: range.to },
      },
    })

    const paymentMap: Map<string, { count: number; revenue: number }> = new Map()

    orders.forEach((order) => {
      const method = order.paymentMethod
      const current = paymentMap.get(method) || { count: 0, revenue: 0 }
      paymentMap.set(method, {
        count: current.count + 1,
        revenue: current.revenue + order.totalAmount,
      })
    })

    return Array.from(paymentMap.entries()).map(([method, data]) => ({
      method,
      count: data.count,
      revenue: data.revenue,
    }))
  }

  async getHourlySales(
    storeId: string,
    from: Date,
    to: Date,
  ): Promise<HourlySalesData[]> {
    const range = this.normalizeDateRange(from, to)
    const orders = await this.prisma.order.findMany({
      where: {
        storeId,
        status: 'COMPLETED',
        createdAt: { gte: range.from, lte: range.to },
      },
    })

    const hourlyMap: Map<number, { orders: number; revenue: number }> = new Map()

    // Initialize all hours
    for (let i = 0; i < 24; i++) {
      hourlyMap.set(i, { orders: 0, revenue: 0 })
    }

    orders.forEach((order) => {
      const hour = order.createdAt.getHours()
      const current = hourlyMap.get(hour) || { orders: 0, revenue: 0 }
      hourlyMap.set(hour, {
        orders: current.orders + 1,
        revenue: current.revenue + order.totalAmount,
      })
    })

    return Array.from(hourlyMap.entries())
      .map(([hour, data]) => ({
        hour,
        orders: data.orders,
        revenue: data.revenue,
      }))
      .sort((a, b) => a.hour - b.hour)
  }

  private normalizeDateRange(from: Date, to: Date) {
    const rangeFrom = new Date(from)
    rangeFrom.setHours(0, 0, 0, 0)

    const rangeTo = new Date(to)
    rangeTo.setHours(23, 59, 59, 999)

    return { from: rangeFrom, to: rangeTo }
  }

  private formatDate(date: Date) {
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${date.getFullYear()}-${month}-${day}`
  }
}
