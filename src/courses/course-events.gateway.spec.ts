import { vi } from 'vitest';
import { CourseEventsGateway } from './course-events.gateway.js';
import { Course } from './entities/course.entity.js';

describe('CourseEventsGateway', () => {
  it('broadcasts only the public fields of a newly created course', () => {
    const emit = vi.fn();
    const gateway = new CourseEventsGateway();
    Object.assign(gateway, { server: { emit } });

    gateway.emitCourseCreated({
      id: 12,
      title: 'NestJS',
      level: 'intermedio',
    } as Course);

    expect(emit).toHaveBeenCalledWith('course.created', {
      id: 12,
      title: 'NestJS',
      level: 'intermedio',
    });
  });
});