import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { SectoresService } from './sectores.service';
import { CreateSectoreDto } from './dto/create-sectore.dto';
import { UpdateSectoreDto } from './dto/update-sectore.dto';

@Controller('sectores')
export class SectoresController {
  constructor(private readonly sectoresService: SectoresService) {}

  @Post()
  create(@Body() createSectoreDto: CreateSectoreDto) {
    return this.sectoresService.create(createSectoreDto);
  }

  @Get()
  findAll(@Query('division') division?: string, @Query('fase') fase?: string) {
    return this.sectoresService.findAll(division, fase);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.sectoresService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateSectoreDto: UpdateSectoreDto) {
    return this.sectoresService.update(+id, updateSectoreDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.sectoresService.remove(+id);
  }
}
