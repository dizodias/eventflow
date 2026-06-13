import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface GlassButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'primary' | 'danger';
  children: ReactNode;
}

export function GlassButton({ variant = 'default', className = '', children, ...props }: GlassButtonProps) {
  const variantClass =
    variant === 'primary' ? 'glass-button-primary' :
    variant === 'danger' ? 'glass-button-danger' : '';

  return (
    <button type="button" className={`glass-button ${variantClass} ${className}`} {...props}>
      {children}
    </button>
  );
}
