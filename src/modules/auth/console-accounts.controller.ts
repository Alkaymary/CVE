import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { IsBoolean, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { ConsoleOnly, Roles } from './decorators';
import {
  ConsoleAccountView,
  ConsoleAccountsService,
  CreateConsoleAccountInput,
  UpdateConsoleAccountInput,
} from './console-accounts.service';

class CreateConsoleAccountBody implements CreateConsoleAccountInput {
  @IsString()
  @MaxLength(32)
  username: string;

  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  displayName?: string;
}

class UpdateConsoleAccountBody implements UpdateConsoleAccountInput {
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  displayName?: string;
}

/**
 * Console account management. Console-only by construction: an application
 * administrator cannot list, create or disable these accounts.
 */
@Controller('console/accounts')
@ConsoleOnly()
@Roles('admin')
export class ConsoleAccountsController {
  constructor(private readonly accounts: ConsoleAccountsService) {}

  @Get()
  list(): Promise<ConsoleAccountView[]> {
    return this.accounts.list();
  }

  @Post()
  create(
    @Req() req: { user: { id: number; username: string } },
    @Body() body: CreateConsoleAccountBody,
  ): Promise<ConsoleAccountView> {
    return this.accounts.create(
      { id: req.user.id, username: req.user.username },
      body,
    );
  }

  @Patch(':id')
  update(
    @Req() req: { user: { id: number; username: string } },
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateConsoleAccountBody,
  ): Promise<ConsoleAccountView> {
    return this.accounts.update(
      { id: req.user.id, username: req.user.username },
      id,
      body,
    );
  }
}
