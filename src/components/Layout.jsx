import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import { Sparkles, ImageIcon, Video, FolderHeart, Wand2, Crown, LogIn, LogOut, User as UserIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import ThemeToggle from '@/components/ThemeToggle';
import { useAuth } from '@/lib/AuthContext';
import { useQuota } from '@/lib/useQuota';

const navItems = [
  { to: '/', label: 'Home', icon: Sparkles },
  { to: '/image', label: 'Image Studio', icon: ImageIcon },
  { to: '/video', label: 'Video Studio', icon: Video },
  { to: '/prompt-generator', label: 'Prompts', icon: Wand2 },
  { to: '/workspace', label: 'Workspace', icon: FolderHeart },
];

export default function Layout() {
  const { user, isAuthenticated, logout } = useAuth();
  const { state } = useQuota();
  const navigate = useNavigate();
  const isPro = state?.unlimited;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Ambient glow orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute top-[-10%] left-[-5%] h-[420px] w-[420px] rounded-full bg-primary/20 blur-[120px] animate-pulse-glow" />
        <div className="absolute bottom-[-10%] right-[-5%] h-[480px] w-[480px] rounded-full bg-accent/15 blur-[130px] animate-pulse-glow" style={{ animationDelay: '2s' }} />
      </div>

      {/* Top nav */}
      <header className="sticky top-0 z-50 px-4 pt-4">
        <nav className="glass-strong mx-auto max-w-7xl rounded-2xl px-4 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="relative h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center glow-purple transition-transform group-hover:scale-110">
              <Wand2 className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight hidden sm:block">
              Vision<span className="gradient-text">Forge</span>
            </span>
          </Link>

          <div className="flex items-center gap-1 sm:gap-2">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-all',
                    isActive
                      ? 'bg-primary/15 text-primary glow-purple'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                  )
                }
              >
                <Icon className="h-4 w-4" />
                <span className="hidden md:block">{label}</span>
              </NavLink>
            ))}
            <NavLink
              to="/pricing"
              className={({ isActive }) =>
                cn(
                  'hidden sm:flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition-all',
                  isActive ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                )
              }
            >
              <Crown className="h-4 w-4" />
              <span>Pricing</span>
            </NavLink>

            {isAuthenticated ? (
              <div className="ml-1 flex items-center gap-2">
                {isPro && (
                  <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-primary to-accent px-2.5 py-1 text-xs font-semibold text-white">
                    <Crown className="h-3 w-3" /> Pro
                  </span>
                )}
                <button
                  onClick={() => logout()}
                  className="glass h-10 w-10 rounded-full flex items-center justify-center transition-all hover:scale-110"
                  title={user?.email}
                >
                  <LogOut className="h-5 w-5 text-foreground" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-all hover:scale-105"
              >
                <LogIn className="h-4 w-4" />
                Sign in
              </button>
            )}
            <ThemeToggle className="ml-1" />
          </div>
        </nav>
      </header>

      <main className="flex-1 px-4 py-6">
        <div className="mx-auto max-w-7xl">
          <Outlet />
        </div>
      </main>

      <footer className="px-4 py-6 text-center text-xs text-muted-foreground">
        <p>VisionForge AI · Crafted with pixels and dreams</p>
      </footer>
    </div>
  );
}