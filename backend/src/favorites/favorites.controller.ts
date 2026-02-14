import { Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { FavoritesService } from './favorites.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@Controller('favorites')
@UseGuards(JwtAuthGuard)
export class FavoritesController {
  constructor(private favoritesService: FavoritesService) {}

  @Get()
  async getMyFavorites(@CurrentUser() user: User) {
    return this.favoritesService.findUserFavorites(user.id);
  }

  @Get('check/:recipeId')
  async check(@CurrentUser() user: User, @Param('recipeId') recipeId: string) {
    const isFav = await this.favoritesService.isFavorite(user.id, recipeId);
    return { isFavorite: isFav };
  }

  @Post(':recipeId')
  async add(@CurrentUser() user: User, @Param('recipeId') recipeId: string) {
    return this.favoritesService.add(user.id, recipeId);
  }

  @Delete(':recipeId')
  async remove(@CurrentUser() user: User, @Param('recipeId') recipeId: string) {
    await this.favoritesService.remove(user.id, recipeId);
    return { success: true };
  }
}
