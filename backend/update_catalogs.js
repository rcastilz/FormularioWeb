const fs = require('fs');
const path = require('path');

const write = (filepath, content) => {
  fs.writeFileSync(path.join(__dirname, filepath), content.trim());
};

// DIVISIONES
write('src/divisiones/entities/divisione.entity.ts', `
import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
@Entity()
export class Division {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nombre: string;

  @Column({ unique: true })
  codigo: string;
}
`);
write('src/divisiones/divisiones.module.ts', `
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DivisionesService } from './divisiones.service';
import { DivisionesController } from './divisiones.controller';
import { Division } from './entities/divisione.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Division])],
  controllers: [DivisionesController],
  providers: [DivisionesService],
})
export class DivisionesModule {}
`);
write('src/divisiones/divisiones.service.ts', `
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
`);
write('src/divisiones/divisiones.controller.ts', `
import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { DivisionesService } from './divisiones.service';

@Controller('divisiones')
export class DivisionesController {
  constructor(private readonly s: DivisionesService) {}
  @Post() create(@Body() dto: any) { return this.s.create(dto); }
  @Get() findAll() { return this.s.findAll(); }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: any) { return this.s.update(+id, dto); }
  @Delete(':id') remove(@Param('id') id: string) { return this.s.remove(+id); }
}
`);

// INSTRUMENTOS
write('src/instrumentos/entities/instrumento.entity.ts', `
import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
@Entity()
export class Instrumento {
  @PrimaryGeneratedColumn()
  id: number;
  @Column()
  codigo_division: string;
  @Column()
  nombre: string;
}
`);
write('src/instrumentos/instrumentos.module.ts', `
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InstrumentosService } from './instrumentos.service';
import { InstrumentosController } from './instrumentos.controller';
import { Instrumento } from './entities/instrumento.entity';
@Module({
  imports: [TypeOrmModule.forFeature([Instrumento])],
  controllers: [InstrumentosController],
  providers: [InstrumentosService],
})
export class InstrumentosModule {}
`);
write('src/instrumentos/instrumentos.service.ts', `
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Instrumento } from './entities/instrumento.entity';
@Injectable()
export class InstrumentosService {
  constructor(@InjectRepository(Instrumento) private repo: Repository<Instrumento>) {}
  create(dto: any) { return this.repo.save(this.repo.create(dto)); }
  findAll(codigo_division?: string) { 
    if (codigo_division) return this.repo.find({ where: { codigo_division } });
    return this.repo.find(); 
  }
  update(id: number, dto: any) { return this.repo.update(id, dto); }
  remove(id: number) { return this.repo.delete(id); }
}
`);
write('src/instrumentos/instrumentos.controller.ts', `
import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { InstrumentosService } from './instrumentos.service';
@Controller('instrumentos')
export class InstrumentosController {
  constructor(private readonly s: InstrumentosService) {}
  @Post() create(@Body() dto: any) { return this.s.create(dto); }
  @Get() findAll(@Query('codigo_division') codigo_division?: string) { return this.s.findAll(codigo_division); }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: any) { return this.s.update(+id, dto); }
  @Delete(':id') remove(@Param('id') id: string) { return this.s.remove(+id); }
}
`);

// POZO-CONFIG
write('src/pozo-config/entities/pozo-config.entity.ts', `
import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
@Entity()
export class PozoConfig {
  @PrimaryGeneratedColumn()
  id: number;
  @Column()
  codigo_division: string;
  @Column()
  pozo_id: string;
}
`);
write('src/pozo-config/pozo-config.module.ts', `
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PozoConfigService } from './pozo-config.service';
import { PozoConfigController } from './pozo-config.controller';
import { PozoConfig } from './entities/pozo-config.entity';
@Module({
  imports: [TypeOrmModule.forFeature([PozoConfig])],
  controllers: [PozoConfigController],
  providers: [PozoConfigService],
})
export class PozoConfigModule {}
`);
write('src/pozo-config/pozo-config.service.ts', `
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PozoConfig } from './entities/pozo-config.entity';
@Injectable()
export class PozoConfigService {
  constructor(@InjectRepository(PozoConfig) private repo: Repository<PozoConfig>) {}
  create(dto: any) { return this.repo.save(this.repo.create(dto)); }
  findAll(codigo_division?: string) {
    if (codigo_division) return this.repo.find({ where: { codigo_division } });
    return this.repo.find();
  }
  update(id: number, dto: any) { return this.repo.update(id, dto); }
  remove(id: number) { return this.repo.delete(id); }
}
`);
write('src/pozo-config/pozo-config.controller.ts', `
import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { PozoConfigService } from './pozo-config.service';
@Controller('pozo-config')
export class PozoConfigController {
  constructor(private readonly s: PozoConfigService) {}
  @Post() create(@Body() dto: any) { return this.s.create(dto); }
  @Get() findAll(@Query('codigo_division') codigo_division?: string) { return this.s.findAll(codigo_division); }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: any) { return this.s.update(+id, dto); }
  @Delete(':id') remove(@Param('id') id: string) { return this.s.remove(+id); }
}
`);

console.log('All backend files generated successfully.');
