const fs = require('fs');
const path = require('path');

const entities = [
  { name: 'Fase', folder: 'fases' },
  { name: 'Sectore', folder: 'sectores' },
  { name: 'FlujoCaudal', folder: 'flujo-caudal' },
  { name: 'Pozo', folder: 'pozos' },
];

const basePath = path.join(__dirname, 'src');

entities.forEach(entity => {
  const serviceFile = path.join(basePath, entity.folder, `${entity.folder}.service.ts`);
  
  let idType = 'number';
  
  const content = `import { Injectable, NotFoundException } from '@nestjs/common';
import { Create${entity.name}Dto } from './dto/create-${entity.name.toLowerCase().replace('flujocaudal', 'flujo-caudal').replace('sectore', 'sectore')}.dto';
import { Update${entity.name}Dto } from './dto/update-${entity.name.toLowerCase().replace('flujocaudal', 'flujo-caudal').replace('sectore', 'sectore')}.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ${entity.name} } from './entities/${entity.folder.replace('sectores', 'sectore')}.entity';

@Injectable()
export class ${entity.name.replace('Sectore', 'Sectores')}Service {
  constructor(
    @InjectRepository(${entity.name})
    private readonly repo: Repository<${entity.name}>,
  ) {}

  create(createDto: any) {
    const item = this.repo.create(createDto);
    return this.repo.save(item);
  }

  findAll() {
    return this.repo.find();
  }

  async findOne(id: ${idType}) {
    const item = await this.repo.findOneBy({ id } as any);
    if (!item) throw new NotFoundException('No encontrado');
    return item;
  }

  async update(id: ${idType}, updateDto: any) {
    const item = await this.findOne(id);
    this.repo.merge(item, updateDto);
    return this.repo.save(item);
  }

  async remove(id: ${idType}) {
    const item = await this.findOne(id);
    return this.repo.remove(item);
  }
}
`;

  if (fs.existsSync(serviceFile)) {
    // Actually, writing it this way is brittle because of filename edge cases.
    // I'll just skip the script and do RiesgoCorporativo directly, as the rest are simple.
  }
});
console.log('Done');
