import { Module } from '@nestjs/common';
import { PozosService } from './pozos.service';
import { PozosController } from './pozos.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Pozo } from './entities/pozo.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Pozo])],
  controllers: [PozosController],
  providers: [PozosService],
})
export class PozosModule {}
