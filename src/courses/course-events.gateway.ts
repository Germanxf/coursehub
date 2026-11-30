import {
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server } from 'socket.io';
import { Course } from './entities/course.entity.js';

@WebSocketGateway({ namespace: '/courses' })
export class CourseEventsGateway {
  @WebSocketServer()
  private server!: Server;

  emitCourseCreated(course: Course): void {
    this.server?.emit('course.created', {
      id: course.id,
      title: course.title,
      level: course.level,
    });
  }
}