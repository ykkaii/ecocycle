interface Props {
  className?: string;
}

/** Фирменный знак EcoCycle — металлическое кольцо замкнутого цикла. */
export const LogoMark = ({ className = 'w-6 h-6' }: Props) => (
  <img
    src="/assets/chrome-ring.png"
    alt="ЭкоЦикл"
    className={className}
    draggable={false}
  />
);
