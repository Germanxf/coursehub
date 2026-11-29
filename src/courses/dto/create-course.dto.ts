import { IsIn, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCourseDto {
  @ApiProperty({ example: 'NestJS avanzado', minLength: 1 })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ enum: ['principiante', 'intermedio', 'avanzado'] })
  @IsIn(['principiante', 'intermedio', 'avanzado']) // 5
  level: string;
}
