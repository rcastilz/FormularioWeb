import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogoPozosService } from './catalogo-pozos.service';
import { CatalogoPozosController } from './catalogo-pozos.controller';
import { CatalogoPozo } from './entities/catalogo-pozo.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CatalogoPozo])],
  controllers: [CatalogoPozosController],
  providers: [CatalogoPozosService],
})
export class CatalogoPozosModule {}
