import { ArrowRight, Eye } from 'lucide-react';
import { Artwork } from '../types/artwork';
import { formatPriceRub } from '../utils/format';
import { ArtworkImage } from './ArtworkImage';

interface HeroSectionProps {
  featuredArtwork: Artwork;
  onSelectArtwork: (artwork: Artwork, openRoomView?: boolean) => void;
  onFilterCurated: () => void;
}

export function HeroSection({
  featuredArtwork,
  onSelectArtwork,
  onFilterCurated,
}: HeroSectionProps) {
  return (
    <section
      id="top"
      className="border-b border-[#EAEAEA] bg-[#FAFAFA]"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Editorial Exhibition Column */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <p className="text-xs tracking-[0.12em] uppercase text-[#666666] mb-4">
                Онлайн-галерея авторского войлока · Elvit
              </p>

              <h1 className="font-serif text-[38px] sm:text-[50px] lg:text-[56px] leading-[1.06] font-medium text-[#111111] tracking-tight max-w-xl">
                Коллекционные картины из шерсти, созданные вручную
              </h1>

              <p className="mt-5 text-base leading-relaxed text-[#555555] max-w-lg">
                Откройте для себя оригинальную войлочную живопись и скульптурные панно в
                единственном экземпляре. Каждая работа оформлена в массив дерева, сопровождается
                сертификатом подлинности и доступна к примерке в интерьере.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <a
                  href="#collection"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-medium bg-[#111111] text-white hover:bg-[#2B2B2B] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
                >
                  <span>Открыть каталог</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
                </a>

                <button
                  type="button"
                  onClick={() => {
                    onFilterCurated();
                    document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center px-5 py-3.5 text-sm font-medium text-[#111111] bg-white border border-[#D4D4D4] hover:border-[#111111] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Выбор куратора
                </button>
              </div>
            </div>

            {/* Quiet Gallery Guarantees */}
            <div className="mt-10 pt-6 border-t border-[#E5E5E5] grid grid-cols-3 gap-4 sm:gap-6">
              <div>
                <div className="font-serif text-xl sm:text-2xl font-medium text-[#111111] tabular-nums">
                  100% ручная работа
                </div>
                <div className="text-xs text-[#666666] mt-1">
                  Новозеландский меринос и шёлк
                </div>
              </div>
              <div>
                <div className="font-serif text-xl sm:text-2xl font-medium text-[#111111] tabular-nums">
                  Паспорт 1 / 1
                </div>
                <div className="text-xs text-[#666666] mt-1">
                  Подпись мастера на обороте
                </div>
              </div>
              <div>
                <div className="font-serif text-xl sm:text-2xl font-medium text-[#111111] tabular-nums">
                  14 дней примерки
                </div>
                <div className="text-xs text-[#666666] mt-1">
                  Бесплатная доставка от 40 000 ₽
                </div>
              </div>
            </div>
          </div>

          {/* Right Exhibition Feature Artwork */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="group relative flex-1 overflow-hidden bg-[#F3F3F1] border border-[#EAEAEA]">
              <button
                type="button"
                onClick={() => onSelectArtwork(featuredArtwork, false)}
                aria-label={`Открыть картину «${featuredArtwork.title}»`}
                className="w-full h-full block cursor-pointer"
              >
                <div className="aspect-[4/3] lg:aspect-auto lg:h-full w-full overflow-hidden">
                  <ArtworkImage
                    src={featuredArtwork.imageUrl}
                    alt={featuredArtwork.title}
                    title={featuredArtwork.title}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                  />
                </div>
              </button>

              <button
                type="button"
                onClick={() => onSelectArtwork(featuredArtwork, true)}
                className="absolute bottom-4 right-4 inline-flex items-center gap-2 px-3.5 py-2 bg-white/95 text-[#111111] border border-[#E5E5E5] hover:border-[#111111] text-xs font-medium transition-colors cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>В интерьере</span>
              </button>
            </div>

            <div className="mt-3 flex items-center justify-between gap-4 text-xs sm:text-sm text-[#555555]">
              <div className="truncate">
                <span className="font-serif italic text-base text-[#111111]">
                  {featuredArtwork.title}
                </span>
                <span aria-hidden="true" className="mx-2">·</span>
                <span>{featuredArtwork.techniqueShort}</span>
                <span aria-hidden="true" className="mx-2">·</span>
                <span className="tabular-nums">{featuredArtwork.dimensions}</span>
              </div>
              <div className="tabular-nums font-semibold text-[#111111] whitespace-nowrap shrink-0">
                {formatPriceRub(featuredArtwork.price)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
