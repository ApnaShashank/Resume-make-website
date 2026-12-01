import React from 'react';
import { Link } from 'react-router-dom';

const VARIANTS = {
  primary:
    'bg-navy text-white border-2 border-ink shadow-[4px_4px_0_#101828] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#101828] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none',
  secondary:
    'bg-white text-ink border-2 border-ink shadow-[4px_4px_0_#101828] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#101828] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none',
  whiteOnInk:
    'bg-white text-navy border-2 border-ink shadow-[4px_4px_0_#FFB800] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#FFB800] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none',
  ghost:
    'bg-transparent text-ink border-2 border-transparent hover:border-ink hover:bg-white',
};

const SIZES = {
  sm: 'min-h-[38px] px-3.5 py-1.5 text-xs',
  md: 'min-h-[44px] px-5 py-2.5 text-sm',
  lg: 'min-h-[50px] px-6 py-3 text-base',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  to,
  className = '',
  type = 'button',
  ...props
}) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-[12px] font-semibold transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:pointer-events-none ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
