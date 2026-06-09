import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, UploadedFile, Query } from '@nestjs/common';
import { RiesgoCorporativoService } from './riesgo-corporativo.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Controller('riesgo-corporativo')
export class RiesgoCorporativoController {
  constructor(private readonly riesgoCorporativoService: RiesgoCorporativoService) {}

  @Post()
  create(@Body() createDto: any) {
    return this.riesgoCorporativoService.create(createDto);
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: './uploads',
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = extname(file.originalname);
        cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
      }
    })
  }))
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    return {
      url: `/uploads/${file.filename}`
    };
  }

  @Get()
  findAll(@Query('division') division?: string) {
    return this.riesgoCorporativoService.findAll(division);
  }

  @Get('databricks/:sector')
  getDatabricksData(@Param('sector') sector: string) {
    // Mocked data that would theoretically come from Databricks
    return {
      vel_desplazamiento: Math.round(Math.random() * 100) / 10,
      comentarios_databricks: `Análisis automático del sector ${sector} completado. No se detectan anomalías mayores en las últimas 24 hrs.`,
    };
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.riesgoCorporativoService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateDto: any) {
    return this.riesgoCorporativoService.update(id, updateDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.riesgoCorporativoService.remove(id);
  }
}
