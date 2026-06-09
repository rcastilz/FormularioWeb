import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class FlujoCaudal {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ default: '' })
  division: string;

  @Column({ type: 'date', default: () => 'CURRENT_DATE' })
  fecha: Date;

  @Column({ default: '' })
  periodo: string;

  @Column({ default: '' })
  sonda: string;

  @Column('float', { default: 0 })
  litros: number;

  @Column('float', { default: 0 })
  tiempo_minutos: number;

  @Column('float', { default: 0 })
  medicion_l_min: number;

  @Column('float', { default: 0 })
  dias: number;

  @Column('float', { default: 0 })
  volumen_total_m3: number;

  @Column('float', { default: 0 })
  acumulado_total_m3: number;
}
