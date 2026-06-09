import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService) {}

  async signIn(username: string, pass: string) {
    // Mock user validation since we don't have password hashes yet
    if (username === 'admin' && pass === 'admin') {
      const payload = { sub: 1, username: 'admin', role: 'admin' };
      return {
        access_token: await this.jwtService.signAsync(payload),
      };
    }
    throw new UnauthorizedException();
  }
}
