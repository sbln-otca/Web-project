import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Favorite } from '../../favorites/entities/favorite.entity';
import { Rating } from '../../ratings/entities/rating.entity';
import { Comment } from '../../comments/entities/comment.entity';
import { IngredientEmbed } from './ingredient.embed';

export type Difficulty = 'easy' | 'medium' | 'hard';

@Entity('recipes')
export class Recipe {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 500 })
  title: string;

  @Column('text')
  description: string;

  @Column('jsonb', { default: [] })
  ingredients: IngredientEmbed[];

  @Column('simple-array')
  steps: string[];

  @Column({ type: 'int', default: 0 })
  cookingTimeMinutes: number;

  @Column({ type: 'varchar', length: 20, default: 'medium' })
  difficulty: Difficulty;

  @Column('simple-array', { default: '' })
  tags: string[];

  @Column({ type: 'varchar', length: 1000, nullable: true })
  imageUrl: string | null;

  @Column('uuid')
  authorId: string;

  @ManyToOne(() => User, (user) => user.recipes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'authorId' })
  author: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Favorite, (f) => f.recipe)
  favorites: Favorite[];

  @OneToMany(() => Rating, (r) => r.recipe)
  ratings: Rating[];

  @OneToMany(() => Comment, (c) => c.recipe)
  comments: Comment[];
}
