import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Req } from '@nestjs/common';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
import { BreakGlassActor, BreakGlassService, BreakGlassView } from './break-glass.service';

type ActorRequest = { user: BreakGlassActor };

class RequestBody {
  @IsInt()
  workspaceId: number;

  @IsString()
  @MinLength(10)
  @MaxLength(500)
  reason: string;

  @IsString()
  @MinLength(1)
  @MaxLength(80)
  ticketRef: string;

  @IsOptional()
  @IsInt()
  @Min(15)
  @Max(480)
  minutes?: number;
}

@Controller('break-glass')
export class BreakGlassController {
  constructor(private readonly grants: BreakGlassService) {}

  @Get()
  list(@Req() req: ActorRequest): Promise<BreakGlassView[]> {
    return this.grants.list(req.user);
  }

  @Post()
  request(@Req() req: ActorRequest, @Body() body: RequestBody): Promise<BreakGlassView> {
    return this.grants.request(req.user, body);
  }

  @Patch(':id/approve')
  approve(@Req() req: ActorRequest, @Param('id', ParseIntPipe) id: number): Promise<BreakGlassView> {
    return this.grants.approve(req.user, id);
  }

  @Patch(':id/deny')
  deny(@Req() req: ActorRequest, @Param('id', ParseIntPipe) id: number): Promise<BreakGlassView> {
    return this.grants.deny(req.user, id);
  }

  @Patch(':id/revoke')
  revoke(@Req() req: ActorRequest, @Param('id', ParseIntPipe) id: number): Promise<BreakGlassView> {
    return this.grants.revoke(req.user, id);
  }
}
