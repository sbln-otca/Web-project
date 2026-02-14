import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function Login() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const login = useMutation({
    mutationFn: async () => {
      const { data } = await api.post<{ user: import('@/lib/api').User; accessToken: string; refreshToken: string }>('/auth/login', { email, password });
      return data;
    },
    onSuccess: (data) => {
      setAuth(data.user, data.accessToken, data.refreshToken);
      navigate('/');
    },
  });

  return (
    <div className="max-w-sm mx-auto py-8">
      <h1 className="font-display text-2xl font-bold mb-4">Вход</h1>
      <form
        className="space-y-4"
        onSubmit={(e) => { e.preventDefault(); login.mutate(); }}
      >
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
          <label className="text-sm text-muted-foreground block mb-1">Пароль</label>
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </div>
        {login.isError && (
          <p className="text-sm text-destructive">Неверный email или пароль</p>
        )}
        <Button type="submit" className="w-full" disabled={login.isPending}>
          {login.isPending ? 'Вход...' : 'Войти'}
        </Button>
      </form>
      <p className="mt-4 text-sm text-muted-foreground text-center">
        Нет аккаунта? <Link to="/register" className="text-primary underline">Зарегистрироваться</Link>
      </p>
    </div>
  );
}
