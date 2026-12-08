import { useEffect, useState } from 'react';
import { Check, Eye, Heart, ShoppingBag, X, ZoomIn } from 'lucide-react';
import { Artwork } from '../types/artwork';
import { formatPriceRub, pluralizeHours } from '../utils/format';
import { ArtworkImage } from './ArtworkImage';
import { RoomVisualizer } from './RoomVisualizer';

export type ModalViewMode = 'gallery' | 'texture' | 'room';

interface ArtworkDetailModalProps {
  artwork: Artwork | null;
  initialViewMode?: ModalViewMode;
  isLiked: boolean;
  likeCount: number;
  inCartQuantity: number;
  onClose: () => void;
  onToggleLike: (id: number) => void;
  onAddToCart: (artwork: Artwork) => void;
  onOpenCart: () => void;
}

export function ArtworkDetailModal({
  artwork,
  initialViewMode = 'gallery',
  isLiked,
  likeCount,
  inCartQuantity,
  onClose,
  onToggleLike,
  onAddToCart,
  onOpenCart,
}: ArtworkDetailModalProps) {
  const [viewMode, setViewMode] = useState<ModalViewMode>(initialViewMode);

  useEffect(() => {
    setViewMode(initialViewMode);
  }, [artwork?.id, initialViewMode]);

  useEffect(() => {
    if (!artwork) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [artwork, onClose]);

  if (!artwork) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="artwork-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#111111]/60 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-white border border-[#EAEAEA] shadow-2xl grid grid-cols-1 lg:grid-cols-12"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть окно просмотра"
          className="absolute top-4 right-4 z-20 w-10 h-10 flex items-center justify-center bg-white border border-[#E5E5E5] text-[#111111] hover:border-[#111111] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" strokeWidth={1.75} />
        </button>

        {/* Left Column: Visual Viewing Room */}
        <div className="lg:col-span-7 bg-[#FAFAFA] p-5 sm:p-8 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#EAEAEA]">
          {viewMode === 'room' ? (
            <RoomVisualizer artwork={artwork} />
          ) : (
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-white border border-[#EAEAEA]">
              <ArtworkImage
                src={artwork.imageUrl}
                alt={`${artwork.title} — ${viewMode === 'texture' ? 'макро-фактура войлока' : 'галерейный вид'}`}
                title={artwork.title}
                className={`w-full h-full object-cover transition-transform duration-500 ease-out ${
                  viewMode === 'texture'
                    ? 'scale-[1.85] origin-center'
                    : 'scale-100'
                }`}
              />

              {viewMode === 'texture' && (
                <div className="absolute bottom-3 left-3 px-3 py-1.5 bg-[#111111]/90 text-white text-xs flex items-center gap-2">
                  <ZoomIn className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Увеличение фактуры шерстяного волокна</span>
                </div>
              )}
            </div>
          )}

          {/* Interactive View Switcher */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setViewMode('gallery')}
                className={`px-3.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'gallery'
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-white text-[#555555] border-[#E5E5E5] hover:text-[#111111]'
                }`}
              >
                В галерее
              </button>
              <button
                type="button"
                onClick={() => setViewMode('texture')}
                className={`px-3.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'texture'
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-white text-[#555555] border-[#E5E5E5] hover:text-[#111111]'
                }`}
              >
                Фактура войлока
              </button>
              <button
                type="button"
                onClick={() => setViewMode('room')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'room'
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-white text-[#555555] border-[#E5E5E5] hover:text-[#111111]'
                }`}
              >
                <Eye className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>В интерьере</span>
              </button>
            </div>

            {/* Color Palette Swatches of This Artwork */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-[#737373]">Палитра:</span>
              <div className="flex items-center gap-1.5">
                {artwork.paletteHex.map((hex) => (
                  <span
                    key={hex}
                    title={hex}
                    className="w-3.5 h-3.5 rounded-full border border-black/15"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Contiguous Purchase Module */}
        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#737373] pr-10">
              <span>{artwork.category}</span>
              <span aria-hidden="true">·</span>
              <span>{artwork.edition}</span>
            </div>

            <h2
              id="artwork-modal-title"
              className="mt-2 font-serif text-3xl sm:text-4xl font-medium text-[#111111] leading-tight"
            >
              <span className="italic">{artwork.title}</span>
              <span className="text-[#737373] font-normal">, {artwork.year}</span>
            </h2>

            <p className="mt-1 text-xs text-[#666666]">{artwork.artist}</p>

            <div className="mt-4 flex items-center justify-between gap-4 pb-5 border-b border-[#EAEAEA]">
              <div className="tabular-nums text-2xl font-semibold text-[#111111]">
                {formatPriceRub(artwork.price)}
              </div>

              <button
                type="button"
                onClick={() => onToggleLike(artwork.id)}
                aria-pressed={isLiked}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                  isLiked
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-white text-[#111111] border-[#E5E5E5] hover:border-[#111111]'
                }`}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`}
                  strokeWidth={1.75}
                />
                <span className="tabular-nums">{likeCount}</span>
              </button>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-[#333333]">
              {artwork.fullDescription}
            </p>

            {/* Specifications */}
            <dl className="mt-6 space-y-3 text-sm border-t border-[#EAEAEA] pt-5">
              <div className="flex justify-between gap-4">
                <dt className="text-[#737373] shrink-0">Размеры</dt>
                <dd className="text-[#111111] text-right tabular-nums font-medium">
                  {artwork.dimensions}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#737373] shrink-0">Техника</dt>
                <dd className="text-[#111111] text-right">{artwork.technique}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#737373] shrink-0">Материалы</dt>
                <dd className="text-[#111111] text-right">{artwork.materials}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#737373] shrink-0">Обрамление</dt>
                <dd className="text-[#111111] text-right">{artwork.frame}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#737373] shrink-0">Трудоёмкость</dt>
                <dd className="text-[#111111] text-right tabular-nums">
                  {pluralizeHours(artwork.craftHours)} ручной работы
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#737373] shrink-0">Уход</dt>
                <dd className="text-[#555555] text-right text-xs leading-relaxed max-w-[240px]">
                  {artwork.careNote}
                </dd>
              </div>
            </dl>
          </div>

          {/* Primary Actions */}
          <div className="mt-8 pt-5 border-t border-[#EAEAEA] space-y-3">
            <button
              type="button"
              onClick={() => onAddToCart(artwork)}
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-medium bg-[#111111] text-white hover:bg-[#2B2B2B] transition-colors cursor-pointer"
            >
              {inCartQuantity > 0 ? (
                <>
                  <Check className="w-4 h-4" strokeWidth={2} />
                  <span>Добавлено в корзину ({inCartQuantity}) — добавить ещё</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" strokeWidth={1.6} />
                  <span>Приобрести работу · {formatPriceRub(artwork.price)}</span>
                </>
              )}
            </button>

            {inCartQuantity > 0 && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCart();
                }}
                className="w-full px-6 py-3 text-sm font-medium text-[#111111] bg-white border border-[#D4D4D4] hover:border-[#111111] transition-colors cursor-pointer"
              >
                Перейти к оформлению в корзине
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
