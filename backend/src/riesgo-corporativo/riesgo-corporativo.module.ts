import { Module } from '@nestjs/common';
import { RiesgoCorporativoService } from './riesgo-corporativo.service';
import { RiesgoCorporativoController } from './riesgo-corporativo.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RiesgoCorporativo } from './entities/riesgo-corporativo.entity';

@Module({
  imports: [TypeOrmModule.forFeature([RiesgoCorporativo])],
  controllers: [RiesgoCorporativoController],
  providers: [RiesgoCorporativoService],
})
export class RiesgoCorporativoModule {}
