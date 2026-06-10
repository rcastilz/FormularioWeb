import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Usuario } from './entities/usuario.entity';

@Injectable()
export class UsuariosService implements OnModuleInit {
  constructor(
    @InjectRepository(Usuario)
    private usuariosRepository: Repository<Usuario>,
  ) {}

  async onModuleInit() {
    const adminExists = await this.usuariosRepository.findOneBy({ email: 'admin@codelco.cl' });
    if (!adminExists) {
      const admin = this.usuariosRepository.create({
        nombre: 'Admin General',
        email: 'admin@codelco.cl',
        password: await bcrypt.hash('123456', 10),
        rol: 'Administrador',
        division: 'CM',
        primerIngreso: true,
      });
      await this.usuariosRepository.save(admin);
    }

    // MIGRACIÓN AUTOMÁTICA: Forzar reseteo definitivo del admin
    const adminU = await this.usuariosRepository.findOneBy({ email: 'admin@codelco.cl' });
    if (adminU) {
      adminU.password = await bcrypt.hash('123456', 10);
      await this.usuariosRepository.save(adminU);
      console.log('Contraseña de admin@codelco.cl forzada a 123456.');
    }
  }

  async create(createUsuarioDto: CreateUsuarioDto) {
    const password = '123456';
    const hashedPassword = await bcrypt.hash(password, 10);
    const usuario = this.usuariosRepository.create({
      ...createUsuarioDto,
      password: hashedPassword,
      primerIngreso: true,
    });
    console.log(`[N8N SIMULACIÓN] Enviando correo de creación a: ${usuario.email} con contraseña: ${password}`);
    return this.usuariosRepository.save(usuario);
  }

  async findByEmail(email: string) {
    return this.usuariosRepository.findOneBy({ email });
  }

  async changePassword(id: number, newPassword: string) {
    const usuario = await this.findOne(id);
    usuario.password = await bcrypt.hash(newPassword, 10);
    usuario.primerIngreso = false;
    return this.usuariosRepository.save(usuario);
  }

  findAll() {
    return this.usuariosRepository.find();
  }

  async findOne(id: number) {
    const usuario = await this.usuariosRepository.findOneBy({ id });
    if (!usuario) throw new NotFoundException(`Usuario #${id} no encontrado`);
    return usuario;
  }

  async update(id: number, updateUsuarioDto: UpdateUsuarioDto) {
    const usuario = await this.findOne(id);
    this.usuariosRepository.merge(usuario, updateUsuarioDto);
    return this.usuariosRepository.save(usuario);
  }

  async remove(id: number) {
    const usuario = await this.findOne(id);
    return this.usuariosRepository.remove(usuario);
  }
}
