import { Module } from '@nestjs/common'
import { PrismaModule } from '@/common/prisma/prisma.module'
import { PosImportsController } from './pos-imports.controller'
import { PosImportsService } from './pos-imports.service'

@Module({
  imports: [PrismaModule],
  controllers: [PosImportsController],
  providers: [PosImportsService],
})
export class PosImportsModule {}
