import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'white' | 'outlineOnDark';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  children: ReactNode;
}

export const Button = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  ...rest
}: Props) => {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-btn disabled:opacity-50 disabled:pointer-events-none';

  const variants = {
    primary:
      'bg-olive text-white hover:bg-olive-dark',
    secondary:
      'bg-pine text-white hover:bg-pine/90',
    outline:
      'border border-white/85 bg-white/72 text-pine hover:border-olive hover:bg-white/88 backdrop-blur-xl shadow-[0_10px_24px_rgba(37,45,28,.06)]',
    ghost:
      'text-muted hover:text-pine hover:bg-lime/50',
    white:
      'bg-white/78 text-pine hover:bg-white border border-white/85 backdrop-blur-xl shadow-[0_10px_24px_rgba(37,45,28,.06)]',
    outlineOnDark:
      'border-2 border-white text-white bg-transparent hover:bg-white hover:text-pine',
  };

  const sizes = {
    sm: 'text-sm px-3.5 py-2',
    md: 'text-sm px-4 py-2.5',
    lg: 'text-[15px] px-5 py-3',
  };

  return (
    <button
      type="button"
      className={`${base} ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};
