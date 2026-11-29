import { IsBoolean, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateStudentStatusDto {
  @ApiProperty({ example: false })
  @IsBoolean({ message: 'isActive debe ser un valor booleano (true o false)' })
  @IsNotEmpty({ message: 'El campo isActive es obligatorio' })
  isActive: boolean;
}
