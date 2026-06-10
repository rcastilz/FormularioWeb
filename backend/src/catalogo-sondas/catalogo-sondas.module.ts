import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogoSondasService } from './catalogo-sondas.service';
import { CatalogoSondasController } from './catalogo-sondas.controller';
import { CatalogoSonda } from './entities/catalogo-sonda.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CatalogoSonda])],
  controllers: [CatalogoSondasController],
  providers: [CatalogoSondasService]
})
export class CatalogoSondasModule {}
