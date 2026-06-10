import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class CatalogoPozo {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ default: '' })
  codigo_division: string;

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
  profundidad: string;

  @Column({ default: '' })
  profundidad_pvc: string;
}
