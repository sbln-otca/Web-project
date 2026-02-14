import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import RecipeCard from '@/components/RecipeCard';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { difficultyLabels } from '@/lib/utils';

export default function Home() {
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [maxTime, setMaxTime] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['recipes', search, difficulty, maxTime, page],
    queryFn: async () => {
      const params: Record<string, string | number> = { page, limit: 12 };
      if (search) params.search = search;
      if (difficulty) params.difficulty = difficulty;
      if (maxTime) params.maxTime = maxTime;
      const { data: res } = await api.get<{ data: import('@/lib/api').Recipe[]; total: number }>('/recipes', { params });
      return res;
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold">Рецепты</h1>
      <div className="flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-[200px]">
          <label className="text-sm text-muted-foreground block mb-1">Поиск</label>
          <Input
            placeholder="Название, ингредиенты, теги..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <div>
          <label className="text-sm text-muted-foreground block mb-1">Сложность</label>
          <select
            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
            value={difficulty}
            onChange={(e) => { setDifficulty(e.target.value); setPage(1); }}
          >
            <option value="">Любая</option>
            {Object.entries(difficultyLabels).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-sm text-muted-foreground block mb-1">Макс. время (мин)</label>
          <Input
            type="number"
            placeholder="мин"
            min={0}
            value={maxTime}
            onChange={(e) => { setMaxTime(e.target.value); setPage(1); }}
            className="w-24"
          />
        </div>
        <Button variant="secondary" onClick={() => { setSearch(''); setDifficulty(''); setMaxTime(''); setPage(1); }}>
          Сбросить
        </Button>
      </div>
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-lg border bg-card h-64 animate-pulse" />
          ))}
        </div>
      ) : data?.data?.length ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.data.map((r) => (
              <RecipeCard key={r.id} recipe={r} />
            ))}
          </div>
          {data.total > 12 && (
            <div className="flex justify-center gap-2">
              <Button variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Назад</Button>
              <span className="flex items-center px-2 text-sm text-muted-foreground">
                {page} / {Math.ceil(data.total / 12)}
              </span>
              <Button variant="outline" disabled={page >= Math.ceil(data.total / 12)} onClick={() => setPage((p) => p + 1)}>Вперёд</Button>
            </div>
          )}
        </>
      ) : (
        <p className="text-muted-foreground text-center py-8">Рецептов не найдено</p>
      )}
    </div>
  );
}
