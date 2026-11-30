import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { vi } from 'vitest';
import { RolesGuard } from './roles.guard.js';
import { UserRole } from './user-role.enum.js';

describe('RolesGuard', () => {
  const reflector = { getAllAndOverride: vi.fn() };
  const guard = new RolesGuard(reflector as unknown as Reflector);
  const handler = () => undefined;
  const controller = class {};

  function context(role?: UserRole): ExecutionContext {
    return {
      getHandler: () => handler,
      getClass: () => controller,
      switchToHttp: () => ({ getRequest: () => ({ user: role ? { role } : undefined }) }),
    } as unknown as ExecutionContext;
  }

  beforeEach(() => vi.clearAllMocks());

  it('allows routes without role metadata', () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);

    expect(guard.canActivate(context())).toBe(true);
  });

  it('allows a user whose role is listed', () => {
    reflector.getAllAndOverride.mockReturnValue([UserRole.TEACHER]);

    expect(guard.canActivate(context(UserRole.TEACHER))).toBe(true);
  });

  it('rejects a user whose role is not listed', () => {
    reflector.getAllAndOverride.mockReturnValue([UserRole.TEACHER]);

    expect(() => guard.canActivate(context(UserRole.STUDENT))).toThrow(
      ForbiddenException,
    );
  });

  it('rejects a request without an authenticated role', () => {
    reflector.getAllAndOverride.mockReturnValue([UserRole.TEACHER]);

    expect(() => guard.canActivate(context())).toThrow(ForbiddenException);
  });
});