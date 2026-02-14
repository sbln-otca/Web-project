import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import RecipeCard from '@/components/RecipeCard';

export default function Favorites() {
  const { data: recipes, isLoading } = useQuery({
    queryKey: ['favorites'],
    queryFn: () => api.get<import('@/lib/api').Recipe[]>('/favorites').then((r) => r.data),
  });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold">Избранное</h1>
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-lg border bg-card h-64 animate-pulse" />
          ))}
        </div>
      ) : recipes?.length ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {recipes.map((r) => (
            <RecipeCard key={r.id} recipe={r} />
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground">В избранном пока ничего нет. Добавьте рецепты со страницы рецепта.</p>
      )}
    </div>
  );
}
