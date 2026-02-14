import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { CommentsService } from './comments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { Public } from '../auth/decorators/public.decorator';

@Controller('recipes/:recipeId/comments')
export class CommentsController {
  constructor(private commentsService: CommentsService) {}

  @Public()
  @Get()
  async getComments(@Param('recipeId') recipeId: string) {
    return this.commentsService.findByRecipe(recipeId);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(
    @Param('recipeId') recipeId: string,
    @Body() dto: CreateCommentDto,
    @CurrentUser() user: User,
  ) {
    return this.commentsService.create(user.id, recipeId, dto);
  }

  @Put(':commentId')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('recipeId') recipeId: string,
    @Param('commentId') commentId: string,
    @Body() dto: UpdateCommentDto,
    @CurrentUser() user: User,
  ) {
    return this.commentsService.update(commentId, dto, user.id);
  }

  @Delete(':commentId')
  @UseGuards(JwtAuthGuard)
  async remove(
    @Param('recipeId') recipeId: string,
    @Param('commentId') commentId: string,
    @CurrentUser() user: User,
  ) {
    await this.commentsService.remove(commentId, user.id);
    return { success: true };
  }
}
