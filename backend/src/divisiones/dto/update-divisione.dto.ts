import { PartialType } from '@nestjs/swagger';
import { CreateDivisioneDto } from './create-divisione.dto';

export class UpdateDivisioneDto extends PartialType(CreateDivisioneDto) {}
