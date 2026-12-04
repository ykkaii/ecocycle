import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  variant?: 'olive' | 'sage' | 'muted' | 'pine' | 'lime' | 'dark';
  className?: string;
}

const variants: Record<NonNullable<Props['variant']>, string> = {
  olive: 'bg-[#EAF3D7] text-[#4F623B]',
  sage: 'bg-[#DCE8D5] text-[#173F35]',
  muted: 'bg-[#EEF1EC] text-[#65756F]',
  pine: 'bg-[#173F35] text-white',
  lime: 'bg-[#EAF3D7] text-[#5A7137]',
  dark: 'bg-[#173F35] text-white',
};

export const Badge = ({ children, variant = 'olive', className = '' }: Props) => {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
};
