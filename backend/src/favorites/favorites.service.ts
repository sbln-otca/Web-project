import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Favorite } from './entities/favorite.entity';
import { Recipe } from '../recipes/entities/recipe.entity';
import { RecipesService } from '../recipes/recipes.service';

@Injectable()
export class FavoritesService {
  constructor(
    @InjectRepository(Favorite)
    private favoriteRepo: Repository<Favorite>,
    private recipesService: RecipesService,
  ) {}

  async add(userId: string, recipeId: string): Promise<Favorite> {
    await this.recipesService.findOne(recipeId);
    const existing = await this.favoriteRepo.findOne({
      where: { userId, recipeId },
    });
    if (existing) return existing;
    const fav = this.favoriteRepo.create({ userId, recipeId });
    return this.favoriteRepo.save(fav);
  }

  async remove(userId: string, recipeId: string): Promise<void> {
    const result = await this.favoriteRepo.delete({ userId, recipeId });
    if (result.affected === 0) {
      throw new NotFoundException('Favorite not found');
    }
  }

  async findUserFavorites(userId: string): Promise<Recipe[]> {
    const favorites = await this.favoriteRepo.find({
      where: { userId },
      relations: ['recipe', 'recipe.author'],
      order: { createdAt: 'DESC' },
    });
    return favorites.map((f) => f.recipe);
  }

  async isFavorite(userId: string, recipeId: string): Promise<boolean> {
    const fav = await this.favoriteRepo.findOne({
      where: { userId, recipeId },
    });
    return !!fav;
  }
}
