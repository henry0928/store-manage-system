import { Injectable } from '@nestjs/common'
import { PrismaService } from '@/common/prisma/prisma.service'
import type { CreateStoreDto, StoreDto } from '@pepper-ops/types'

@Injectable()
export class StoresService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateStoreDto): Promise<StoreDto> {
    const result = await this.prisma.store.create({ data })
    return {
      ...result,
      address: result.address || undefined,
      phone: result.phone || undefined,
    }
  }

  async findAll(): Promise<StoreDto[]> {
    const results = await this.prisma.store.findMany()
    return results.map(result => ({
      ...result,
      address: result.address || undefined,
      phone: result.phone || undefined,
    }))
  }

  async findById(id: string): Promise<StoreDto> {
    const result = await this.prisma.store.findUnique({ where: { id } })
    if (!result) throw new Error('Store not found')
    return {
      ...result,
      address: result.address || undefined,
      phone: result.phone || undefined,
    }
  }

  async update(id: string, data: Partial<CreateStoreDto>): Promise<StoreDto> {
    const result = await this.prisma.store.update({ where: { id }, data })
    return {
      ...result,
      address: result.address || undefined,
      phone: result.phone || undefined,
    }
  }

  async changeStatus(id: string, status: 'ACTIVE' | 'INACTIVE'): Promise<StoreDto> {
    const result = await this.prisma.store.update({ where: { id }, data: { status } })
    return {
      ...result,
      address: result.address || undefined,
      phone: result.phone || undefined,
    }
  }
}
