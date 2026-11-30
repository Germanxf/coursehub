import { ApiProperty } from '@nestjs/swagger';
import { Enrollment } from '../entities/enrollment.entity.js';

export class EnrollmentsPageMetaDto {
  @ApiProperty({ example: 25 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ example: 3 })
  totalPages: number;
}

export class EnrollmentsPageDto {
  @ApiProperty({ type: () => [Enrollment] })
  items: Enrollment[];

  @ApiProperty({ type: EnrollmentsPageMetaDto })
  meta: EnrollmentsPageMetaDto;
}