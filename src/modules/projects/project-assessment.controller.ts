import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { Permissions } from '../auth/decorators';
import { ScopeViewer } from '../auth/user-scope.service';
import { CreateAssessmentDto, UpdateAssessmentDto } from './dto/assessment.dto';
import {
  AssessmentsView,
  AssessmentView,
  ProjectAssessmentService,
} from './project-assessment.service';

type ViewerRequest = { user: ScopeViewer };

/** Assessments are project work, so both decorators read the project permissions. */
@Controller('projects')
export class ProjectAssessmentController {
  constructor(private readonly assessments: ProjectAssessmentService) {}

  @Permissions('projects:view')
  @Get(':id/assessments')
  list(@Req() req: ViewerRequest, @Param('id', ParseIntPipe) id: number): Promise<AssessmentsView> {
    return this.assessments.list(req.user, id);
  }

  @Permissions('projects:manage')
  @Post(':id/assessments')
  create(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateAssessmentDto,
  ): Promise<AssessmentView> {
    return this.assessments.create(req.user, id, dto);
  }
}

/** Assessment-scoped routes; the project is resolved from the row. */
@Controller('assessments')
export class AssessmentController {
  constructor(private readonly assessments: ProjectAssessmentService) {}

  @Permissions('projects:manage')
  @Patch(':id')
  update(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAssessmentDto,
  ): Promise<AssessmentView> {
    return this.assessments.update(req.user, id, dto);
  }

  @Permissions('projects:manage')
  @Delete(':id')
  @HttpCode(204)
  remove(@Req() req: ViewerRequest, @Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.assessments.remove(req.user, id);
  }
}
