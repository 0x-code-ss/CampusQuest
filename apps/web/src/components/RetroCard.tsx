import { createElement, type ComponentPropsWithRef } from 'react';

export type RetroCardProps = {
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
} & (
  | ({ as?: 'div' } & ComponentPropsWithRef<'div'>)
  | ({ as: 'article' | 'section' } & ComponentPropsWithRef<'section'>)
);

export function RetroCard({
  as = 'div',
  variant = 'default',
  className,
  ...props
}: RetroCardProps) {
  return createElement(as, {
    ...props,
    'data-variant': variant,
    className: ['nes-container retro-card', className].filter(Boolean).join(' '),
  });
}

export default RetroCard;
