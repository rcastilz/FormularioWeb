import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { PozosService } from './pozos.service';
import { CreatePozoDto } from './dto/create-pozo.dto';

@Controller('pozos')
export class PozosController {
  constructor(private readonly service: PozosService) {}

  @Post()
  create(@Body() createDto: CreatePozoDto) {
    return this.service.create(createDto);
  }

  @Get()
  findAll(@Query('division') division?: string) {
    return this.service.findAll(division);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(+id);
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
