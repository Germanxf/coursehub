import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../roles/user-role.enum.js';

export class AuthUserResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'student@example.test' })
  email: string;

  @ApiProperty({ enum: UserRole, example: UserRole.STUDENT })
  role: UserRole;

  @ApiProperty({ example: '2026-11-28T12:00:00.000Z' })
  createdAt: Date;
}

export class RegisterResponseDto extends AuthUserResponseDto {}

export class LoginResponseDto {
  @ApiProperty({ description: 'JWT Bearer token.' })
  accessToken: string;

  @ApiProperty({ type: AuthUserResponseDto })
  user: AuthUserResponseDto;
}
