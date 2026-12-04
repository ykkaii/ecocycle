interface Props {
  className?: string;
  strokeWidth?: number;
}

/** Знак ЭкоЦикл: замкнутый цикл + лист (по брендбуку) */
export const LogoMark = ({ className = 'w-6 h-6', strokeWidth = 2 }: Props) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden
  >
    {/* Внешняя дуга цикла */}
    <path
      d="M32 20c0 6.627-5.373 12-12 12S8 26.627 8 20 13.373 8 20 8"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      fill="none"
      opacity={0.9}
    />
    {/* Внутренний лист */}
    <path
      d="M20 12c-4.5 2.5-7 6.5-7 11 0 4 3.2 7 7 7s7-3 7-7c0-4.5-2.5-8.5-7-11z"
      fill="currentColor"
      opacity={0.85}
    />
    <path
      d="M20 14.5v13"
      stroke="#F6F7F1"
      strokeWidth={1.4}
      strokeLinecap="round"
    />
    <path
      d="M20 18c-1.8 1-3 2.8-3 4.8"
      stroke="#F6F7F1"
      strokeWidth={1.2}
      strokeLinecap="round"
      fill="none"
    />
  </svg>
);
