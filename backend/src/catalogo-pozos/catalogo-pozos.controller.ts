import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { CatalogoPozosService } from './catalogo-pozos.service';

@Controller('catalogo-pozos')
export class CatalogoPozosController {
  constructor(private readonly service: CatalogoPozosService) {}

  @Get()
  findAll(@Query('division') division?: string) {
    return this.service.findAll(division);
  }

  @Post()
  create(@Body() createDto: any) {
    return this.service.create(createDto);
  }

  @Post('bulk')
  createBulk(@Body() data: any[]) {
    return this.service.createBulk(data);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateDto: any) {
    return this.service.update(+id, updateDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(+id);
  }
}
