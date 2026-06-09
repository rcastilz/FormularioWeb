import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Pozo {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ default: '' })
  division: string;

  @Column({ default: '' })
  periodo: string;

  @Column({ default: '' })
  numero_pozo: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  fecha: Date;

  @Column({ default: '' })
  nivel: string;

  @Column({ default: '' })
  nivel_freat: string;
}
