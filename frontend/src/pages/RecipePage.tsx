import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { formatMinutes, difficultyLabels } from '@/lib/utils';
import { useState } from 'react';

export default function RecipePage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const userId = useAuthStore((s) => s.user?.id);
  const [commentText, setCommentText] = useState('');
  const [ratingStars, setRatingStars] = useState(0);

  const { data: recipe, isLoading } = useQuery({
    queryKey: ['recipe', id],
    queryFn: () => api.get(`/recipes/${id}`).then((r) => r.data),
    enabled: !!id,
  });

  const { data: favoritesCheck } = useQuery({
    queryKey: ['favorites-check', id],
    queryFn: () => api.get<{ isFavorite: boolean }>(`/favorites/check/${id}`).then((r) => r.data),
    enabled: !!id && !!userId,
  });

  const { data: ratings } = useQuery({
    queryKey: ['ratings', id],
    queryFn: () => api.get<{ average: number; count: number }>(`/recipes/${id}/ratings`).then((r) => r.data),
    enabled: !!id,
  });

  const { data: myRating } = useQuery({
    queryKey: ['my-rating', id],
    queryFn: () => api.get<{ stars: number | null }>(`/recipes/${id}/ratings/me`).then((r) => r.data),
    enabled: !!id && !!userId,
  });

  const { data: comments } = useQuery({
    queryKey: ['comments', id],
    queryFn: () => api.get<import('@/lib/api').Comment[]>(`/recipes/${id}/comments`).then((r) => r.data),
    enabled: !!id,
  });

  const toggleFav = useMutation({
    mutationFn: () => (favoritesCheck?.isFavorite ? api.delete(`/favorites/${id}`) : api.post(`/favorites/${id}`)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['favorites-check', id] }),
  });

  const addComment = useMutation({
    mutationFn: () => api.post(`/recipes/${id}/comments`, { text: commentText }),
    onSuccess: () => {
      setCommentText('');
      queryClient.invalidateQueries({ queryKey: ['comments', id] });
    },
  });

  const setRating = useMutation({
    mutationFn: (stars: number) => api.post(`/recipes/${id}/ratings`, { stars }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ratings', id] });
      queryClient.invalidateQueries({ queryKey: ['my-rating', id] });
    },
  });

  if (isLoading || !recipe) {
    return <div className="animate-pulse rounded-lg bg-muted h-96" />;
  }

  const imageUrl = recipe.imageUrl || 'https://placehold.co/800x400/f5f5f5/999?text=Рецепт';
  const isAuthor = userId === recipe.authorId;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="aspect-video rounded-lg overflow-hidden bg-muted">
        <img src={imageUrl} alt={recipe.title} className="w-full h-full object-cover" />
      </div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">{recipe.title}</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {formatMinutes(recipe.cookingTimeMinutes)} · {difficultyLabels[recipe.difficulty] ?? recipe.difficulty}
            {recipe.author && ` · ${recipe.author.name}`}
          </p>
        </div>
        {userId && (
          <div className="flex gap-2">
            {isAuthor && (
              <Link to={`/recipe/${id}/edit`}>
                <Button variant="outline" size="sm">Редактировать</Button>
              </Link>
            )}
            <Button variant="outline" size="sm" onClick={() => toggleFav.mutate()} disabled={toggleFav.isPending}>
              {favoritesCheck?.isFavorite ? 'В избранном' : 'В избранное'}
            </Button>
          </div>
        )}
      </div>
      <p className="text-muted-foreground">{recipe.description}</p>
      {recipe.tags?.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {recipe.tags.map((t) => (
            <span key={t} className="rounded-full bg-secondary px-2.5 py-0.5 text-xs">{t}</span>
          ))}
        </div>
      )}
      <Card>
        <CardHeader><CardTitle className="text-lg">Ингредиенты</CardTitle></CardHeader>
        <CardContent>
          <ul className="list-disc list-inside space-y-1">
            {recipe.ingredients.map((i, idx) => (
              <li key={idx}>{i.name} — {i.quantity} {i.unit}</li>
            ))}
          </ul>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-lg">Шаги</CardTitle></CardHeader>
        <CardContent>
          <ol className="list-decimal list-inside space-y-2">
            {recipe.steps.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ol>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-lg">Оценки</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Средняя: {ratings?.average ?? 0} ({ratings?.count ?? 0} оценок)
          </p>
          {userId && (
            <div className="flex items-center gap-2">
              <span className="text-sm">Ваша оценка:</span>
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  className="text-xl text-primary focus:outline-none"
                  onClick={() => { setRatingStars(s); setRating.mutate(s); }}
                  aria-label={`${s} звёзд`}
                >
                  {(myRating?.stars ?? ratingStars) >= s ? '★' : '☆'}
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-lg">Комментарии</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {comments?.map((c) => (
            <div key={c.id} className="border-b pb-2 last:border-0">
              <p className="font-medium text-sm">{c.user?.name ?? 'Пользователь'}</p>
              <p className="text-sm text-muted-foreground">{c.text}</p>
            </div>
          ))}
          {userId && (
            <form
              className="flex gap-2"
              onSubmit={(e) => { e.preventDefault(); if (commentText.trim()) addComment.mutate(); }}
            >
              <input
                className="flex-1 rounded-md border border-input px-3 py-2 text-sm"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Написать комментарий..."
              />
              <Button type="submit" disabled={!commentText.trim() || addComment.isPending}>Отправить</Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
