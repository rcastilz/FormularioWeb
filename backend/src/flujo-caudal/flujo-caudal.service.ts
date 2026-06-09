import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FlujoCaudal } from './entities/flujo-caudal.entity';

@Injectable()
export class FlujoCaudalService {
  constructor(
    @InjectRepository(FlujoCaudal)
    private repo: Repository<FlujoCaudal>,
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
