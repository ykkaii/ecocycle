import type { ReactNode, HTMLAttributes } from 'react';

interface Props extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  hover?: boolean;
}

export const Card = ({
  children,
  hover = true,
  className = '',
  ...rest
}: Props) => (
  <div
    className={`bg-white border border-line rounded-card p-5 ${
      hover ? 'hover:border-olive/40 transition-colors' : ''
    } ${className}`}
    {...rest}
  >
    {children}
  </div>
);
