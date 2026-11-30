import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiConflictResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { EnrollmentsService } from './enrollments.service.js';
import { CreateEnrollmentDto } from './dto/create-enrollment.dto.js';
import { EnrollmentsQueryDto } from './dto/enrollments-query.dto.js';
import { EnrollmentsPageDto } from './dto/enrollments-page.dto.js';
import { Enrollment } from './entities/enrollment.entity.js';
import { ParseIdPipe } from '../students/pipes/parse-id.pipe.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles/roles.decorator.js';
import { RolesGuard } from '../auth/roles/roles.guard.js';
import { UserRole } from '../auth/roles/user-role.enum.js';

@ApiTags('Enrollments')
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Falta un Bearer JWT válido.' })
@ApiForbiddenResponse({ description: 'La operación requiere el rol teacher.' })
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.TEACHER)
@Controller({ version: '1' })
export class EnrollmentsController {
  constructor(private readonly enrollmentsService: EnrollmentsService) {}

  @Post('enrollments')
  @HttpCode(HttpStatus.CREATED)
  @ApiCreatedResponse({ description: 'Matrícula registrada.', type: Enrollment })
  @ApiBadRequestResponse({ description: 'El cuerpo no cumple CreateEnrollmentDto.' })
  @ApiNotFoundResponse({ description: 'El estudiante o curso no existe.' })
  @ApiConflictResponse({ description: 'El estudiante ya está matriculado.' })
  create(@Body() createEnrollmentDto: CreateEnrollmentDto) {
    return this.enrollmentsService.create(createEnrollmentDto);
  }

  @Get('enrollments')
  @ApiOkResponse({ description: 'Matrículas filtradas y paginadas.', type: EnrollmentsPageDto })
  @ApiBadRequestResponse({ description: 'Filtros inválidos.' })
  findAll(@Query() query: EnrollmentsQueryDto) {
    return this.enrollmentsService.findAll(query);
  }

  @Get('enrollments/:id')
  @ApiOkResponse({ description: 'Matrícula encontrada.', type: Enrollment })
  @ApiBadRequestResponse({ description: 'El ID debe ser un entero positivo.' })
  @ApiNotFoundResponse({ description: 'La matrícula no existe.' })
  findOne(@Param('id', ParseIdPipe) id: number) {
    return this.enrollmentsService.findOne(id);
  }

  @Delete('enrollments/:id')
  @ApiOkResponse({ description: 'Matrícula eliminada.', type: Enrollment })
  @ApiBadRequestResponse({ description: 'El ID debe ser un entero positivo.' })
  @ApiNotFoundResponse({ description: 'La matrícula no existe.' })
  remove(@Param('id', ParseIdPipe) id: number) {
    return this.enrollmentsService.remove(id);
  }

  @Get('students/:studentId/enrollments')
  @ApiOkResponse({ description: 'Matrículas del estudiante.', type: Enrollment, isArray: true })
  @ApiBadRequestResponse({ description: 'El ID debe ser un entero positivo.' })
  @ApiNotFoundResponse({ description: 'El estudiante no existe.' })
  findByStudent(@Param('studentId', ParseIdPipe) studentId: number) {
    return this.enrollmentsService.findByStudentId(studentId);
  }

  @Get('courses/:courseId/enrollments')
  @ApiOkResponse({ description: 'Matrículas del curso.', type: Enrollment, isArray: true })
  @ApiBadRequestResponse({ description: 'El ID debe ser un entero positivo.' })
  @ApiNotFoundResponse({ description: 'El curso no existe.' })
  findByCourse(@Param('courseId', ParseIdPipe) courseId: number) {
    return this.enrollmentsService.findByCourseId(courseId);
  }
}
