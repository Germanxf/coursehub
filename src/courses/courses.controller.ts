import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles/roles.decorator.js';
import { RolesGuard } from '../auth/roles/roles.guard.js';
import { UserRole } from '../auth/roles/user-role.enum.js';
import { CoursesService } from './courses.service.js';
import { CreateCourseDto } from './dto/create-course.dto.js';
import { CoursesQueryDto } from './dto/courses-query.dto.js';
import { CoursesPageDto } from './dto/courses-page.dto.js';
import { UpdateCourseDto } from './dto/update-couerse.dto.js';
import { Course } from './entities/course.entity.js';
import { UpdateCourseUseCase } from './use-cases/update-course.use-case.js';

@ApiTags('Courses')
@Controller({ path: 'courses', version: '1' })
export class CoursesController {
  constructor(
    private readonly coursesService: CoursesService,
    private readonly updateCourse: UpdateCourseUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Listar cursos con filtros y paginación.' })
  @ApiQuery({ name: 'level', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sortBy', required: false, enum: ['id', 'title', 'level'] })
  @ApiQuery({ name: 'order', required: false, enum: ['ASC', 'DESC'] })
  @ApiOkResponse({ description: 'Página de cursos y metadatos.', type: CoursesPageDto })
  @ApiBadRequestResponse({ description: 'Parámetros de consulta inválidos.' })
  findAll(@Query() query: CoursesQueryDto) {
    return this.coursesService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar un curso por ID.' })
  @ApiOkResponse({ description: 'Curso encontrado.', type: Course })
  @ApiBadRequestResponse({ description: 'El ID no es un entero.' })
  @ApiNotFoundResponse({ description: 'El curso no existe.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.coursesService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Crear un curso (requiere Bearer JWT).' })
  @ApiCreatedResponse({ description: 'Curso creado.', type: Course })
  @ApiBadRequestResponse({ description: 'El cuerpo no cumple CreateCourseDto.' })
  @ApiUnauthorizedResponse({ description: 'Falta un Bearer JWT válido.' })
  @ApiForbiddenResponse({
    description:
      'Un token válido puede ser rechazado por una política de autorización.',
  })
  create(@Body() createCourseDto: CreateCourseDto) {
    return this.coursesService.create(createCourseDto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Actualizar parcialmente un curso (Bearer JWT).' })
  @ApiOkResponse({ description: 'Curso actualizado.', type: Course })
  @ApiBadRequestResponse({ description: 'ID o cuerpo inválido.' })
  @ApiUnauthorizedResponse({ description: 'Falta un Bearer JWT válido.' })
  @ApiForbiddenResponse({
    description:
      'Un token válido puede ser rechazado por una política de autorización.',
  })
  @ApiNotFoundResponse({ description: 'El curso no existe.' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateCourseDto,
  ) {
    return this.updateCourse.execute(id, body);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Eliminar un curso (requiere Bearer JWT).' })
  @ApiOkResponse({ description: 'Curso eliminado.', type: Course })
  @ApiBadRequestResponse({ description: 'El ID no es un entero.' })
  @ApiUnauthorizedResponse({ description: 'Falta un Bearer JWT válido.' })
  @ApiForbiddenResponse({
    description:
      'Un token válido puede ser rechazado por una política de autorización.',
  })
  @ApiNotFoundResponse({ description: 'El curso no existe.' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.coursesService.remove(id);
  }
}
