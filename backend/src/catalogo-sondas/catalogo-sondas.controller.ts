import { Controller, Get, Post, Body, Param, Delete, Patch } from '@nestjs/common';
import { CatalogoSondasService } from './catalogo-sondas.service';

@Controller('catalogo-sondas')
export class CatalogoSondasController {
  constructor(private readonly catalogoSondasService: CatalogoSondasService) { }

  @Get()
  findAll() {
    return this.catalogoSondasService.findAll();
  }

  @Post()
  create(@Body() data: any) {
    return this.catalogoSondasService.create(data);
  }

  @Post('bulk')
  bulkInsert(@Body() data: any[]) {
    return this.catalogoSondasService.bulkInsert(data);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.catalogoSondasService.update(+id, data);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.catalogoSondasService.remove(+id);
  }
}
