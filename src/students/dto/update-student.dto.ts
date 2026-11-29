import {
  IsBoolean,
  IsEmail,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateStudentDto {
  @ApiPropertyOptional({ example: 'Ana García' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ example: 'ana@example.test' })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({ example: 21, minimum: 1 })
  @IsInt()
  @Min(1)
  @IsOptional()
  age?: number;

  @ApiPropertyOptional({ example: 'Ingeniería de Software' })
  @IsString()
  @IsOptional()
  career?: string;

  @ApiPropertyOptional({ example: 5, minimum: 1, maximum: 10 })
  @IsInt()
  @Min(1, { message: 'El semestre mínimo permitido es 1' })
  @Max(10, { message: 'El semestre máximo permitido es 10' })
  @IsOptional()
  semester?: number;

  @ApiPropertyOptional({ example: false })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
