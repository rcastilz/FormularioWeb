import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsuariosService } from '../usuarios/usuarios.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private usuariosService: UsuariosService
  ) {}

  async signIn(email: string, pass: string) {
    const user = await this.usuariosService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }
    const isMatch = await bcrypt.compare(pass, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Credenciales inválidas');
    }
    const payload = { sub: user.id, email: user.email, rol: user.rol };
    return {
      access_token: await this.jwtService.signAsync(payload),
      user: {
        id: user.id.toString(),
        nombre: user.nombre,
        rol: user.rol,
        division: user.division,
        email: user.email,
        primerIngreso: user.primerIngreso
      }
    };
  }
}
