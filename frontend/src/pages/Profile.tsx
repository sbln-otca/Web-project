import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import RecipeCard from '@/components/RecipeCard';

export default function Profile() {
  const user = useAuthStore((s) => s.user);
  const { data: profile } = useQuery({
    queryKey: ['users', 'me'],
    queryFn: () => api.get(`/users/me`).then((r) => r.data),
  });
  const { data: myRecipes } = useQuery({
    queryKey: ['recipes', 'author', user?.id],
    queryFn: () => api.get<{ data: import('@/lib/api').Recipe[] }>('/recipes', { params: { authorId: user?.id } }).then((r) => r.data),
    enabled: !!user?.id,
  });
  const { data: favorites } = useQuery({
    queryKey: ['favorites'],
    queryFn: () => api.get<import('@/lib/api').Recipe[]>('/favorites').then((r) => r.data),
  });

  const displayUser = profile ?? user;
  if (!displayUser) return null;

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        {displayUser.avatarUrl ? (
          <img src={displayUser.avatarUrl} alt="" className="w-20 h-20 rounded-full object-cover" />
        ) : (
          <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center text-2xl font-display font-semibold text-primary">
            {displayUser.name?.charAt(0) ?? '?'}
          </div>
        )}
        <div>
          <h1 className="font-display text-2xl font-bold">{displayUser.name}</h1>
          <p className="text-muted-foreground">{displayUser.email}</p>
        </div>
      </div>
      <section>
        <h2 className="font-display text-xl font-semibold mb-4">Мои рецепты</h2>
        {myRecipes?.data?.length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {myRecipes.data.map((r) => (
              <RecipeCard key={r.id} recipe={r} />
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">Пока нет рецептов. <Link to="/create" className="text-primary underline">Создать рецепт</Link></p>
        )}
      </section>
      <section>
        <h2 className="font-display text-xl font-semibold mb-4">Избранное</h2>
        {favorites?.length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {favorites.map((r) => (
              <RecipeCard key={r.id} recipe={r} />
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">Нет избранных рецептов.</p>
        )}
      </section>
    </div>
  );
}
