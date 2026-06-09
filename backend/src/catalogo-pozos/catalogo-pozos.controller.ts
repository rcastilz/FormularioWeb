import { Controller, Get, Post, Body } from '@nestjs/common';
import { CatalogoPozosService } from './catalogo-pozos.service';

@Controller('catalogo-pozos')
export class CatalogoPozosController {
  constructor(private readonly service: CatalogoPozosService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Post()
  create(@Body() createDto: any) {
    return this.service.create(createDto);
  }
}
