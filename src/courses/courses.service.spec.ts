import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { vi } from 'vitest';
import { CoursesService } from './courses.service.js';
import { Course } from './entities/course.entity.js';
import { CourseEventsGateway } from './course-events.gateway.js';

describe('CoursesService', () => {
  let service: CoursesService;

  const mockCourseRepository = {
    find: vi.fn(),
    findAndCount: vi.fn(),
    findOneBy: vi.fn(),
    create: vi.fn(),
    save: vi.fn(),
    remove: vi.fn(),
  };
  const mockCourseEventsGateway = {
    emitCourseCreated: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CoursesService,
        {
          provide: getRepositoryToken(Course),
          useValue: mockCourseRepository,
        },
        { provide: CourseEventsGateway, useValue: mockCourseEventsGateway },
      ],
    }).compile();

    service = module.get<CoursesService>(CoursesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('emits a course-created event only after the course is saved', async () => {
    const course = { id: 3, title: 'NestJS', level: 'intermedio' } as Course;
    mockCourseRepository.create.mockReturnValue(course);
    mockCourseRepository.save.mockResolvedValue(course);

    await expect(
      service.create({ title: 'NestJS', level: 'intermedio' }),
    ).resolves.toBe(course);

    expect(mockCourseEventsGateway.emitCourseCreated).toHaveBeenCalledWith(course);
  });

  it('does not emit a course-created event when persistence fails', async () => {
    mockCourseRepository.create.mockReturnValue({ title: 'NestJS' });
    mockCourseRepository.save.mockRejectedValue(new Error('database unavailable'));

    await expect(
      service.create({ title: 'NestJS', level: 'intermedio' }),
    ).rejects.toThrow('database unavailable');

    expect(mockCourseEventsGateway.emitCourseCreated).not.toHaveBeenCalled();
  });
});
