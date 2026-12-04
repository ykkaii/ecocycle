/** SVG водяной знак цикла из брендбука — дуги + листовые сегменты */

interface Props {
  className?: string;
  opacity?: number;
}

export const CycleWatermark = ({ className = '', opacity = 0.08 }: Props) => (
  <svg
    viewBox="0 0 200 200"
    className={className}
    style={{ opacity }}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden
  >
    {/* Внешние дуги цикла */}
    <path
      d="M100 18 C145 18 182 55 182 100"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    <path
      d="M182 100 C182 145 145 182 100 182"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    <path
      d="M100 182 C55 182 18 145 18 100"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    <path
      d="M18 100 C18 55 55 18 100 18"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeDasharray="2 14"
    />
    {/* Листовые сегменты */}
    <path
      d="M100 42 C118 58 118 82 100 98 C82 82 82 58 100 42Z"
      fill="currentColor"
    />
    <path
      d="M142 100 C126 118 102 118 86 100 C102 82 126 82 142 100Z"
      fill="currentColor"
      opacity="0.7"
    />
    <path
      d="M100 142 C82 126 82 102 100 86 C118 102 118 126 100 142Z"
      fill="currentColor"
      opacity="0.5"
    />
  </svg>
);
