import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rating } from './entities/rating.entity';
import { RecipesService } from '../recipes/recipes.service';
import { CreateRatingDto } from './dto/create-rating.dto';

@Injectable()
export class RatingsService {
  constructor(
    @InjectRepository(Rating)
    private ratingRepo: Repository<Rating>,
    private recipesService: RecipesService,
  ) {}

  async setRating(userId: string, recipeId: string, dto: CreateRatingDto): Promise<Rating> {
    await this.recipesService.findOne(recipeId);
    let rating = await this.ratingRepo.findOne({ where: { userId, recipeId } });
    if (rating) {
      rating.stars = dto.stars;
      return this.ratingRepo.save(rating);
    }
    rating = this.ratingRepo.create({ userId, recipeId, stars: dto.stars });
    return this.ratingRepo.save(rating);
  }

  async getRecipeRatings(recipeId: string): Promise<{ average: number; count: number; userRating?: number }> {
    const ratings = await this.ratingRepo.find({ where: { recipeId } });
    const count = ratings.length;
    const average = count
      ? ratings.reduce((s, r) => s + r.stars, 0) / count
      : 0;
    return { average: Math.round(average * 10) / 10, count };
  }

  async getUserRating(userId: string, recipeId: string): Promise<number | null> {
    const r = await this.ratingRepo.findOne({ where: { userId, recipeId } });
    return r?.stars ?? null;
  }
}
