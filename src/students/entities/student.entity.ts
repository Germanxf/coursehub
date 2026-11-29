import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('students')
export class Student {
  @PrimaryGeneratedColumn() 
  @ApiProperty({ example: 1 })
  id: number;
  
  @Column() 
  @ApiProperty({ example: 'Ana García' })
  name: string;
  
  @Column({ unique: true }) 
  @ApiProperty({ example: 'ana@example.test' })
  email: string;

  @Column({ type: 'int', nullable: true })
  @ApiProperty({ example: 21, minimum: 1, nullable: true })
  age: number;

  @Column({ nullable: true })
  @ApiProperty({ example: 'Ingeniería de Software', nullable: true })
  career: string;
  
  @Column({ type: 'int' }) 
  @ApiProperty({ example: 4, minimum: 1, maximum: 10 })
  semester: number;
  
  @Column({ default: true }) 
  @ApiProperty({ example: true })
  isActive: boolean;
}