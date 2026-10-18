import { Controller, Get, NotFoundException, Param, Res } from '@nestjs/common';
import type { Response } from 'express';
import { TechDetectService } from './tech-detect.service';
import { Public } from '../auth/decorators';

@Controller('tech-icons')
export class TechIconController {
  constructor(private readonly detector: TechDetectService) {}
  @Public()
  @Get(':icon') icon(@Param('icon') icon: string, @Res() response: Response) {
    const path = this.detector.iconPath(icon);
    if (!path) throw new NotFoundException('Technology icon not found');
    return response.sendFile(path);
  }
  @Public()
  @Get('name/:name') name(@Param('name') name: string, @Res() response: Response) {
    const path = this.detector.iconPathForName(name);
    if (!path) throw new NotFoundException('Technology icon not found');
    return response.sendFile(path);
  }
}
