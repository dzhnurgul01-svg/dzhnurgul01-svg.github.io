import { Check, Eye, Heart, Plus } from 'lucide-react';
import { Artwork } from '../types/artwork';
import { formatPriceRub } from '../utils/format';
import { ArtworkImage } from './ArtworkImage';

interface ArtworkCardProps {
  artwork: Artwork;
  isLiked: boolean;
  likeCount: number;
  inCartQuantity: number;
  onToggleLike: (id: number) => void;
  onAddToCart: (artwork: Artwork) => void;
  onOpenDetail: (artwork: Artwork, openRoomView?: boolean) => void;
}

export function ArtworkCard({
  artwork,
  isLiked,
  likeCount,
  inCartQuantity,
  onToggleLike,
  onAddToCart,
  onOpenDetail,
}: ArtworkCardProps) {
  return (
    <article className="group flex flex-col bg-white">
      {/* Gallery Artwork Frame */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5F5F3]">
        <button
          type="button"
          onClick={() => onOpenDetail(artwork, false)}
          aria-label={`Подробнее о картине «${artwork.title}»`}
          className="w-full h-full block cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#111111]"
        >
          <ArtworkImage
            src={artwork.imageUrl}
            alt={`${artwork.title} — картина из войлока ручной работы Elvit`}
            title={artwork.title}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />
        </button>

        {/* Top-Right Favorite / Like Action */}
        <button
          type="button"
          onClick={() => onToggleLike(artwork.id)}
          aria-pressed={isLiked}
          aria-label={isLiked ? `Убрать лайк с «${artwork.title}»` : `Поставить лайк «${artwork.title}»`}
          className={`absolute top-3 right-3 inline-flex items-center gap-1.5 min-h-[38px] px-2.5 py-1.5 text-xs font-medium backdrop-blur-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] ${
            isLiked
              ? 'bg-[#111111] text-white'
              : 'bg-white/90 text-[#111111] hover:bg-white'
          }`}
        >
          <Heart
            className={`w-3.5 h-3.5 transition-transform duration-150 ${
              isLiked ? 'fill-current scale-110' : ''
            }`}
            strokeWidth={1.75}
          />
          <span className="tabular-nums">{likeCount}</span>
        </button>

        {/* Bottom-Left View in a Room Shortcut (Saatchi-style hover affordance) */}
        <button
          type="button"
          onClick={() => onOpenDetail(artwork, true)}
          aria-label={`Примерить «${artwork.title}» в интерьере`}
          className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/95 text-[#111111] text-xs font-medium opacity-95 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity duration-200 hover:bg-[#111111] hover:text-white cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>В интерьере</span>
        </button>
      </div>

      {/* Stacked Saatchi-Style Metadata */}
      <div className="pt-4 pb-2 flex flex-col flex-1">
        {/* Clean unboxed metadata kicker */}
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.08em] text-[#737373]">
          <span>{artwork.category}</span>
          {artwork.curatedPick && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#111111] font-medium">Выбор куратора</span>
            </>
          )}
        </div>

        {/* Title & Year */}
        <h3 className="mt-1.5 font-serif text-[22px] leading-snug font-medium text-[#111111]">
          <button
            type="button"
            onClick={() => onOpenDetail(artwork, false)}
            className="text-left hover:underline underline-offset-4 cursor-pointer"
          >
            <span className="italic">{artwork.title}</span>
            <span className="not-italic text-[#737373] font-normal">, {artwork.year}</span>
          </button>
        </h3>

        {/* Medium & Dimensions */}
        <p className="mt-1 text-xs text-[#666666] tabular-nums">
          {artwork.techniqueShort} · {artwork.dimensions}
        </p>

        {/* Concise Description */}
        <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-[#555555] line-clamp-2 flex-1">
          {artwork.shortDescription}
        </p>

        {/* Price & Cart Action Baseline */}
        <div className="mt-4 pt-3.5 border-t border-[#EAEAEA] flex items-center justify-between gap-4">
          <div className="tabular-nums text-base font-semibold text-[#111111] whitespace-nowrap">
            {formatPriceRub(artwork.price)}
          </div>

          <button
            type="button"
            onClick={() => onAddToCart(artwork)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] ${
              inCartQuantity > 0
                ? 'bg-[#F3F3F1] text-[#111111] border border-[#111111]/30 hover:bg-[#EAEAE6]'
                : 'bg-[#111111] text-white hover:bg-[#2B2B2B]'
            }`}
          >
            {inCartQuantity > 0 ? (
              <>
                <Check className="w-3.5 h-3.5" strokeWidth={2} />
                <span>В корзине ({inCartQuantity})</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>В корзину</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
