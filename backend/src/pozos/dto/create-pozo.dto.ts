import { IsString, IsOptional, IsDateString } from 'class-validator';

export class CreatePozoDto {
  @IsString()
  @IsOptional()
  division?: string;

  @IsString()
  @IsOptional()
  periodo?: string;

  @IsString()
  @IsOptional()
  numero_pozo?: string;

  @IsDateString()
  @IsOptional()
  fecha?: string;

  @IsString()
  @IsOptional()
  nivel?: string;

  @IsString()
  @IsOptional()
  nivel_freat?: string;
}
