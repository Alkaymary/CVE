import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Res,
  StreamableFile,
} from '@nestjs/common';
import type { Response } from 'express';
import { CvesService } from '../cves/cves.service';
import { AiService, CveAiResult, CvePythonPoc, ReportLang } from './ai.service';
import { buildCveReportDocx } from './cve-report-docx';
import {
  AssetCveScanResult,
  AssetScanResult,
  AssetVerifyResult,
  CveVerifyPlan,
  CveVerifyService,
} from './cve-verify.service';

export interface CveVerifyResponse {
  plan: CveVerifyPlan;
  results: AssetVerifyResult[];
  generatedAt: string;
}

@Controller('ai')
export class AiController {
  constructor(
    private readonly ai: AiService,
    private readonly cves: CvesService,
    private readonly verify: CveVerifyService,
  ) {}

  @Get('status')
  status(): { configured: boolean } {
    return { configured: this.ai.isConfigured() };
  }

  @Post('cve/:id')
  analyze(@Param('id') id: string): Promise<CveAiResult> {
    return this.ai.analyzeCve(id);
  }

  @Post('cve/:id/poc')
  pythonPoc(@Param('id') id: string): Promise<CvePythonPoc> {
    return this.ai.buildPythonPoc(id);
  }

  @Post('cve/:id/report')
  async cveReport(
    @Param('id') id: string,
    @Query('lang') lang: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const reportLang: ReportLang = lang === 'ar' ? 'ar' : 'en';
    const report = await this.ai.buildCveReport(id, reportLang);
    const buffer = await buildCveReportDocx(report);
    res.set({
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': `attachment; filename="report-${id}.docx"`,
      'Content-Length': String(buffer.length),
    });
    return new StreamableFile(buffer);
  }

  @Post('cve/:id/verify')
  async verifyCve(@Param('id') id: string): Promise<CveVerifyResponse> {
    const plan = await this.ai.buildVerificationPlan(id);
    const cve = await this.cves.getById(id);
    const results = await this.verify.verify(cve, plan);
    return { plan, results, generatedAt: new Date().toISOString() };
  }

  @Post('asset/:id/verify')
  verifyAsset(@Param('id', ParseIntPipe) id: number): Promise<AssetScanResult> {
    return this.verify.scanAsset(id);
  }

  @Post('asset/:id/cve/:cveId/scan')
  async scanAssetCve(
    @Param('id', ParseIntPipe) id: number,
    @Param('cveId') cveId: string,
  ): Promise<{ plan: CveVerifyPlan; result: AssetCveScanResult; generatedAt: string }> {
    const plan = await this.ai.buildVerificationPlan(cveId);
    const cve = await this.cves.getById(cveId);
    const result = await this.verify.scanAssetCve(id, cve, plan);
    return { plan, result, generatedAt: new Date().toISOString() };
  }
}
