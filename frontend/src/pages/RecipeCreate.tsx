import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import type { Ingredient } from '@/lib/api';

export default function RecipeCreate() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [ingredients, setIngredients] = useState<Ingredient[]>([{ name: '', quantity: '', unit: '' }]);
  const [steps, setSteps] = useState(['']);
  const [cookingTimeMinutes, setCookingTimeMinutes] = useState(30);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [tags, setTags] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const uploadMutation = useMutation({
    mutationFn: async (f: File) => {
      const form = new FormData();
      form.append('file', f);
      const token = localStorage.getItem('accessToken');
      const { data } = await api.post<{ url: string }>('/upload/recipe-image', form, {
        headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` },
      });
      return data.url;
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      let finalImageUrl = imageUrl || null;
      if (file) {
        finalImageUrl = await uploadMutation.mutateAsync(file);
      }
      const { data } = await api.post('/recipes', {
        title,
        description,
        ingredients: ingredients.filter((i) => i.name.trim()),
        steps: steps.filter((s) => s.trim()),
        cookingTimeMinutes: Number(cookingTimeMinutes) || 0,
        difficulty,
        tags: tags ? tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
        imageUrl: finalImageUrl,
      });
      return data;
    },
    onSuccess: (data) => {
      navigate(`/recipe/${data.id}`);
    },
  });

  const addIngredient = () => setIngredients((prev) => [...prev, { name: '', quantity: '', unit: '' }]);
  const updateIngredient = (i: number, field: keyof Ingredient, value: string) => {
    setIngredients((prev) => prev.map((item, idx) => (idx === i ? { ...item, [field]: value } : item)));
  };
  const addStep = () => setSteps((prev) => [...prev, '']);
  const updateStep = (i: number, value: string) => {
    setSteps((prev) => prev.map((s, idx) => (idx === i ? value : s)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate();
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="font-display text-2xl font-bold mb-6">Новый рецепт</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader><CardTitle>Основное</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm block mb-1">Название</label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div>
              <label className="text-sm block mb-1">Описание</label>
              <textarea
                className="w-full min-h-[100px] rounded-md border border-input px-3 py-2 text-sm"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="text-sm block mb-1">Время (мин)</label>
              <Input type="number" min={0} value={cookingTimeMinutes} onChange={(e) => setCookingTimeMinutes(Number(e.target.value))} />
            </div>
            <div>
              <label className="text-sm block mb-1">Сложность</label>
              <select
                className="h-9 rounded-md border border-input bg-background px-3 text-sm w-full"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
              >
                <option value="easy">Легко</option>
                <option value="medium">Средне</option>
                <option value="hard">Сложно</option>
              </select>
            </div>
            <div>
              <label className="text-sm block mb-1">Теги (через запятую)</label>
              <Input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="завтрак, выпечка" />
            </div>
            <div>
              <label className="text-sm block mb-1">Фото рецепта</label>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
              <p className="text-xs text-muted-foreground mt-1">Или URL изображения:</p>
              <Input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." className="mt-1" />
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
          <CardHeader><CardTitle>Шаги приготовления</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {steps.map((step, i) => (
              <div key={i} className="flex gap-2">
                <span className="text-muted-foreground w-6">{i + 1}.</span>
                <textarea
                  className="flex-1 rounded-md border border-input px-3 py-2 text-sm min-h-[60px]"
                  value={step}
                  onChange={(e) => updateStep(i, e.target.value)}
                  placeholder="Шаг"
                />
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={addStep}>+ Шаг</Button>
          </CardContent>
        </Card>
        <div className="flex gap-2">
          <Button type="submit" disabled={createMutation.isPending}>
            {createMutation.isPending ? 'Сохранение...' : 'Создать рецепт'}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>Отмена</Button>
        </div>
      </form>
    </div>
  );
}
