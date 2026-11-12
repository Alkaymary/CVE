import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
  Res,
  StreamableFile,
} from '@nestjs/common';
import { Response } from 'express';
import { Permissions } from '../auth/decorators';
import { ScopeViewer } from '../auth/user-scope.service';
import { CatalogQueryDto, ExportReportDto } from './dto/report.dto';
import { ProjectReportService } from './reports/project-report.service';
import { ReportCatalog, ReportLang } from './reports/report-types';
import type { ReportExportView } from './reports/project-report.service';

type ViewerRequest = { user: ScopeViewer; ip?: string };

/**
 * Report generation is a project read plus an export, which is why the two
 * routes carry different permissions: any member may open the tab and see what
 * a report would contain, while producing the file is an audited export.
 */
@Controller('projects')
export class ProjectReportController {
  constructor(private readonly reports: ProjectReportService) {}

  @Permissions('reports:view')
  @Get(':id/reports')
  catalog(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
    @Query() query: CatalogQueryDto,
  ): Promise<ReportCatalog> {
    return this.reports.catalog(req.user, id, query.lang ?? fallbackLang(req));
  }

  @Permissions('reports:export')
  @Post(':id/reports')
  async export(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ExportReportDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const report = await this.reports.generate(req.user, id, dto, { ipAddress: req.ip ?? null });
    // `filename*` carries the same value for clients that read the RFC 5987 form;
    // both are ASCII because the slug strips everything else.
    res.set({
      'Content-Type': report.contentType,
      'Content-Disposition': `attachment; filename="${report.filename}"; filename*=UTF-8''${encodeURIComponent(report.filename)}`,
      'Content-Length': String(report.buffer.length),
      'Cache-Control': 'no-store',
    });
    return new StreamableFile(report.buffer);
  }

  /**
   * The archive of issued documents. Reading the list is a project read; pulling
   * a stored file is another export and carries the export permission.
   */
  @Permissions('reports:view')
  @Get(':id/reports/exports')
  exports(@Req() req: ViewerRequest, @Param('id', ParseIntPipe) id: number): Promise<ReportExportView[]> {
    return this.reports.exports(req.user, id);
  }

  @Permissions('reports:export')
  @Get(':id/reports/exports/:exportId')
  async downloadExport(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
    @Param('exportId', ParseIntPipe) exportId: number,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const file = await this.reports.exportFile(req.user, id, exportId);
    res.set({
      'Content-Type': file.mime,
      'Content-Disposition': `attachment; filename="${file.filename}"; filename*=UTF-8''${encodeURIComponent(file.filename)}`,
      'Content-Length': String(file.size),
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    return new StreamableFile(file.data);
  }
}

/**
 * The tab asks for reports in the language it is displaying; when the query is
 * absent the browser's Accept-Language is the next best signal, and English is
 * the documented default rather than a guess at the data.
 */
function fallbackLang(req: ViewerRequest & { headers?: Record<string, unknown> }): ReportLang {
  const header = typeof req.headers?.['accept-language'] === 'string'
    ? String(req.headers['accept-language'])
    : '';
  return /^ar\b/i.test(header.trim()) || /[,;]\s*ar\b/i.test(header) ? 'ar' : 'en';
}
