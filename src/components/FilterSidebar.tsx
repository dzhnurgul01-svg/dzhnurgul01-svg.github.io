import { useState } from 'react';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import {
  CATEGORY_OPTIONS,
  COLOR_OPTIONS,
  PRICE_MAX_LIMIT,
  PRICE_MIN_LIMIT,
  PRICE_STEP,
  SIZE_OPTIONS,
} from '../data/artworks';
import {
  ArtworkCategory,
  ArtworkColorFamily,
  ArtworkSizeBucket,
  PriceBounds,
} from '../types/artwork';
import { formatPriceRub } from '../utils/format';

interface FilterSidebarProps {
  selectedCategory: ArtworkCategory;
  onCategoryChange: (category: ArtworkCategory) => void;
  priceBounds: PriceBounds;
  onPriceBoundsChange: (bounds: PriceBounds) => void;
  selectedSize: ArtworkSizeBucket;
  onSizeChange: (size: ArtworkSizeBucket) => void;
  selectedColor: ArtworkColorFamily;
  onColorChange: (color: ArtworkColorFamily) => void;
  onlyCurated: boolean;
  onToggleCurated: () => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

const PRICE_PRESETS: { label: string; min: number; max: number }[] = [
  { label: 'Любая стоимость', min: PRICE_MIN_LIMIT, max: PRICE_MAX_LIMIT },
  { label: 'До 40 000 ₽', min: PRICE_MIN_LIMIT, max: 40000 },
  { label: '40 000 – 55 000 ₽', min: 40000, max: 55000 },
  { label: 'От 55 000 ₽', min: 55000, max: PRICE_MAX_LIMIT },
];

export function FilterSidebar({
  selectedCategory,
  onCategoryChange,
  priceBounds,
  onPriceBoundsChange,
  selectedSize,
  onSizeChange,
  selectedColor,
  onColorChange,
  onlyCurated,
  onToggleCurated,
  hasActiveFilters,
  onResetFilters,
}: FilterSidebarProps) {
  const [openSections, setOpenSections] = useState({
    category: true,
    price: true,
    size: true,
    color: true,
  });

  const toggleSection = (key: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const minPercent =
    ((priceBounds.min - PRICE_MIN_LIMIT) / (PRICE_MAX_LIMIT - PRICE_MIN_LIMIT)) * 100;
  const maxPercent =
    ((priceBounds.max - PRICE_MIN_LIMIT) / (PRICE_MAX_LIMIT - PRICE_MIN_LIMIT)) * 100;

  const handleMinRangeChange = (rawVal: number) => {
    const clamped = Math.min(rawVal, priceBounds.max - PRICE_STEP);
    onPriceBoundsChange({ min: clamped, max: priceBounds.max });
  };

  const handleMaxRangeChange = (rawVal: number) => {
    const clamped = Math.max(rawVal, priceBounds.min + PRICE_STEP);
    onPriceBoundsChange({ min: priceBounds.min, max: clamped });
  };

  return (
    <aside aria-label="Фильтры каталога" className="w-full space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-[#EAEAEA]">
        <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#111111]">
          Фильтры
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 text-xs text-[#666666] hover:text-[#111111] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" strokeWidth={1.75} />
            <span>Сбросить</span>
          </button>
        )}
      </div>

      {/* Curator Pick Checkbox */}
      <div className="pb-5 border-b border-[#EAEAEA]">
        <label className="flex items-center justify-between gap-3 cursor-pointer select-none">
          <span className="text-sm font-medium text-[#111111]">Выбор куратора</span>
          <input
            type="checkbox"
            checked={onlyCurated}
            onChange={onToggleCurated}
            className="w-4 h-4 accent-[#111111] cursor-pointer"
          />
        </label>
      </div>

      {/* Category Facet */}
      <div className="pb-5 border-b border-[#EAEAEA]">
        <button
          type="button"
          onClick={() => toggleSection('category')}
          aria-expanded={openSections.category}
          className="w-full flex items-center justify-between text-left text-sm font-semibold text-[#111111] cursor-pointer"
        >
          <span>Категория</span>
          {openSections.category ? (
            <ChevronUp className="w-4 h-4 text-[#666666]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#666666]" />
          )}
        </button>

        {openSections.category && (
          <div className="mt-3.5 space-y-2">
            {CATEGORY_OPTIONS.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onCategoryChange(category)}
                  className={`w-full flex items-center justify-between text-left py-1 text-sm transition-colors cursor-pointer ${
                    active
                      ? 'text-[#111111] font-semibold'
                      : 'text-[#666666] hover:text-[#111111]'
                  }`}
                >
                  <span>{category}</span>
                  <span
                    className={`w-2 h-2 rounded-full transition-opacity ${
                      active ? 'bg-[#111111] opacity-100' : 'opacity-0'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Price Facet */}
      <div className="pb-5 border-b border-[#EAEAEA]">
        <button
          type="button"
          onClick={() => toggleSection('price')}
          aria-expanded={openSections.price}
          className="w-full flex items-center justify-between text-left text-sm font-semibold text-[#111111] cursor-pointer"
        >
          <span>Стоимость</span>
          {openSections.price ? (
            <ChevronUp className="w-4 h-4 text-[#666666]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#666666]" />
          )}
        </button>

        {openSections.price && (
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between text-xs tabular-nums text-[#555555]">
              <span>{formatPriceRub(priceBounds.min)}</span>
              <span>{formatPriceRub(priceBounds.max)}</span>
            </div>

            <div className="relative h-5 flex items-center">
              <div className="w-full h-[2px] bg-[#E2E2E2] relative">
                <div
                  className="absolute h-[2px] bg-[#111111]"
                  style={{
                    left: `${minPercent}%`,
                    right: `${100 - maxPercent}%`,
                  }}
                />
              </div>

              <input
                type="range"
                min={PRICE_MIN_LIMIT}
                max={PRICE_MAX_LIMIT}
                step={PRICE_STEP}
                value={priceBounds.min}
                aria-label="Минимальная цена"
                onChange={(e) => handleMinRangeChange(Number(e.target.value))}
                className="elvit-range absolute inset-0 w-full h-5 m-0 z-10"
              />
              <input
                type="range"
                min={PRICE_MIN_LIMIT}
                max={PRICE_MAX_LIMIT}
                step={PRICE_STEP}
                value={priceBounds.max}
                aria-label="Максимальная цена"
                onChange={(e) => handleMaxRangeChange(Number(e.target.value))}
                className="elvit-range absolute inset-0 w-full h-5 m-0 z-20"
              />
            </div>

            <div className="space-y-1.5 pt-1">
              {PRICE_PRESETS.map((preset) => {
                const isSelected =
                  priceBounds.min === preset.min && priceBounds.max === preset.max;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => onPriceBoundsChange({ min: preset.min, max: preset.max })}
                    className={`block w-full text-left py-1 text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? 'text-[#111111] font-semibold underline underline-offset-4'
                        : 'text-[#666666] hover:text-[#111111]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Size Facet */}
      <div className="pb-5 border-b border-[#EAEAEA]">
        <button
          type="button"
          onClick={() => toggleSection('size')}
          aria-expanded={openSections.size}
          className="w-full flex items-center justify-between text-left text-sm font-semibold text-[#111111] cursor-pointer"
        >
          <span>Размер</span>
          {openSections.size ? (
            <ChevronUp className="w-4 h-4 text-[#666666]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#666666]" />
          )}
        </button>

        {openSections.size && (
          <div className="mt-3.5 space-y-2">
            {SIZE_OPTIONS.map((size) => {
              const active = selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => onSizeChange(size)}
                  className={`w-full text-left py-1 text-sm transition-colors cursor-pointer ${
                    active
                      ? 'text-[#111111] font-semibold'
                      : 'text-[#666666] hover:text-[#111111]'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Color Palette Swatch Facet */}
      <div>
        <button
          type="button"
          onClick={() => toggleSection('color')}
          aria-expanded={openSections.color}
          className="w-full flex items-center justify-between text-left text-sm font-semibold text-[#111111] cursor-pointer"
        >
          <span>Цветовая палитра</span>
          {openSections.color ? (
            <ChevronUp className="w-4 h-4 text-[#666666]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#666666]" />
          )}
        </button>

        {openSections.color && (
          <div className="mt-3.5 space-y-2.5">
            {COLOR_OPTIONS.map(({ family, swatch }) => {
              const active = selectedColor === family;
              return (
                <button
                  key={family}
                  type="button"
                  onClick={() => onColorChange(family)}
                  className={`w-full flex items-center gap-3 py-1 text-sm transition-colors cursor-pointer ${
                    active
                      ? 'text-[#111111] font-semibold'
                      : 'text-[#666666] hover:text-[#111111]'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full border shrink-0 ${
                      active ? 'border-[#111111] ring-2 ring-[#111111]/20' : 'border-[#D4D4D4]'
                    }`}
                    style={{ background: swatch }}
                  />
                  <span>{family}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
