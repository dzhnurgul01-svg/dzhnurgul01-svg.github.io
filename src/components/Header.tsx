import { ShoppingBag } from 'lucide-react';
import { AuthUser } from '../types/artwork';

interface HeaderProps {
  cartCount: number;
  likesCount: number;
  onlyLiked: boolean;
  onlyCurated: boolean;
  user: AuthUser | null;
  onSelectAllNav: () => void;
  onToggleCuratedNav: () => void;
  onToggleFavoritesNav: () => void;
  onOpenAuth: () => void;
  onOpenCart: () => void;
}

export function Header({
  cartCount,
  likesCount,
  onlyLiked,
  onlyCurated,
  user,
  onSelectAllNav,
  onToggleCuratedNav,
  onToggleFavoritesNav,
  onOpenAuth,
  onOpenCart,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#EAEAEA]">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={onSelectAllNav}
          className="font-serif text-2xl sm:text-[30px] font-semibold tracking-tight text-[#111111] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111111]"
        >
          Elvit
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Основная навигация"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#555555]"
        >
          <a
            href="#collection"
            onClick={onSelectAllNav}
            className="hover:text-[#111111] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#111111]"
          >
            Картины
          </a>
          <a
            href="#collection"
            onClick={(e) => {
              e.preventDefault();
              onToggleCuratedNav();
              document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className={`transition-colors whitespace-nowrap shrink-0 py-1 border-b ${
              onlyCurated
                ? 'text-[#111111] border-[#111111] font-semibold'
                : 'border-transparent hover:text-[#111111] hover:border-[#111111]'
            }`}
          >
            Выбор куратора
          </a>
          <a
            href="#collection"
            onClick={(e) => {
              e.preventDefault();
              onToggleFavoritesNav();
              document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className={`transition-colors whitespace-nowrap shrink-0 py-1 border-b tabular-nums ${
              onlyLiked
                ? 'text-[#111111] border-[#111111] font-semibold'
                : 'border-transparent hover:text-[#111111] hover:border-[#111111]'
            }`}
          >
            Избранное{likesCount > 0 ? ` (${likesCount})` : ''}
          </a>
          <a
            href="#atelier"
            className="hover:text-[#111111] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#111111]"
          >
            О галерее
          </a>
          <button
            type="button"
            onClick={onOpenAuth}
            className="hover:text-[#111111] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#111111] cursor-pointer"
          >
            {user ? 'Кабинет' : 'Войти'}
          </button>
        </nav>

        {/* Zone 3: Single primary action (+ compact mobile auth link for narrow viewports) */}
        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={onOpenAuth}
            className="md:hidden text-sm font-medium text-[#555555] hover:text-[#111111] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {user ? 'Кабинет' : 'Войти'}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label="Открыть корзину"
            className="inline-flex items-center gap-2.5 px-4 py-2 text-sm font-medium bg-[#111111] text-white hover:bg-[#2B2B2B] transition-colors rounded-none whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
          >
            <ShoppingBag className="w-4 h-4" strokeWidth={1.6} />
            <span>Корзина</span>
            {cartCount > 0 && (
              <span className="tabular-nums font-semibold text-xs px-1.5 py-0.5 bg-white/15">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
