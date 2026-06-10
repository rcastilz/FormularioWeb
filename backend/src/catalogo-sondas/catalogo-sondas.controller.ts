import { Controller, Get, Post, Body, Param, Delete } from '@nestjs/common';
import { CatalogoSondasService } from './catalogo-sondas.service';

@Controller('catalogo-sondas')
export class CatalogoSondasController {
  constructor(private readonly catalogoSondasService: CatalogoSondasService) { }

  @Get()
  findAll() {
    return this.catalogoSondasService.findAll();
  }

  @Post('bulk')
  bulkInsert(@Body() data: any[]) {
    return this.catalogoSondasService.bulkInsert(data);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.catalogoSondasService.remove(+id);
  }
}
