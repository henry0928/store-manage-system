import { Injectable } from '@nestjs/common'
import { PrismaService } from '@/common/prisma/prisma.service'
import type { CreateProductDto, ProductDto } from '@pepper-ops/types'

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async create(storeId: string, data: CreateProductDto): Promise<ProductDto> {
    const result = await this.prisma.product.create({
      data: {
        ...data,
        storeId,
      },
    })
    return {
      ...result,
      category: result.category || undefined,
      estimatedCost: result.estimatedCost || undefined,
    }
  }

  async findByStore(storeId: string): Promise<ProductDto[]> {
    const results = await this.prisma.product.findMany({
      where: { storeId, status: 'ACTIVE' },
      orderBy: { price: 'asc' },
    })
    return results.map(result => ({
      ...result,
      category: result.category || undefined,
      estimatedCost: result.estimatedCost || undefined,
    }))
  }

  async findById(id: string): Promise<ProductDto> {
    const result = await this.prisma.product.findUnique({ where: { id } })
    if (!result) throw new Error('Product not found')
    return {
      ...result,
      category: result.category || undefined,
      estimatedCost: result.estimatedCost || undefined,
    }
  }

  async update(id: string, data: Partial<CreateProductDto>): Promise<ProductDto> {
    const result = await this.prisma.product.update({ where: { id }, data })
    return {
      ...result,
      category: result.category || undefined,
      estimatedCost: result.estimatedCost || undefined,
    }
  }

  async disable(id: string): Promise<ProductDto> {
    const result = await this.prisma.product.update({
      where: { id },
      data: { status: 'INACTIVE' },
    })
    return {
      ...result,
      category: result.category || undefined,
      estimatedCost: result.estimatedCost || undefined,
    }
  }
}
