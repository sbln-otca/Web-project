import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import type { Ingredient, Recipe } from '@/lib/api';

export default function RecipeEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [ingredients, setIngredients] = useState<Ingredient[]>([{ name: '', quantity: '', unit: '' }]);
  const [steps, setSteps] = useState(['']);
  const [cookingTimeMinutes, setCookingTimeMinutes] = useState(30);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [tags, setTags] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const { data: recipe } = useQuery({
    queryKey: ['recipe', id],
    queryFn: () => api.get<Recipe>(`/recipes/${id}`).then((r) => r.data),
    enabled: !!id,
  });

  useEffect(() => {
    if (recipe) {
      setTitle(recipe.title);
      setDescription(recipe.description);
      setIngredients(recipe.ingredients?.length ? recipe.ingredients : [{ name: '', quantity: '', unit: '' }]);
      setSteps(recipe.steps?.length ? recipe.steps : ['']);
      setCookingTimeMinutes(recipe.cookingTimeMinutes ?? 0);
      setDifficulty(recipe.difficulty ?? 'medium');
      setTags(recipe.tags?.join(', ') ?? '');
      setImageUrl(recipe.imageUrl ?? '');
    }
  }, [recipe]);

  const updateMutation = useMutation({
    mutationFn: () =>
      api.put(`/recipes/${id}`, {
        title,
        description,
        ingredients: ingredients.filter((i) => i.name.trim()),
        steps: steps.filter((s) => s.trim()),
        cookingTimeMinutes: Number(cookingTimeMinutes) || 0,
        difficulty,
        tags: tags ? tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
        imageUrl: imageUrl || null,
      }),
    onSuccess: () => navigate(`/recipe/${id}`),
  });

  const addIngredient = () => setIngredients((prev) => [...prev, { name: '', quantity: '', unit: '' }]);
  const updateIngredient = (i: number, field: keyof Ingredient, value: string) => {
    setIngredients((prev) => prev.map((item, idx) => (idx === i ? { ...item, [field]: value } : item)));
  };
  const addStep = () => setSteps((prev) => [...prev, '']);
  const updateStep = (i: number, value: string) => {
    setSteps((prev) => prev.map((s, idx) => (idx === i ? value : s)));
  };

  if (!recipe) return null;

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="font-display text-2xl font-bold mb-6">Редактировать рецепт</h1>
      <form onSubmit={(e) => { e.preventDefault(); updateMutation.mutate(); }} className="space-y-6">
        <Card>
          <CardHeader><CardTitle>Основное</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm block mb-1">Название</label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div>
              <label className="text-sm block mb-1">Описание</label>
              <textarea className="w-full min-h-[100px] rounded-md border border-input px-3 py-2 text-sm" value={description} onChange={(e) => setDescription(e.target.value)} required />
            </div>
            <div>
              <label className="text-sm block mb-1">Время (мин)</label>
              <Input type="number" min={0} value={cookingTimeMinutes} onChange={(e) => setCookingTimeMinutes(Number(e.target.value))} />
            </div>
            <div>
              <label className="text-sm block mb-1">Сложность</label>
              <select className="h-9 rounded-md border border-input bg-background px-3 text-sm w-full" value={difficulty} onChange={(e) => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}>
                <option value="easy">Легко</option>
                <option value="medium">Средне</option>
                <option value="hard">Сложно</option>
              </select>
            </div>
            <div>
              <label className="text-sm block mb-1">Теги (через запятую)</label>
              <Input value={tags} onChange={(e) => setTags(e.target.value)} />
            </div>
            <div>
              <label className="text-sm block mb-1">URL фото</label>
              <Input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Ингредиенты</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {ingredients.map((ing, i) => (
              <div key={i} className="flex gap-2 flex-wrap">
                <Input placeholder="Название" value={ing.name} onChange={(e) => updateIngredient(i, 'name', e.target.value)} className="flex-1 min-w-[120px]" />
                <Input placeholder="Кол-во" value={ing.quantity} onChange={(e) => updateIngredient(i, 'quantity', e.target.value)} className="w-20" />
                <Input placeholder="Ед." value={ing.unit} onChange={(e) => updateIngredient(i, 'unit', e.target.value)} className="w-24" />
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={addIngredient}>+ Ингредиент</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Шаги</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {steps.map((step, i) => (
              <div key={i} className="flex gap-2">
                <span className="text-muted-foreground w-6">{i + 1}.</span>
                <textarea className="flex-1 rounded-md border border-input px-3 py-2 text-sm min-h-[60px]" value={step} onChange={(e) => updateStep(i, e.target.value)} />
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={addStep}>+ Шаг</Button>
          </CardContent>
        </Card>
        <div className="flex gap-2">
          <Button type="submit" disabled={updateMutation.isPending}>{updateMutation.isPending ? 'Сохранение...' : 'Сохранить'}</Button>
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>Отмена</Button>
        </div>
      </form>
    </div>
  );
}
