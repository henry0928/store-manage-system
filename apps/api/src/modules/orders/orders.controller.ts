import { Controller, Get, Post, Body, Param, Patch, UseGuards, Request } from '@nestjs/common'
import { OrdersService } from './orders.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import type { CreateOrderDto, OrderDto } from '@pepper-ops/types'

@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @Post()
  async create(@Body() createOrderDto: CreateOrderDto, @Request() req: any): Promise<OrderDto> {
    return this.ordersService.create(createOrderDto.storeId, req.user.userId, createOrderDto)
  }

  @Get('store/:storeId')
  async findByStore(@Param('storeId') storeId: string): Promise<OrderDto[]> {
    return this.ordersService.findByStore(storeId)
  }

  @Get(':id')
  async findById(@Param('id') id: string): Promise<OrderDto> {
    return this.ordersService.findById(id)
  }

  @Patch(':id/cancel')
  async cancel(@Param('id') id: string): Promise<OrderDto> {
    return this.ordersService.cancel(id)
  }
}
