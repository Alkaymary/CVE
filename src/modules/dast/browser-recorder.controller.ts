import { Controller, Param, ParseIntPipe, Post } from '@nestjs/common';
import { BrowserRecorderService } from './browser-recorder.service';
import { DastService } from './dast.service';

@Controller()
export class BrowserRecorderController {
  constructor(private readonly recorder: BrowserRecorderService, private readonly dast: DastService) {}
  @Post('assets/:id/dast/recorder/start') start(@Param('id', ParseIntPipe) id: number) { return this.recorder.start(id); }
  @Post('dast/recorder/:id/stop') async stop(@Param('id') id: string) { const result = await this.recorder.stop(id); return { recording: result, vault: await this.dast.vaultCreate(result.assetId, { name: `Recorded flow ${new Date().toISOString()}`, type: 'browser_script', value: { steps: result.steps }, metadata: { source: 'browser-recorder' }, enabled: true }) }; }
}
