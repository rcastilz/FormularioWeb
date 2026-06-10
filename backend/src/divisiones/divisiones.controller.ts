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