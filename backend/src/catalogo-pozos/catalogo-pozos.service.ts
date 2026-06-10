import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CatalogoPozo } from './entities/catalogo-pozo.entity';

@Injectable()
export class CatalogoPozosService {
  constructor(
    @InjectRepository(CatalogoPozo)
    private readonly repo: Repository<CatalogoPozo>,
  ) {}

  findAll(codigo_division?: string) {
    if (codigo_division) {
      return this.repo.find({ where: { codigo_division } });
    }
    return this.repo.find();
  }

  create(data: any) {
    const cp = this.repo.create(data as Partial<CatalogoPozo>);
    return this.repo.save(cp);
  }

  async createBulk(data: any[]) {
    // Para simplificar, borramos y re-creamos para la carga masiva (o se puede hacer upsert)
    // Usaremos upsert por simplicidad o solo crear
    const cps = data.map(d => this.repo.create(d as Partial<CatalogoPozo>));
    return this.repo.save(cps);
  }

  async update(id: number, data: any) {
    await this.repo.update(id, data);
    return this.repo.findOne({ where: { id } });
  }

  async remove(id: number) {
    await this.repo.delete(id);
    return { success: true };
  }
}
