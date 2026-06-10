import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CatalogoSonda } from './entities/catalogo-sonda.entity';

@Injectable()
export class CatalogoSondasService {
  constructor(
    @InjectRepository(CatalogoSonda)
    private readonly repo: Repository<CatalogoSonda>,
  ) {}

  findAll() {
    return this.repo.find();
  }

  create(data: any) {
    const cs = this.repo.create(data as Partial<CatalogoSonda>);
    return this.repo.save(cs);
  }

  async update(id: number, data: any) {
    await this.repo.update(id, data);
    return this.repo.findOne({ where: { id } });
  }

  async remove(id: number) {
    await this.repo.delete(id);
  }

  async bulkInsert(data: any[]) {
    const records = this.repo.create(data);
    await this.repo.save(records);
    return { success: true, count: records.length };
  }
}
