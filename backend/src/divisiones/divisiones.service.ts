import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Division } from './entities/divisione.entity';

@Injectable()
export class DivisionesService {
  constructor(@InjectRepository(Division) private repo: Repository<Division>) {}
  create(dto: any) { return this.repo.save(this.repo.create(dto)); }
  findAll() { return this.repo.find(); }
  update(id: number, dto: any) { return this.repo.update(id, dto); }
  remove(id: number) { return this.repo.delete(id); }
}