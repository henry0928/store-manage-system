import { Controller, Post, UseGuards, Request } from '@nestjs/common'
import { AuthService } from './auth.service'
import { LocalAuthGuard } from './guards/local-auth.guard'
import type { LoginResponse } from '@pepper-ops/types'

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @UseGuards(LocalAuthGuard)
  @Post('login')
  async login(@Request() req: any): Promise<LoginResponse> {
    return this.authService.login(req.user)
  }

  @Post('logout')
  async logout() {
    return { message: 'Logged out successfully' }
  }
}
