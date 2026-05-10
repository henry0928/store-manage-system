import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '@/common/prisma/prisma.service'
import type {
  CreateExpenseDto,
  ExpenseCategory,
  ExpenseDto,
  UpdateExpenseDto,
} from '@pepper-ops/types'
import { expenseCategoryLabels } from '@pepper-ops/types'

@Injectable()
export class ExpensesService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, data: CreateExpenseDto): Promise<ExpenseDto> {
    const expense = await this.prisma.expense.create({
      data: {
        storeId: data.storeId,
        category: data.category,
        amount: data.amount,
        description: data.description,
        expenseDate: new Date(data.expenseDate),
        createdById: userId,
      },
    })

    return this.formatExpense(expense)
  }

  async findAll(filters: {
    storeId: string
    from?: string
    to?: string
    category?: string
  }): Promise<ExpenseDto[]> {
    const expenses = await this.prisma.expense.findMany({
      where: {
        storeId: filters.storeId,
        category: filters.category as any,
        expenseDate: {
          gte: filters.from ? new Date(filters.from) : undefined,
          lte: filters.to ? new Date(filters.to) : undefined,
        },
      },
      orderBy: { expenseDate: 'desc' },
    })

    return expenses.map((expense) => this.formatExpense(expense))
  }

  async findById(id: string): Promise<ExpenseDto> {
    const expense = await this.prisma.expense.findUnique({ where: { id } })
    if (!expense) {
      throw new NotFoundException('Expense not found')
    }

    return this.formatExpense(expense)
  }

  async update(id: string, data: UpdateExpenseDto): Promise<ExpenseDto> {
    const expense = await this.prisma.expense.update({
      where: { id },
      data: {
        category: data.category,
        amount: data.amount,
        description: data.description,
        expenseDate: data.expenseDate ? new Date(data.expenseDate) : undefined,
      },
    })

    return this.formatExpense(expense)
  }

  async remove(id: string): Promise<ExpenseDto> {
    const expense = await this.prisma.expense.delete({ where: { id } })
    return this.formatExpense(expense)
  }

  private formatExpense(expense: any): ExpenseDto {
    return {
      id: expense.id,
      storeId: expense.storeId,
      category: expense.category,
      categoryLabel: expenseCategoryLabels[expense.category as ExpenseCategory],
      amount: expense.amount,
      description: expense.description || undefined,
      expenseDate: expense.expenseDate,
      createdById: expense.createdById,
      createdAt: expense.createdAt,
      updatedAt: expense.updatedAt,
    }
  }
}
