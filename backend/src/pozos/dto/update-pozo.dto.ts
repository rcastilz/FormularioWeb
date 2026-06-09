import { PartialType } from '@nestjs/mapped-types';
import { CreatePozoDto } from './create-pozo.dto';

export class UpdatePozoDto extends PartialType(CreatePozoDto) {}
