import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { formatMinutes, difficultyLabels } from '@/lib/utils';
import type { Recipe } from '@/lib/api';

export default function RecipeCard({ recipe }: { recipe: Recipe }) {
  const imageUrl = recipe.imageUrl || '/placeholder-recipe.jpg';
  return (
    <Link to={`/recipe/${recipe.id}`}>
      <Card className="overflow-hidden transition-shadow hover:shadow-md">
        <div className="aspect-[16/10] bg-muted overflow-hidden">
          <img
            src={imageUrl.startsWith('http') ? imageUrl : imageUrl.startsWith('/') ? imageUrl : `/${imageUrl.replace(/^\/+/, '')}`}
            alt={recipe.title}
            className="w-full h-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/400x240/f5f5f5/999?text=Рецепт'; }}
          />
        </div>
        <CardHeader className="pb-2">
          <h3 className="font-display font-semibold line-clamp-1">{recipe.title}</h3>
          <p className="text-xs text-muted-foreground">
            {formatMinutes(recipe.cookingTimeMinutes)} · {difficultyLabels[recipe.difficulty] ?? recipe.difficulty}
          </p>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-sm text-muted-foreground line-clamp-2">{recipe.description}</p>
        </CardContent>
      </Card>
    </Link>
  );
}
