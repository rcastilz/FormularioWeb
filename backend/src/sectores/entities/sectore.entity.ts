import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Sectore {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nombre: string;

  @Column({ nullable: true })
  division: string;

  @Column({ nullable: true })
  fase: string;
}
