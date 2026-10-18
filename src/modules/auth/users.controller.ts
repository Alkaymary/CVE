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
import {
  IsBoolean,
  IsIn,
  IsOptional as IsOptionalValidator,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { USER_ROLES, UserEntity } from '../../core/entities/user.entity';
import { Roles } from './decorators';
import { UsersService } from './users.service';

type SafeUserRow = Omit<UserEntity, 'passwordHash'>;

class CreateUserBody {
  @IsString()
  @MinLength(3)
  @MaxLength(32)
  username: string;

  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string;

  @IsOptionalValidator()
  @IsString()
  @MaxLength(100)
  displayName?: string;

  @IsOptionalValidator()
  @IsString()
  @IsIn([...USER_ROLES])
  role?: string;
}

class UpdateUserBody {
  @IsOptionalValidator()
  @IsString()
  @MaxLength(100)
  displayName?: string;

  @IsOptionalValidator()
  @IsString()
  @IsIn([...USER_ROLES])
  role?: string;

  @IsOptionalValidator()
  @IsBoolean()
  isActive?: boolean;

  @IsOptionalValidator()
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password?: string;
}

@Roles('admin')
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  list(): Promise<SafeUserRow[]> {
    return this.users.list();
  }

  @Post()
  create(@Body() body: CreateUserBody): Promise<SafeUserRow> {
    return this.users.create(body);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateUserBody,
  ): Promise<SafeUserRow> {
    return this.users.update(id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: { id: number } },
  ): Promise<void> {
    return this.users.remove(id, req.user.id);
  }
}
