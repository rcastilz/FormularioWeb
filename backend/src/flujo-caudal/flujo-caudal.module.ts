import { Module } from '@nestjs/common';
import { FlujoCaudalService } from './flujo-caudal.service';
import { FlujoCaudalController } from './flujo-caudal.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FlujoCaudal } from './entities/flujo-caudal.entity';

@Module({
  imports: [TypeOrmModule.forFeature([FlujoCaudal])],
  controllers: [FlujoCaudalController],
  providers: [FlujoCaudalService],
})
export class FlujoCaudalModule {}
