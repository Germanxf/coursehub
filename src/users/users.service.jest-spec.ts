import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { ConflictException } from '@nestjs/common';
import type { Repository } from 'typeorm';
import { User } from './entities/user.entity.js';
import { UsersService } from './users.service.js';

describe('UsersService (Jest)', () => {
  const repository = {
    findOneBy: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };
  let service: UsersService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new UsersService(repository as unknown as Repository<User>);
  });

  it('creates a user when the email is available', async () => {
    const user = { id: 1, email: 'student@example.test' } as User;
    repository.findOneBy.mockResolvedValue(null);
    repository.create.mockReturnValue(user);
    repository.save.mockResolvedValue(user);

    await expect(
      service.create(user.email, 'hashed-password'),
    ).resolves.toBe(user);
    expect(repository.create).toHaveBeenCalledWith({
      email: user.email,
      passwordHash: 'hashed-password',
    });
  });

  it('rejects an email that is already registered', async () => {
    repository.findOneBy.mockResolvedValue({ id: 1 });

    await expect(
      service.create('taken@example.test', 'hashed-password'),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('maps a database unique-key race to a conflict response', async () => {
    repository.findOneBy.mockResolvedValue(null);
    repository.create.mockReturnValue({ email: 'racing@example.test' });
    repository.save.mockRejectedValue({ code: '23505' });

    await expect(
      service.create('racing@example.test', 'hashed-password'),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});