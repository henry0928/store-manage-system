import { Body, Controller, Get, Param, Post, Request, UseGuards } from '@nestjs/common'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { PosImportsService } from './pos-imports.service'
import type { CreatePosImportDto, PosImportDto } from '@pepper-ops/types'

@UseGuards(JwtAuthGuard)
@Controller('pos-imports')
export class PosImportsController {
  constructor(private posImportsService: PosImportsService) {}

  @Post()
  async create(
    @Body() createPosImportDto: CreatePosImportDto,
    @Request() req: any,
  ): Promise<PosImportDto> {
    return this.posImportsService.create(req.user.userId, createPosImportDto)
  }

  @Get('store/:storeId')
  async findByStore(@Param('storeId') storeId: string): Promise<PosImportDto[]> {
    return this.posImportsService.findByStore(storeId)
  }

  @Get(':id')
  async findById(@Param('id') id: string): Promise<PosImportDto> {
    return this.posImportsService.findById(id)
  }
}
