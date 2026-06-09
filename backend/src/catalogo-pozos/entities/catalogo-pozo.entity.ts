import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class CatalogoPozo {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  numero_pozo: string;

  @Column({ default: '' })
  norte: string;

  @Column({ default: '' })
  este: string;

  @Column({ default: '' })
  collar: string;

  @Column({ default: '' })
  ubicacion: string;

  @Column({ default: '' })
  profundidad_1: string;

  @Column({ default: '' })
  profundidad_2: string;

  @Column({ default: '' })
  material: string;
}
