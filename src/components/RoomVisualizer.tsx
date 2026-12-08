import { useState } from 'react';
import { Artwork } from '../types/artwork';
import { ArtworkImage } from './ArtworkImage';

interface RoomVisualizerProps {
  artwork: Artwork;
}

type WallTone = 'plaster' | 'limestone' | 'charcoal';

const WALL_TONES: { id: WallTone; label: string; bg: string; sofa: string; cushion: string; floor: string; text: string }[] = [
  {
    id: 'plaster',
    label: 'Белая штукатурка',
    bg: '#F2F1EE',
    sofa: '#D8D4CC',
    cushion: '#C6C1B7',
    floor: '#E5E2DC',
    text: '#555555',
  },
  {
    id: 'limestone',
    label: 'Тёплый камень',
    bg: '#E8E1D5',
    sofa: '#3B3935',
    cushion: '#54504A',
    floor: '#D8CFC1',
    text: '#4A453E',
  },
  {
    id: 'charcoal',
    label: 'Глубокий графит',
    bg: '#2A2C2E',
    sofa: '#B8B3AA',
    cushion: '#9D978D',
    floor: '#202224',
    text: '#D4D4D4',
  },
];

export function RoomVisualizer({ artwork }: RoomVisualizerProps) {
  const [wallTone, setWallTone] = useState<WallTone>('plaster');
  const activeTone = WALL_TONES.find((t) => t.id === wallTone) ?? WALL_TONES[0];

  // Authentic physical proportion: assume sofa width = 220 cm (~62% of stage width)
  const sofaWidthCm = 220;
  const sofaWidthPct = 62;
  const artworkWidthPct = Math.min(
    Math.max((artwork.widthCm / sofaWidthCm) * sofaWidthPct, 14),
    42
  );

  return (
    <div className="space-y-4">
      <div
        className="relative aspect-[4/3] w-full overflow-hidden border border-[#E5E5E5] flex flex-col justify-end transition-colors duration-300"
        style={{ backgroundColor: activeTone.bg }}
      >
        {/* Subtle Architectural Wall Molding & Natural Side Light */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(125deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 55%, rgba(0,0,0,0.08) 100%)',
          }}
        />

        {/* Framed Artwork Hung at Eye Level Above Sofa */}
        <div className="relative z-10 flex-1 flex items-center justify-center pt-6 pb-2 px-6">
          <div
            className="relative shadow-[0_18px_36px_-12px_rgba(0,0,0,0.38)] bg-white p-1.5 border border-[#1F1F1F]/15 transition-all duration-300"
            style={{
              width: `${artworkWidthPct}%`,
              aspectRatio: `${artwork.widthCm} / ${artwork.heightCm}`,
            }}
          >
            <ArtworkImage
              src={artwork.imageUrl}
              alt={`${artwork.title} в интерьере`}
              title={artwork.title}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Minimalist Sofa Silhouette (220 cm reference scale) */}
        <div className="relative z-10 flex flex-col items-center">
          <div className="w-[62%] flex flex-col items-center">
            {/* Sofa Back & Cushions */}
            <div className="w-full flex items-end gap-1 px-2">
              <div
                className="flex-1 h-12 sm:h-16 rounded-t-sm transition-colors duration-300"
                style={{ backgroundColor: activeTone.cushion }}
              />
              <div
                className="flex-1 h-12 sm:h-16 rounded-t-sm transition-colors duration-300"
                style={{ backgroundColor: activeTone.cushion }}
              />
            </div>
            {/* Sofa Base */}
            <div
              className="w-full h-7 sm:h-9 rounded-t-sm shadow-sm transition-colors duration-300"
              style={{ backgroundColor: activeTone.sofa }}
            />
            {/* Sofa Legs */}
            <div className="w-[92%] flex justify-between px-2">
              <div className="w-1.5 h-2.5 bg-[#1F1F1F]/70" />
              <div className="w-1.5 h-2.5 bg-[#1F1F1F]/70" />
            </div>
          </div>

          {/* Floor Line */}
          <div
            className="w-full h-6 sm:h-8 flex items-center justify-between px-4 text-[11px] tabular-nums transition-colors duration-300"
            style={{ backgroundColor: activeTone.floor, color: activeTone.text }}
          >
            <span>Масштаб относительно дивана 220 см</span>
            <span className="font-medium">{artwork.dimensions}</span>
          </div>
        </div>
      </div>

      {/* Wall Color Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-[#666666]">Оттенок стены:</span>
        <div className="flex flex-wrap items-center gap-2">
          {WALL_TONES.map((tone) => {
            const active = tone.id === wallTone;
            return (
              <button
                key={tone.id}
                type="button"
                onClick={() => setWallTone(tone.id)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs border transition-colors cursor-pointer ${
                  active
                    ? 'border-[#111111] bg-white text-[#111111] font-medium'
                    : 'border-[#E5E5E5] bg-white text-[#666666] hover:text-[#111111]'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full border border-black/15"
                  style={{ backgroundColor: tone.bg }}
                />
                <span>{tone.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
