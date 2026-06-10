import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class CatalogoSonda {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ default: '' })
  codigo_division: string;

  @Column()
  sonda: string;

  @Column()
  sondaje: string;

  @Column({ default: '' })
  profundidad_recomendada: string;

  @Column({ default: '' })
  profundidad_perforada: string;

  @Column({ default: '' })
  metros_habilitados: string;

  @Column({ default: '' })
  profundidad_cassing: string;
}
