import {
  IsBoolean,
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateStudentDto {
  @ApiProperty({ example: 'Ana García' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'ana@example.test' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 21, minimum: 1 })
  @IsInt()
  @Min(1)
  age: number;

  @ApiProperty({ example: 'Ingeniería de Software' })
  @IsString()
  @IsNotEmpty()
  career: string;

  @ApiProperty({ example: 4, minimum: 1, maximum: 10 })
  @IsInt()
  @Min(1, { message: 'El semestre mínimo permitido es 1' })
  @Max(10, { message: 'El semestre máximo permitido es 10' })
  semester: number;

  @ApiPropertyOptional({ example: true, default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
