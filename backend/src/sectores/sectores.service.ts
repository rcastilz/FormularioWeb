import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateSectoreDto } from './dto/create-sectore.dto';
import { UpdateSectoreDto } from './dto/update-sectore.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Sectore } from './entities/sectore.entity';

@Injectable()
export class SectoresService {
  constructor(
    @InjectRepository(Sectore)
    private sectoresRepository: Repository<Sectore>,
  ) {}

  create(createSectoreDto: CreateSectoreDto) {
    const sectore = this.sectoresRepository.create(createSectoreDto);
    return this.sectoresRepository.save(sectore);
  }

  findAll(division?: string, fase?: string) {
    const where: any = {};
    if (division) where.division = division;
    if (fase) where.fase = fase;
    return this.sectoresRepository.find({ where });
  }

  async findOne(id: number) {
    const sectore = await this.sectoresRepository.findOneBy({ id });
    if (!sectore) throw new NotFoundException(`Sector #${id} no encontrado`);
    return sectore;
  }

  async update(id: number, updateSectoreDto: UpdateSectoreDto) {
    const sectore = await this.findOne(id);
    this.sectoresRepository.merge(sectore, updateSectoreDto);
    return this.sectoresRepository.save(sectore);
  }

  async remove(id: number) {
    const sectore = await this.findOne(id);
    return this.sectoresRepository.remove(sectore);
  }
}
