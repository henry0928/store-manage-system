import { Controller, Get, Post, Body, Param, Patch, UseGuards } from '@nestjs/common'
import { StoresService } from './stores.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import type { CreateStoreDto, StoreDto } from '@pepper-ops/types'

@UseGuards(JwtAuthGuard)
@Controller('stores')
export class StoresController {
  constructor(private storesService: StoresService) {}

  @Post()
  async create(@Body() createStoreDto: CreateStoreDto): Promise<StoreDto> {
    return this.storesService.create(createStoreDto)
  }

  @Get()
  async findAll(): Promise<StoreDto[]> {
    return this.storesService.findAll()
  }

  @Get(':id')
  async findById(@Param('id') id: string): Promise<StoreDto> {
    return this.storesService.findById(id)
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() data: Partial<CreateStoreDto>): Promise<StoreDto> {
    return this.storesService.update(id, data)
  }

  @Patch(':id/status')
  async changeStatus(
    @Param('id') id: string,
    @Body() body: { status: 'ACTIVE' | 'INACTIVE' },
  ): Promise<StoreDto> {
    return this.storesService.changeStatus(id, body.status)
  }
}
