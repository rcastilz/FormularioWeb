import { PartialType } from '@nestjs/mapped-types';
import { CreateFlujoCaudalDto } from './create-flujo-caudal.dto';

export class UpdateFlujoCaudalDto extends PartialType(CreateFlujoCaudalDto) {}
