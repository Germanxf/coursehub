import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'student@example.test', description: 'Correo del usuario.' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail()
  email: string;

  @ApiProperty({
    example: 'local-demo-password',
    minLength: 8,
    maxLength: 72,
    description: 'Contraseña de 8 a 72 caracteres.',
  })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password: string;
}
