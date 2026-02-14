import { Body, Controller, Get, Param, Put, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from './entities/user.entity';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ClassSerializerInterceptor, UseInterceptors } from '@nestjs/common';

@Controller('users')
@UseGuards(JwtAuthGuard)
@UseInterceptors(ClassSerializerInterceptor)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('me')
  async me(@CurrentUser() user: User) {
    const full = await this.usersService.findById(user.id);
    if (!full) return null;
    const { passwordHash, refreshTokenHash, ...rest } = full;
    return rest;
  }

  @Put('me')
  async updateProfile(@CurrentUser() user: User, @Body() dto: UpdateProfileDto) {
    const updated = await this.usersService.update(user.id, dto);
    const { passwordHash, refreshTokenHash, ...rest } = updated;
    return rest;
  }

  @Get(':id')
  async getProfile(@Param('id') id: string) {
    const user = await this.usersService.findById(id);
    if (!user) return null;
    const { passwordHash, refreshTokenHash, ...rest } = user;
    return rest;
  }
}
