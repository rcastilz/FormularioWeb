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

  findAll() {
    return this.repo.find();
  }

  create(data: any) {
    const cp = this.repo.create(data as Partial<CatalogoPozo>);
    return this.repo.save(cp);
  }
}
