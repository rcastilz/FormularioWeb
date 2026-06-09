import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class RiesgoCorporativo {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  id_registro: string;

  @Column()
  division: string;

  @Column()
  periodo: string;

  @Column()
  fase: string;

  @Column()
  sector: string;

  @Column({ type: 'date' })
  fecha: Date;

  @Column({ type: 'text', nullable: true })
  causa: string;

  @Column({ default: false })
  alertado: boolean;

  @Column({ default: 'No Alertado' })
  nivel_alerta: string;

  @Column('float', { nullable: true })
  vel_desplazamiento: number;

  @Column('float', { nullable: true })
  tiempo_activacion: number;

  @Column('float', { nullable: true })
  despl_acumulado: number;

  @Column('float', { nullable: true })
  vel_real: number;

  @Column('float', { nullable: true })
  coord_este: number;

  @Column('float', { nullable: true })
  coord_norte: number;

  @Column('float', { nullable: true })
  coord_cota: number;

  @Column('float', { nullable: true })
  ubicacion_geo: number;

  @Column('float', { nullable: true })
  impacto_vol: number;

  @Column('float', { nullable: true })
  impacto_alt: number;

  @Column('float', { nullable: true })
  impacto_long: number;

  @Column({ type: 'text', nullable: true })
  medidas_control: string;

  @Column({ type: 'text', nullable: true })
  medidas_mitigacion: string;

  @Column('int', { nullable: true })
  porc_mitigacion: number;

  @Column({ default: false })
  produjo_desprendimiento: boolean;

  @Column('float', { nullable: true })
  toneladas: number;

  @Column({ type: 'text', nullable: true })
  comentarios_databricks: string;

  @Column({ type: 'text', nullable: true })
  foto_pre: string;

  @Column({ type: 'text', nullable: true })
  foto_post: string;

  @Column({ type: 'text', nullable: true })
  grafico_despl: string;
}
