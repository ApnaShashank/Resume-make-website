import React from 'react';

export function Card({
  children,
  shadow = 'sm',
  hoverLift = false,
  className = '',
  as: Component = 'div',
  ...props
}) {
  const shadowClass =
    shadow === 'lg'
      ? 'shadow-[6px_6px_0_#101828]'
      : shadow === 'sm'
        ? 'shadow-[4px_4px_0_#101828]'
        : 'shadow-none';

  const liftClass = hoverLift
    ? 'transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#101828]'
    : '';

  return (
    <Component
      className={`bg-white border-2 border-ink rounded-[16px] ${shadowClass} ${liftClass} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}

const STICKER_TONES = {
  tag: 'bg-tag text-ink',
  good: 'bg-good text-white',
  navy: 'bg-navy text-white',
  white: 'bg-white text-ink',
};

export function StickerBadge({
  children,
  tone = 'tag',
  rotate = '-rotate-3',
  className = '',
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border-2 border-ink shadow-[2px_2px_0_#101828] text-[11px] font-bold tracking-wide uppercase ${rotate} ${STICKER_TONES[tone] || STICKER_TONES.tag} ${className}`}
    >
      {children}
    </span>
  );
}
