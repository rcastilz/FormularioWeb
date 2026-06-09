import { Module } from '@nestjs/common';
import { SectoresService } from './sectores.service';
import { SectoresController } from './sectores.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Sectore } from './entities/sectore.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Sectore])],
  controllers: [SectoresController],
  providers: [SectoresService],
})
export class SectoresModule {}
