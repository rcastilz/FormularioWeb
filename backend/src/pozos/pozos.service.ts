import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pozo } from './entities/pozo.entity';

@Injectable()
export class PozosService {
  constructor(
    @InjectRepository(Pozo)
    private repo: Repository<Pozo>,
  ) {}

  create(createDto: any) {
    const item = this.repo.create(createDto);
    return this.repo.save(item);
  }

  findAll(division?: string) {
    if (division && division !== 'CM') {
      return this.repo.find({ where: { division } });
    }
    return this.repo.find();
  }

  async findOne(id: number) {
    const item = await this.repo.findOneBy({ id });
    if (!item) throw new NotFoundException('No encontrado');
    return item;
  }

  async update(id: number, updateDto: any) {
    const item = await this.findOne(id);
    this.repo.merge(item, updateDto);
    return this.repo.save(item);
  }

  async remove(id: number) {
    const item = await this.findOne(id);
    return this.repo.remove(item);
  }
}
