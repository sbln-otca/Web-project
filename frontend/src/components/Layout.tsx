import { Outlet, Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { api } from '@/lib/api';

export default function Layout() {
  const { user, logout, accessToken } = useAuthStore();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 border-b bg-card/95 backdrop-blur">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="font-display font-semibold text-xl text-primary">
            RecipeVault
          </Link>
          <nav className="flex items-center gap-4">
            <Link to="/" className="text-muted-foreground hover:text-foreground text-sm">Рецепты</Link>
            {accessToken ? (
              <>
                <Link to="/create" className="text-muted-foreground hover:text-foreground text-sm">Добавить рецепт</Link>
                <Link to="/favorites" className="text-muted-foreground hover:text-foreground text-sm">Избранное</Link>
                <Link to="/profile" className="text-muted-foreground hover:text-foreground text-sm">Профиль</Link>
                <button
                  type="button"
                  onClick={() => { api.post('/auth/logout').catch(() => {}); logout(); }}
                  className="text-muted-foreground hover:text-foreground text-sm"
                >
                  Выйти
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-muted-foreground hover:text-foreground text-sm">Вход</Link>
                <Link to="/register" className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground">Регистрация</Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 py-6">
        <Outlet />
      </main>
      <footer className="border-t py-4 text-center text-sm text-muted-foreground">
        RecipeVault © {new Date().getFullYear()}
      </footer>
    </div>
  );
}
