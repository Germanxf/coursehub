import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { StudentsService } from './students.service.js';
import { CreateStudentDto } from './dto/create-student.dto.js';
import { UpdateStudentDto } from './dto/update-student.dto.js';
import { UpdateStudentStatusDto } from './dto/update-student-status.dto.js';
import { GetStudentsFilterDto } from './dto/get-students-filter.dto.js';
import { Student } from './entities/student.entity.js';
import { ParseIdPipe } from './pipes/parse-id.pipe.js';

@ApiTags('Students')
@Controller({ path: 'students', version: '1' })
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiCreatedResponse({ description: 'Estudiante registrado.', type: Student })
  @ApiBadRequestResponse({ description: 'El cuerpo no cumple CreateStudentDto.' })
  @ApiConflictResponse({ description: 'El correo ya está registrado.' })
  create(@Body() createStudentDto: CreateStudentDto) {
    return this.studentsService.create(createStudentDto);
  }

  @Get()
  @ApiOkResponse({ description: 'Listado de estudiantes.', type: Student, isArray: true })
  @ApiBadRequestResponse({ description: 'Filtros inválidos.' })
  findAll(@Query() filterDto: GetStudentsFilterDto) {
    return this.studentsService.findAll(filterDto);
  }

  @Get(':id')
  @ApiOkResponse({ description: 'Estudiante encontrado.', type: Student })
  @ApiBadRequestResponse({ description: 'El ID debe ser un entero positivo.' })
  @ApiNotFoundResponse({ description: 'El estudiante no existe.' })
  findOne(@Param('id', ParseIdPipe) id: number) {
    return this.studentsService.findOne(id);
  }

  @Patch(':id')
  @ApiOkResponse({ description: 'Estudiante actualizado.', type: Student })
  @ApiBadRequestResponse({ description: 'ID o cuerpo inválido.' })
  @ApiNotFoundResponse({ description: 'El estudiante no existe.' })
  @ApiConflictResponse({ description: 'El correo ya está registrado.' })
  update(
    @Param('id', ParseIdPipe) id: number,
    @Body() updateStudentDto: UpdateStudentDto,
  ) {
    return this.studentsService.update(id, updateStudentDto);
  }

  @Patch(':id/status')
  @ApiOkResponse({ description: 'Estado del estudiante actualizado.', type: Student })
  @ApiBadRequestResponse({ description: 'ID o estado inválido.' })
  @ApiNotFoundResponse({ description: 'El estudiante no existe.' })
  updateStatus(
    @Param('id', ParseIdPipe) id: number,
    @Body() updateStatusDto: UpdateStudentStatusDto,
  ) {
    return this.studentsService.updateStatus(id, updateStatusDto.isActive);
  }

  @Delete(':id')
  @ApiOkResponse({ description: 'Estudiante eliminado.', type: Student })
  @ApiBadRequestResponse({ description: 'El ID debe ser un entero positivo.' })
  @ApiNotFoundResponse({ description: 'El estudiante no existe.' })
  remove(@Param('id', ParseIdPipe) id: number) {
    return this.studentsService.remove(id);
  }
}
