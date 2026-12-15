import type { ComponentPropsWithRef } from 'react';

export interface RetroButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error' | 'disabled';
}

export function RetroButton({
  variant = 'default',
  type = 'button',
  disabled,
  className,
  ...props
}: RetroButtonProps) {
  const isDisabled = disabled || variant === 'disabled';
  const classes = [
    'nes-btn retro-button',
    variant !== 'default' && variant !== 'disabled' && `is-${variant}`,
    isDisabled && 'is-disabled',
    className,
  ];

  return (
    <button
      {...props}
      type={type}
      disabled={isDisabled}
      className={classes.filter(Boolean).join(' ')}
    />
  );
}

export default RetroButton;
