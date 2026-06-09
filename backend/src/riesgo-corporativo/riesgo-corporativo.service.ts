import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateRiesgoCorporativoDto } from './dto/create-riesgo-corporativo.dto';
import { UpdateRiesgoCorporativoDto } from './dto/update-riesgo-corporativo.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RiesgoCorporativo } from './entities/riesgo-corporativo.entity';

@Injectable()
export class RiesgoCorporativoService {
  constructor(
    @InjectRepository(RiesgoCorporativo)
    private repo: Repository<RiesgoCorporativo>,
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

  async findOne(id: string) {
    const item = await this.repo.findOneBy({ id });
    if (!item) throw new NotFoundException('Riesgo no encontrado');
    return item;
  }

  async update(id: string, updateDto: any) {
    const item = await this.findOne(id);
    this.repo.merge(item, updateDto);
    return this.repo.save(item);
  }

  async remove(id: string) {
    const item = await this.findOne(id);
    return this.repo.remove(item);
  }
}
