import { INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import request from 'supertest';
import { io } from 'socket.io-client';
import type { Repository } from 'typeorm';
import { AuthController } from '../src/auth/auth.controller.js';
import { AuthService } from '../src/auth/auth.service.js';
import { JwtAuthGuard } from '../src/auth/jwt-auth.guard.js';
import { RolesGuard } from '../src/auth/roles/roles.guard.js';
import { UserRole } from '../src/auth/roles/user-role.enum.js';
import { EnrollmentsController } from '../src/enrollments/enrollments.controller.js';
import { EnrollmentsService } from '../src/enrollments/enrollments.service.js';
import { TypeOrmCourseRepository } from '../src/courses/adapters/typeorm-course.repository.js';
import { CoursesController } from '../src/courses/courses.controller.js';
import { CoursesService } from '../src/courses/courses.service.js';
import { CourseEventsGateway } from '../src/courses/course-events.gateway.js';
import { Course } from '../src/courses/entities/course.entity.js';
import { COURSE_REPOSITORY } from '../src/courses/ports/course.repository.js';
import { UpdateCourseUseCase } from '../src/courses/use-cases/update-course.use-case.js';
import { User } from '../src/users/entities/user.entity.js';
import { UsersService } from '../src/users/users.service.js';

const testJwtSecret = 'week-14-isolated-test-secret-with-32-chars';
const testPassword = 'test-password-123';

describe('CourseHub HTTP (week 14 e2e)', () => {
  let app: INestApplication;
  let moduleRef: TestingModule;

  beforeEach(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'sqljs',
          autoSave: false,
          synchronize: true,
          entities: [Course, User],
        }),
        TypeOrmModule.forFeature([Course, User]),
        JwtModule.register({ secret: testJwtSecret }),
      ],
      controllers: [AuthController, CoursesController, EnrollmentsController],
      providers: [
        AuthService,
        UsersService,
        JwtAuthGuard,
        RolesGuard,
        CoursesService,
        CourseEventsGateway,
        UpdateCourseUseCase,
        TypeOrmCourseRepository,
        {
          provide: COURSE_REPOSITORY,
          useClass: TypeOrmCourseRepository,
        },
        { provide: EnrollmentsService, useValue: {} },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.enableVersioning({ type: VersioningType.URI });
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  async function registerAndLogin(email: string): Promise<string> {
    await request(app.getHttpServer())
      .post('/v1/auth/register')
      .send({ email, password: testPassword })
      .expect(201);

    const response = await request(app.getHttpServer())
      .post('/v1/auth/login')
      .send({ email, password: testPassword })
      .expect(200);

    return response.body.accessToken as string;
  }

  async function loginAsTeacher(email: string): Promise<string> {
    const usersRepository = moduleRef.get<Repository<User>>(
      getRepositoryToken(User),
    );
    await usersRepository.update({ email }, { role: UserRole.TEACHER });

    const response = await request(app.getHttpServer())
      .post('/v1/auth/login')
      .send({ email, password: testPassword })
      .expect(200);

    return response.body.accessToken as string;
  }

  it('serves an empty course collection over HTTP with isolated persistence', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/courses')
      .expect(200);

    expect(response.body).toEqual({
      items: [],
      meta: { total: 0, page: 1, limit: 10, totalPages: 0 },
    });
  });

  it('rejects a course write without a bearer token', async () => {
    await request(app.getHttpServer())
      .post('/v1/courses')
      .send({ title: 'NestJS avanzado', level: 'avanzado' })
      .expect(401);

  });

  it('rejects an invalid bearer token', async () => {
    await request(app.getHttpServer())
      .post('/v1/courses')
      .set('Authorization', 'Bearer invalid-token')
      .send({ title: 'NestJS avanzado', level: 'avanzado' })
      .expect(401);
  });

  it('rejects invalid registration data over HTTP', async () => {
    await request(app.getHttpServer())
      .post('/v1/auth/register')
      .send({ email: 'not-an-email', password: 'short' })
      .expect(400);
  });

  it('registers and logs in, returning the persisted student role', async () => {
    const email = 'student@example.test';
    await request(app.getHttpServer())
      .post('/v1/auth/register')
      .send({ email, password: testPassword })
      .expect(201);

    const response = await request(app.getHttpServer())
      .post('/v1/auth/login')
      .send({ email, password: testPassword })
      .expect(200);

    expect(response.body.accessToken).toEqual(expect.any(String));
    expect(response.body.user.role).toBe(UserRole.STUDENT);
  });

  it('denies a student role access to course administration', async () => {
    const token = await registerAndLogin('student-role@example.test');

    await request(app.getHttpServer())
      .post('/v1/courses')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'NestJS avanzado', level: 'avanzado' })
      .expect(403);
  });

  it('allows a teacher to create, update and delete a course', async () => {
    const email = 'teacher@example.test';
    await registerAndLogin(email);
    const token = await loginAsTeacher(email);

    const created = await request(app.getHttpServer())
      .post('/v1/courses')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'NestJS avanzado', level: 'avanzado' })
      .expect(201);

    expect(created.body).toEqual({
      id: 1,
      title: 'NestJS avanzado',
      level: 'avanzado',
    });

    const updated = await request(app.getHttpServer())
      .patch('/v1/courses/1')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'NestJS profesional' })
      .expect(200);
    expect(updated.body.title).toBe('NestJS profesional');

    await request(app.getHttpServer())
      .delete('/v1/courses/1')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    const listResponse = await request(app.getHttpServer())
      .get('/v1/courses')
      .expect(200);

    expect(listResponse.body.items).toEqual([]);
  });

  it('broadcasts course.created to Socket.IO clients after an authorized create', async () => {
    await app.listen(0);
    const address = app.getHttpServer().address();
    if (!address || typeof address === 'string') {
      throw new Error('Expected the test server to listen on a TCP port.');
    }

    const socket = io(`http://127.0.0.1:${address.port}/courses`, {
      transports: ['websocket'],
      reconnection: false,
    });
    const receivedEvents: unknown[] = [];
    const onCourseCreated = (event: unknown) => receivedEvents.push(event);
    socket.on('course.created', onCourseCreated);

    try {
      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(
          () => reject(new Error('Socket.IO connection timed out.')),
          3000,
        );
        socket.once('connect', () => {
          clearTimeout(timeout);
          resolve();
        });
        socket.once('connect_error', (error) => {
          clearTimeout(timeout);
          reject(error);
        });
      });

      await request(app.getHttpServer())
        .post('/v1/courses')
        .send({ title: 'Unauthorized course', level: 'intermedio' })
        .expect(401);
      await new Promise((resolve) => setTimeout(resolve, 100));
      expect(receivedEvents).toEqual([]);

      const email = 'week16-teacher@example.test';
      await registerAndLogin(email);
      const token = await loginAsTeacher(email);
      const eventPromise = new Promise<unknown>((resolve, reject) => {
        const timeout = setTimeout(
          () => reject(new Error('course.created event timed out.')),
          3000,
        );
        socket.once('course.created', (event) => {
          clearTimeout(timeout);
          resolve(event);
        });
      });

      const response = await request(app.getHttpServer())
        .post('/v1/courses')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Week 16 event test', level: 'intermedio' })
        .expect(201);

      await expect(eventPromise).resolves.toEqual({
        id: response.body.id,
        title: 'Week 16 event test',
        level: 'intermedio',
      });
      expect(receivedEvents).toHaveLength(1);
    } finally {
      socket.close();
    }
  });

  it('documents the versioned route, bearer security and authorization responses', () => {
    const config = new DocumentBuilder()
      .setTitle('CourseHub API')
      .setVersion('1.0')
      .addBearerAuth(
        { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
        'bearer',
      )
      .build();
    const document = SwaggerModule.createDocument(app, config);
    const createCourse = document.paths['/v1/courses']?.post;
    const listEnrollments = document.paths['/v1/enrollments']?.get;

    expect(document.paths['/v1/auth/login']?.post).toBeDefined();
    expect(document.paths['/v1/courses']?.get).toBeDefined();
    expect(document.paths['/courses']).toBeUndefined();
    expect(document.components?.schemas).toHaveProperty('CreateCourseDto');
    expect(document.components?.schemas).toHaveProperty('CoursesPageDto');
    expect(document.components?.schemas).toHaveProperty('Course');
    expect(createCourse?.security).toEqual([{ bearer: [] }]);
    expect(createCourse?.responses).toHaveProperty('401');
    expect(createCourse?.responses).toHaveProperty('403');
    expect(createCourse?.responses).toHaveProperty('400');
    expect(listEnrollments?.security).toEqual([{ bearer: [] }]);
    expect(listEnrollments?.parameters?.map(({ name }) => name)).toEqual(
      expect.arrayContaining(['search', 'studentId', 'courseId', 'activeOnly', 'page', 'limit']),
    );
    expect(listEnrollments?.responses?.['200']?.content?.['application/json']?.schema).toEqual({
      $ref: '#/components/schemas/EnrollmentsPageDto',
    });
  });
});