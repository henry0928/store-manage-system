import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '@/common/prisma/prisma.service'
import type { CreatePosImportDto, PosImportDto } from '@pepper-ops/types'

@Injectable()
export class PosImportsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, data: CreatePosImportDto): Promise<PosImportDto> {
    const posImport = await this.prisma.posImport.create({
      data: {
        storeId: data.storeId,
        fileName: data.fileName,
        fileType: data.fileType,
        uploadedById: userId,
        importStatus: 'UPLOADED',
      },
    })

    return this.formatPosImport(posImport)
  }

  async findByStore(storeId: string): Promise<PosImportDto[]> {
    const imports = await this.prisma.posImport.findMany({
      where: { storeId },
      orderBy: { uploadedAt: 'desc' },
    })

    return imports.map((posImport) => this.formatPosImport(posImport))
  }

  async findById(id: string): Promise<PosImportDto> {
    const posImport = await this.prisma.posImport.findUnique({ where: { id } })
    if (!posImport) {
      throw new NotFoundException('POS import not found')
    }

    return this.formatPosImport(posImport)
  }

  private formatPosImport(posImport: any): PosImportDto {
    return {
      id: posImport.id,
      storeId: posImport.storeId,
      fileName: posImport.fileName,
      fileType: posImport.fileType,
      importStatus: posImport.importStatus,
      uploadedById: posImport.uploadedById,
      uploadedAt: posImport.uploadedAt,
    }
  }
}
