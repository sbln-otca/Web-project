import {
  IsString,
  IsArray,
  IsInt,
  Min,
  Max,
  IsIn,
  IsOptional,
  ValidateNested,
  MaxLength,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';

class IngredientDto {
  @IsString()
  @MaxLength(200)
  name: string;

  @IsString()
  @MaxLength(50)
  quantity: string;

  @IsString()
  @MaxLength(30)
  unit: string;
}

export class CreateRecipeDto {
  @IsString()
  @MaxLength(200)
  title: string;

  @IsString()
  description: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => IngredientDto)
  @ArrayMinSize(1)
  ingredients: IngredientDto[];

  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(1)
  steps: string[];

  @IsInt()
  @Min(0)
  @Max(9999)
  cookingTimeMinutes: number;

  @IsIn(['easy', 'medium', 'hard'])
  difficulty: 'easy' | 'medium' | 'hard';

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsString()
  imageUrl?: string | null;
}
