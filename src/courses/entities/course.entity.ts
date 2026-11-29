import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm'; // 1

@Entity('courses') // 2
export class Course { // 3
  @PrimaryGeneratedColumn() // 4
  @ApiProperty({ example: 1 })
  id: number;

  @Column() // 5
  @ApiProperty({ example: 'NestJS avanzado' })
  title: string;

  @Column() // 6
  @ApiProperty({ enum: ['principiante', 'intermedio', 'avanzado'] })
  level: string;
}