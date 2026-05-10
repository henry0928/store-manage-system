import { Injectable, BadRequestException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
// @ts-ignore
import * as bcrypt from 'bcryptjs'
import { PrismaService } from '@/common/prisma/prisma.service'
import type { LoginResponse, UserDto } from '@pepper-ops/types'

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } })
    if (!user) {
      throw new BadRequestException('Invalid credentials')
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash)
    if (!isPasswordValid) {
      throw new BadRequestException('Invalid credentials')
    }

    return user
  }

  async login(user: any): Promise<LoginResponse> {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    }
    const accessToken = this.jwtService.sign(payload)

    const userDto: UserDto = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      storeId: user.storeId,
    }

    return {
      access_token: accessToken,
      user: userDto,
    }
  }

  async hashPassword(password: string): Promise<string> {
    const saltRounds = 10
    return bcrypt.hash(password, saltRounds)
  }
}
