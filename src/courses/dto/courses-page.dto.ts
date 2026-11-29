import { ApiProperty } from '@nestjs/swagger';
import { Course } from '../entities/course.entity.js';

export class CoursesPageMetaDto {
  @ApiProperty({ example: 25 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ example: 3 })
  totalPages: number;
}

export class CoursesPageDto {
  @ApiProperty({ type: () => [Course] })
  items: Course[];

  @ApiProperty({ type: CoursesPageMetaDto })
  meta: CoursesPageMetaDto;
}
