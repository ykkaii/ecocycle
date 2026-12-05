interface Props {
  className?: string;
}

export const LogoMark = ({ className = 'w-6 h-6' }: Props) => (
  <img
    src="/logo-transparent.png"
    alt="ЭкоЦикл"
    className={className}
  />
);