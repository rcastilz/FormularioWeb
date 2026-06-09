import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Fase {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nombre: string;

  @Column({ nullable: true })
  division: string;
}
