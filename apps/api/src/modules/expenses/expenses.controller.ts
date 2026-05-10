import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { ExpensesService } from './expenses.service'
import type {
  CreateExpenseDto,
  ExpenseDto,
  UpdateExpenseDto,
} from '@pepper-ops/types'

@UseGuards(JwtAuthGuard)
@Controller('expenses')
export class ExpensesController {
  constructor(private expensesService: ExpensesService) {}

  @Post()
  async create(
    @Body() createExpenseDto: CreateExpenseDto,
    @Request() req: any,
  ): Promise<ExpenseDto> {
    return this.expensesService.create(req.user.userId, createExpenseDto)
  }

  @Get()
  async findAll(
    @Query('storeId') storeId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('category') category?: string,
  ): Promise<ExpenseDto[]> {
    return this.expensesService.findAll({ storeId, from, to, category })
  }

  @Get(':id')
  async findById(@Param('id') id: string): Promise<ExpenseDto> {
    return this.expensesService.findById(id)
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateExpenseDto: UpdateExpenseDto,
  ): Promise<ExpenseDto> {
    return this.expensesService.update(id, updateExpenseDto)
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<ExpenseDto> {
    return this.expensesService.remove(id)
  }
}
