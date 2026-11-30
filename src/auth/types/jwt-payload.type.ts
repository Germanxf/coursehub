import { UserRole } from '../roles/user-role.enum.js';

export type JwtPayload = {
  sub: number;
  email: string;
  role: UserRole;
};
