import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function Register() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const register = useMutation({
    mutationFn: async () => {
      const { data } = await api.post<{ user: import('@/lib/api').User; accessToken: string; refreshToken: string }>('/auth/register', { email, password, name });
      return data;
    },
    onSuccess: (data) => {
      if (data?.user && data?.accessToken && data?.refreshToken) {
        setAuth(data.user, data.accessToken, data.refreshToken);
        navigate('/', { replace: true });
      }
    },
  });

  const errorMessage = register.error && (register.error as { response?: { data?: { message?: string | string[] } } }).response?.data?.message;
  const errorText = Array.isArray(errorMessage) ? errorMessage.join('. ') : (errorMessage ?? '');
  const hasError = register.isError && errorText;
  const networkError = register.isError && !errorText;
  const displayError = hasError ? errorText : (networkError ? 'Нет связи с сервером. Убедитесь, что бэкенд запущен (при Docker — дождитесь полного запуска всех контейнеров).' : null);

  return (
    <div className="max-w-sm mx-auto py-8">
      <h1 className="font-display text-2xl font-bold mb-4">Регистрация</h1>
      <form
        className="space-y-4"
        onSubmit={(e) => { e.preventDefault(); register.mutate(); }}
      >
        <div>
          <label className="text-sm text-muted-foreground block mb-1">Имя</label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            minLength={2}
            autoComplete="name"
          />
        </div>
        <div>
          <label className="text-sm text-muted-foreground block mb-1">Email</label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        </div>
        <div>
          <label className="text-sm text-muted-foreground block mb-1">Пароль (мин. 6 символов)</label>
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            autoComplete="new-password"
          />
        </div>
        {displayError && (
          <p className="text-sm text-destructive">{displayError}</p>
        )}
        <Button type="submit" className="w-full" disabled={register.isPending}>
          {register.isPending ? 'Регистрация...' : 'Зарегистрироваться'}
        </Button>
      </form>
      <p className="mt-4 text-sm text-muted-foreground text-center">
        Уже есть аккаунт? <Link to="/login" className="text-primary underline">Войти</Link>
      </p>
    </div>
  );
}
