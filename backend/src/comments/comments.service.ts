import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comment } from './entities/comment.entity';
import { RecipesService } from '../recipes/recipes.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment)
    private commentRepo: Repository<Comment>,
    private recipesService: RecipesService,
  ) {}

  async create(userId: string, recipeId: string, dto: CreateCommentDto): Promise<Comment> {
    await this.recipesService.findOne(recipeId);
    const comment = this.commentRepo.create({ userId, recipeId, text: dto.text });
    return this.commentRepo.save(comment);
  }

  async findByRecipe(recipeId: string): Promise<Comment[]> {
    await this.recipesService.findOne(recipeId);
    return this.commentRepo.find({
      where: { recipeId },
      relations: ['user'],
      order: { createdAt: 'ASC' },
    });
  }

  async update(id: string, dto: UpdateCommentDto, userId: string): Promise<Comment> {
    const comment = await this.commentRepo.findOne({ where: { id }, relations: ['user'] });
    if (!comment) throw new NotFoundException('Comment not found');
    if (comment.userId !== userId) throw new ForbiddenException('Not your comment');
    comment.text = dto.text;
    return this.commentRepo.save(comment);
  }

  async remove(id: string, userId: string): Promise<void> {
    const comment = await this.commentRepo.findOne({ where: { id } });
    if (!comment) throw new NotFoundException('Comment not found');
    if (comment.userId !== userId) throw new ForbiddenException('Not your comment');
    await this.commentRepo.remove(comment);
  }
}
