import { useCallback, useEffect, useMemo, useState } from 'react';
import { Heart, Search, SlidersHorizontal, User, X } from 'lucide-react';
import { PRICE_MAX_LIMIT, PRICE_MIN_LIMIT } from './data/artworks';
import { useElvitStore } from './hooks/useElvitStore';
import {
  Artwork,
  ArtworkCategory,
  ArtworkColorFamily,
  ArtworkSizeBucket,
  PriceBounds,
  SortOption,
} from './types/artwork';
import { pluralizeWorks } from './utils/format';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { FilterSidebar } from './components/FilterSidebar';
import { ArtworkCard } from './components/ArtworkCard';
import { ArtworkDetailModal, ModalViewMode } from './components/ArtworkDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { AuthModal } from './components/AuthModal';
import { AtelierSection } from './components/AtelierSection';
import { Footer } from './components/Footer';

const DEFAULT_PRICE_BOUNDS: PriceBounds = {
  min: PRICE_MIN_LIMIT,
  max: PRICE_MAX_LIMIT,
};

export default function App() {
  const {
    apiReady,
    artworks,
    isLoadingCatalog,
    user,
    orders,
    signIn,
    signUp,
    signOut,
    likedIds,
    likesCount,
    toggleLike,
    isLiked,
    getLikeCount,
    cartItems,
    cartCount,
    cartSubtotal,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    submitOrder,
  } = useElvitStore();

  const [selectedCategory, setSelectedCategory] = useState<ArtworkCategory>(
    ArtworkCategory.ALL
  );
  const [priceBounds, setPriceBounds] = useState<PriceBounds>(DEFAULT_PRICE_BOUNDS);
  const [selectedSize, setSelectedSize] = useState<ArtworkSizeBucket>(
    ArtworkSizeBucket.ALL
  );
  const [selectedColor, setSelectedColor] = useState<ArtworkColorFamily>(
    ArtworkColorFamily.ALL
  );
  const [onlyCurated, setOnlyCurated] = useState<boolean>(false);
  const [onlyLiked, setOnlyLiked] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortOption>(SortOption.CURATED);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [selectedArtwork, setSelectedArtwork] = useState<Artwork | null>(null);
  const [modalInitialMode, setModalInitialMode] = useState<ModalViewMode>('gallery');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState<boolean>(false);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleOpenArtwork = useCallback((artwork: Artwork, openRoomView = false) => {
    setModalInitialMode(openRoomView ? 'room' : 'gallery');
    setSelectedArtwork(artwork);
  }, []);

  const handleAddToCart = useCallback(
    (artwork: Artwork) => {
      addToCart(artwork);
      setToastMessage(`«${artwork.title}» добавлена в корзину`);
    },
    [addToCart]
  );

  const handleResetFilters = useCallback(() => {
    setSelectedCategory(ArtworkCategory.ALL);
    setPriceBounds(DEFAULT_PRICE_BOUNDS);
    setSelectedSize(ArtworkSizeBucket.ALL);
    setSelectedColor(ArtworkColorFamily.ALL);
    setOnlyCurated(false);
    setOnlyLiked(false);
    setSortBy(SortOption.CURATED);
    setSearchQuery('');
  }, []);

  const hasActiveFilters = useMemo(() => {
    return (
      selectedCategory !== ArtworkCategory.ALL ||
      priceBounds.min !== DEFAULT_PRICE_BOUNDS.min ||
      priceBounds.max !== DEFAULT_PRICE_BOUNDS.max ||
      selectedSize !== ArtworkSizeBucket.ALL ||
      selectedColor !== ArtworkColorFamily.ALL ||
      onlyCurated ||
      onlyLiked ||
      sortBy !== SortOption.CURATED ||
      searchQuery.trim().length > 0
    );
  }, [
    selectedCategory,
    priceBounds,
    selectedSize,
    selectedColor,
    onlyCurated,
    onlyLiked,
    sortBy,
    searchQuery,
  ]);

  const filteredArtworks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matched = artworks.filter((item) => {
      if (selectedCategory !== ArtworkCategory.ALL && item.category !== selectedCategory) {
        return false;
      }
      if (item.price < priceBounds.min || item.price > priceBounds.max) {
        return false;
      }
      if (selectedSize !== ArtworkSizeBucket.ALL && item.sizeBucket !== selectedSize) {
        return false;
      }
      if (selectedColor !== ArtworkColorFamily.ALL && item.colorFamily !== selectedColor) {
        return false;
      }
      if (onlyCurated && !item.curatedPick) {
        return false;
      }
      if (onlyLiked && !likedIds.includes(item.id)) {
        return false;
      }
      if (query.length > 0) {
        const haystack = [
          item.title,
          item.category,
          item.shortDescription,
          item.materials,
          item.technique,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });

    const sorted = [...matched];
    switch (sortBy) {
      case SortOption.PRICE_ASC:
        sorted.sort((a, b) => a.price - b.price);
        break;
      case SortOption.PRICE_DESC:
        sorted.sort((a, b) => b.price - a.price);
        break;
      case SortOption.POPULAR:
        sorted.sort((a, b) => getLikeCount(b) - getLikeCount(a));
        break;
      case SortOption.CURATED:
      default:
        break;
    }
    return sorted;
  }, [
    artworks,
    selectedCategory,
    priceBounds,
    selectedSize,
    selectedColor,
    onlyCurated,
    onlyLiked,
    likedIds,
    searchQuery,
    sortBy,
    getLikeCount,
  ]);

  const getCartQuantity = useCallback(
    (artworkId: number) => {
      const found = cartItems.find((item) => item.artwork.id === artworkId);
      return found ? found.quantity : 0;
    },
    [cartItems]
  );

  const featuredArtwork = artworks[1] || artworks[0];

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111111]">
      <Header
        cartCount={cartCount}
        likesCount={likesCount}
        onlyLiked={onlyLiked}
        onlyCurated={onlyCurated}
        user={user}
        onSelectAllNav={handleResetFilters}
        onToggleCuratedNav={() => {
          setOnlyLiked(false);
          setOnlyCurated((prev) => !prev);
        }}
        onToggleFavoritesNav={() => {
          setOnlyCurated(false);
          setOnlyLiked((prev) => !prev);
        }}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-1">
        <HeroSection
          featuredArtwork={featuredArtwork}
          onSelectArtwork={handleOpenArtwork}
          onFilterCurated={() => {
            handleResetFilters();
            setOnlyCurated(true);
          }}
        />

        {/* Saatchi-Style Catalog Section: Left Sidebar + Right Gallery Grid */}
        <section
          id="collection"
          className="max-w-[1360px] mx-auto px-5 sm:px-8 py-12 sm:py-16"
        >
          {/* Catalog Header & Top Utility Bar */}
          <div className="pb-6 mb-8 border-b border-[#EAEAEA] flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="text-xs uppercase tracking-[0.1em] text-[#666666]">
                Оригинальная войлочная живопись
              </p>
              <h2 className="mt-1.5 font-serif text-3xl sm:text-4xl font-medium text-[#111111]">
                Каталог работ Elvit
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Mobile Filter Drawer Trigger */}
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium bg-white border border-[#E5E5E5] hover:border-[#111111] cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" strokeWidth={1.75} />
                <span>Фильтры</span>
              </button>

              {/* Mobile Auth Trigger */}
              <button
                type="button"
                onClick={() => setIsAuthOpen(true)}
                className="md:hidden inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium bg-white border border-[#E5E5E5] hover:border-[#111111] cursor-pointer"
              >
                <User className="w-4 h-4" strokeWidth={1.75} />
                <span>{user ? 'Кабинет' : 'Войти'}</span>
              </button>

              {/* Search Input */}
              <div className="relative flex-1 sm:w-56">
                <Search
                  className="w-4 h-4 text-[#737373] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.75}
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Поиск по каталогу..."
                  aria-label="Поиск картин"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E5E5E5] text-[#111111] placeholder:text-[#737373] focus:outline-none focus:border-[#111111]"
                />
              </div>

              {/* Favorites Quick Toggle */}
              <button
                type="button"
                onClick={() => setOnlyLiked((prev) => !prev)}
                aria-pressed={onlyLiked}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  onlyLiked
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-white text-[#111111] border-[#E5E5E5] hover:border-[#111111]'
                }`}
              >
                <Heart
                  className={`w-4 h-4 ${onlyLiked ? 'fill-current' : ''}`}
                  strokeWidth={1.75}
                />
                <span>Понравившиеся</span>
                <span className="tabular-nums text-xs opacity-80">({likesCount})</span>
              </button>

              {/* Sort Dropdown */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Сортировка картин"
                className="px-3 py-2 text-sm bg-white border border-[#E5E5E5] text-[#111111] focus:outline-none focus:border-[#111111] cursor-pointer"
              >
                <option value={SortOption.CURATED}>Выбор галереи</option>
                <option value={SortOption.PRICE_ASC}>Сначала дешевле</option>
                <option value={SortOption.PRICE_DESC}>Сначала дороже</option>
                <option value={SortOption.POPULAR}>По симпатиям</option>
              </select>
            </div>
          </div>

          {/* 2-Column Split: Left Facet Sidebar + Right Artwork Grid */}
          <div className="flex flex-col lg:flex-row gap-10 lg:gap-12 items-start">
            {/* Desktop Left Filter Sidebar */}
            <div className="hidden lg:block w-[250px] shrink-0 sticky top-24">
              <FilterSidebar
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                priceBounds={priceBounds}
                onPriceBoundsChange={setPriceBounds}
                selectedSize={selectedSize}
                onSizeChange={setSelectedSize}
                selectedColor={selectedColor}
                onColorChange={setSelectedColor}
                onlyCurated={onlyCurated}
                onToggleCurated={() => setOnlyCurated((prev) => !prev)}
                hasActiveFilters={hasActiveFilters}
                onResetFilters={handleResetFilters}
              />
            </div>

            {/* Right Artwork Grid */}
            <div className="flex-1 w-full min-w-0">
              <div className="mb-6 flex items-center justify-between text-xs text-[#666666] tabular-nums">
                <span>
                  {isLoadingCatalog ? (
                    'Обновление каталога...'
                  ) : (
                    <>
                      Показано:{' '}
                      <strong className="text-[#111111] font-semibold">
                        {pluralizeWorks(filteredArtworks.length)}
                      </strong>
                    </>
                  )}
                </span>
                {selectedCategory !== ArtworkCategory.ALL && (
                  <span>Категория: {selectedCategory}</span>
                )}
              </div>

              {filteredArtworks.length === 0 ? (
                <div className="py-16 px-6 text-center bg-[#FAFAFA] border border-[#EAEAEA]">
                  <h3 className="font-serif text-2xl font-medium text-[#111111]">
                    {onlyLiked && likesCount === 0
                      ? 'Вы ещё не отметили понравившиеся работы'
                      : 'По выбранным фильтрам работы не найдены'}
                  </h3>
                  <p className="mt-2 text-sm text-[#555555] max-w-md mx-auto">
                    {onlyLiked && likesCount === 0
                      ? 'Нажмите на значок сердца на любой картине в каталоге, чтобы сохранить её в избранное.'
                      : 'Попробуйте расширить ценовой диапазон, выбрать другой размер или сбросить активные фильтры.'}
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-6 px-5 py-2.5 text-sm font-medium bg-[#111111] text-white hover:bg-[#2B2B2B] transition-colors cursor-pointer"
                  >
                    Показать всю коллекцию
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-7 gap-y-11">
                  {filteredArtworks.map((artwork) => (
                    <ArtworkCard
                      key={artwork.id}
                      artwork={artwork}
                      isLiked={isLiked(artwork.id)}
                      likeCount={getLikeCount(artwork)}
                      inCartQuantity={getCartQuantity(artwork.id)}
                      onToggleLike={toggleLike}
                      onAddToCart={handleAddToCart}
                      onOpenDetail={handleOpenArtwork}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        <AtelierSection />
      </main>

      <Footer />

      {/* Mobile Slide-Over Filters Drawer */}
      {isMobileFilterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Фильтры каталога"
          className="fixed inset-0 z-50 flex justify-start bg-[#111111]/55 lg:hidden"
          onClick={() => setIsMobileFilterOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs h-full bg-white p-6 overflow-y-auto flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="font-serif text-2xl font-medium text-[#111111]">Фильтры</span>
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(false)}
                  aria-label="Закрыть фильтры"
                  className="p-2 text-[#555555] hover:text-[#111111]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <FilterSidebar
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                priceBounds={priceBounds}
                onPriceBoundsChange={setPriceBounds}
                selectedSize={selectedSize}
                onSizeChange={setSelectedSize}
                selectedColor={selectedColor}
                onColorChange={setSelectedColor}
                onlyCurated={onlyCurated}
                onToggleCurated={() => setOnlyCurated((prev) => !prev)}
                hasActiveFilters={hasActiveFilters}
                onResetFilters={handleResetFilters}
              />
            </div>

            <button
              type="button"
              onClick={() => setIsMobileFilterOpen(false)}
              className="mt-8 w-full py-3 text-sm font-medium bg-[#111111] text-white"
            >
              Показать ({filteredArtworks.length})
            </button>
          </div>
        </div>
      )}

      {/* Product Detail & View-in-a-Room Modal */}
      <ArtworkDetailModal
        artwork={selectedArtwork}
        initialViewMode={modalInitialMode}
        isLiked={selectedArtwork ? isLiked(selectedArtwork.id) : false}
        likeCount={selectedArtwork ? getLikeCount(selectedArtwork) : 0}
        inCartQuantity={selectedArtwork ? getCartQuantity(selectedArtwork.id) : 0}
        onClose={() => setSelectedArtwork(null)}
        onToggleLike={toggleLike}
        onAddToCart={handleAddToCart}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Slide-over Cart & Checkout Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        apiReady={apiReady}
        user={user}
        items={cartItems}
        subtotal={cartSubtotal}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={updateCartQuantity}
        onRemoveItem={removeFromCart}
        onSubmitOrder={submitOrder}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      {/* Collector Account & Orders Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        apiReady={apiReady}
        user={user}
        orders={orders}
        onClose={() => setIsAuthOpen(false)}
        onSignIn={signIn}
        onSignUp={signUp}
        onSignOut={signOut}
      />

      {/* Subtle Add-to-Cart Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-4 px-5 py-3.5 bg-[#111111] text-white text-sm shadow-lg"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => {
              setToastMessage(null);
              setIsCartOpen(true);
            }}
            className="text-xs font-semibold underline underline-offset-4 hover:text-[#D4D4D4] whitespace-nowrap cursor-pointer"
          >
            Открыть корзину
          </button>
        </div>
      )}
    </div>
  );
}
