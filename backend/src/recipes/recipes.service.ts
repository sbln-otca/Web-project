import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Recipe } from './entities/recipe.entity';
import { User } from '../users/entities/user.entity';
import { CreateRecipeDto } from './dto/create-recipe.dto';
import { UpdateRecipeDto } from './dto/update-recipe.dto';
import { FilterRecipeDto } from './dto/filter-recipe.dto';

@Injectable()
export class RecipesService {
  constructor(
    @InjectRepository(Recipe)
    private recipeRepo: Repository<Recipe>,
  ) {}

  async create(dto: CreateRecipeDto, authorId: string): Promise<Recipe> {
    const recipe = this.recipeRepo.create({
      ...dto,
      tags: dto.tags ?? [],
      authorId,
    });
    return this.recipeRepo.save(recipe);
  }

  async findAll(filters: FilterRecipeDto): Promise<{ data: Recipe[]; total: number }> {
    const { search, tags, difficulty, maxTime, authorId, page = 1, limit = 20 } = filters;
    const qb = this.recipeRepo
      .createQueryBuilder('recipe')
      .leftJoinAndSelect('recipe.author', 'author')
      .orderBy('recipe.createdAt', 'DESC');

    if (search?.trim()) {
      qb.andWhere(
        '(recipe.title ILIKE :search OR recipe.description ILIKE :search OR :search = ANY(recipe.tags))',
        { search: `%${search.trim()}%` },
      );
    }
    if (tags) {
      const tagList = tags.split(',').map((t) => t.trim()).filter(Boolean);
      for (const tag of tagList) {
        qb.andWhere('recipe.tags LIKE :tag', { tag: `%${tag}%` });
      }
    }
    if (difficulty) {
      qb.andWhere('recipe.difficulty = :difficulty', { difficulty });
    }
    if (maxTime != null) {
      qb.andWhere('recipe.cookingTimeMinutes <= :maxTime', { maxTime });
    }
    if (authorId) {
      qb.andWhere('recipe.authorId = :authorId', { authorId });
    }

    const total = await qb.getCount();
    const data = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();
    return { data, total };
  }

  async findOne(id: string): Promise<Recipe> {
    const recipe = await this.recipeRepo.findOne({
      where: { id },
      relations: ['author'],
    });
    if (!recipe) throw new NotFoundException('Recipe not found');
    return recipe;
  }

  async update(id: string, dto: UpdateRecipeDto, userId: string): Promise<Recipe> {
    const recipe = await this.findOne(id);
    if (recipe.authorId !== userId) {
      throw new ForbiddenException('You can only edit your own recipes');
    }
    Object.assign(recipe, dto);
    if (dto.tags !== undefined) recipe.tags = dto.tags;
    return this.recipeRepo.save(recipe);
  }

  async remove(id: string, userId: string): Promise<void> {
    const recipe = await this.findOne(id);
    if (recipe.authorId !== userId) {
      throw new ForbiddenException('You can only delete your own recipes');
    }
    await this.recipeRepo.remove(recipe);
  }

  async findByAuthor(authorId: string): Promise<Recipe[]> {
    return this.recipeRepo.find({
      where: { authorId },
      relations: ['author'],
      order: { createdAt: 'DESC' },
    });
  }
}
