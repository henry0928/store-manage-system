import { Injectable } from '@nestjs/common'
import { PrismaService } from '@/common/prisma/prisma.service'
import type { UserDto } from '@pepper-ops/types'

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<UserDto> {
    const user = await this.prisma.user.findUnique({ where: { id } })
    if (!user) throw new Error('User not found')
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role as any,
      storeId: user.storeId || undefined,
    }
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } })
  }
}
