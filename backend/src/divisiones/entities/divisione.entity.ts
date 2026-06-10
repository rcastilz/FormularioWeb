import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
@Entity()
export class Division {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nombre: string;

  @Column({ unique: true })
  codigo: string;
}