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
    'ecocycle-button inline-flex items-center justify-center gap-2 font-semibold rounded-full transition-all duration-200 disabled:opacity-70 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#A9C66A]/45';

  const variants = {
    primary:
      '!bg-[#4F6035] !text-white border border-[#43522D] shadow-[0_10px_26px_rgba(54,69,34,.22)] hover:!bg-[#3F5029] hover:shadow-[0_14px_32px_rgba(54,69,34,.28)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#A9C66A]/45',
    secondary:
      '!bg-[#315A43] !text-white border border-[#294B39] shadow-[0_8px_22px_rgba(38,70,50,.18)] hover:!bg-[#264A37]',
    outline:
      'border-2 !border-[#788B4A] !bg-white !text-[#354329] shadow-[0_8px_22px_rgba(54,69,34,.12)] hover:!border-[#4F6035] hover:!bg-[#EEF3E4] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#A9C66A]/45',
    ghost:
      '!text-[#43533A] hover:!text-[#263522] hover:!bg-[#EAF3D7]',
    white:
      '!bg-white !text-[#354329] hover:!bg-[#F4F7EE] border border-[#DDE5D8] shadow-[0_8px_22px_rgba(54,69,34,.10)]',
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
