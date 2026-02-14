import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';
import { CreateRatingDto } from './dto/create-rating.dto';
import { Public } from '../auth/decorators/public.decorator';

@Controller('recipes/:recipeId/ratings')
export class RatingsController {
  constructor(private ratingsService: RatingsService) {}

  @Public()
  @Get()
  async getRatings(@Param('recipeId') recipeId: string) {
    return this.ratingsService.getRecipeRatings(recipeId);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMyRating(
    @Param('recipeId') recipeId: string,
    @CurrentUser() user: User,
  ) {
    const stars = await this.ratingsService.getUserRating(user.id, recipeId);
    return { stars };
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async setRating(
    @Param('recipeId') recipeId: string,
    @Body() dto: CreateRatingDto,
    @CurrentUser() user: User,
  ) {
    return this.ratingsService.setRating(user.id, recipeId, dto);
  }
}
