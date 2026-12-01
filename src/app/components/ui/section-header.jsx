import React from 'react';
import { StickerBadge } from './card';

export function SectionHeader({
  sticker,
  stickerTone = 'tag',
  title,
  subtitle,
  onInk = false,
  className = '',
}) {
  return (
    <div className={`max-w-2xl text-left space-y-3 ${className}`}>
      {sticker && (
        <div>
          <StickerBadge tone={stickerTone}>{sticker}</StickerBadge>
        </div>
      )}
      <h2
        className={`font-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.12] ${
          onInk ? 'text-white' : 'text-ink'
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p className={`text-base leading-relaxed ${onInk ? 'text-slate-300' : 'text-ink-muted'}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
