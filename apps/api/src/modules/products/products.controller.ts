import { Controller, Get, Post, Body, Param, Patch, UseGuards, Delete } from '@nestjs/common'
import { ProductsService } from './products.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import type { CreateProductDto, ProductDto } from '@pepper-ops/types'

@UseGuards(JwtAuthGuard)
@Controller('products')
export class ProductsController {
  constructor(private productsService: ProductsService) {}

  @Post(':storeId')
  async create(
    @Param('storeId') storeId: string,
    @Body() createProductDto: CreateProductDto,
  ): Promise<ProductDto> {
    return this.productsService.create(storeId, createProductDto)
  }

  @Get('store/:storeId')
  async findByStore(@Param('storeId') storeId: string): Promise<ProductDto[]> {
    return this.productsService.findByStore(storeId)
  }

  @Get(':id')
  async findById(@Param('id') id: string): Promise<ProductDto> {
    return this.productsService.findById(id)
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() data: Partial<CreateProductDto>,
  ): Promise<ProductDto> {
    return this.productsService.update(id, data)
  }

  @Delete(':id')
  async disable(@Param('id') id: string): Promise<ProductDto> {
    return this.productsService.disable(id)
  }
}
