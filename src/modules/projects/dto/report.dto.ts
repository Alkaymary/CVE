import { IsIn, IsOptional } from 'class-validator';
import { REPORT_FORMATS, REPORT_KINDS, REPORT_LANGS, REPORT_PERIODS } from '../reports/report-types';
import { ReportFormat, ReportKind, ReportLang, ReportPeriod } from '../reports/report-types';

/**
 * Every field is required to be one of the published values: the renderers
 * branch on these unions, so an unknown value must be rejected at the edge
 * rather than reaching a label lookup that would print `undefined`.
 */
export class ExportReportDto {
  @IsIn(REPORT_KINDS)
  kind: ReportKind;

  @IsIn(REPORT_PERIODS)
  period: ReportPeriod;

  @IsIn(REPORT_FORMATS)
  format: ReportFormat;

  @IsIn(REPORT_LANGS)
  lang: ReportLang;
}

/** The catalog is language-sensitive because every label it returns is printed. */
export class CatalogQueryDto {
  @IsOptional()
  @IsIn(REPORT_LANGS)
  lang?: ReportLang;
}
