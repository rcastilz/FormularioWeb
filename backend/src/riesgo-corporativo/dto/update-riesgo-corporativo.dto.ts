import { PartialType } from '@nestjs/mapped-types';
import { CreateRiesgoCorporativoDto } from './create-riesgo-corporativo.dto';

export class UpdateRiesgoCorporativoDto extends PartialType(CreateRiesgoCorporativoDto) {}
