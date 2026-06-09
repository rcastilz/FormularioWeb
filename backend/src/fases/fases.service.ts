import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateFaseDto } from './dto/create-fase.dto';
import { UpdateFaseDto } from './dto/update-fase.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Fase } from './entities/fase.entity';

@Injectable()
export class FasesService {
  constructor(
    @InjectRepository(Fase)
    private fasesRepository: Repository<Fase>,
  ) {}

  create(createFaseDto: CreateFaseDto) {
    const fase = this.fasesRepository.create(createFaseDto);
    return this.fasesRepository.save(fase);
  }

  findAll(division?: string) {
    if (division) {
      return this.fasesRepository.find({ where: { division } });
    }
    return this.fasesRepository.find();
  }

  async findOne(id: number) {
    const fase = await this.fasesRepository.findOneBy({ id });
    if (!fase) throw new NotFoundException(`Fase #${id} no encontrada`);
    return fase;
  }

  async update(id: number, updateFaseDto: UpdateFaseDto) {
    const fase = await this.findOne(id);
    this.fasesRepository.merge(fase, updateFaseDto);
    return this.fasesRepository.save(fase);
  }

  async remove(id: number) {
    const fase = await this.findOne(id);
    return this.fasesRepository.remove(fase);
  }
}
