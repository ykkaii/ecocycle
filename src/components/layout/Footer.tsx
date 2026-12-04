import { Link } from 'react-router-dom';
import { LogoMark } from '../ui/LogoMark';

export const Footer = () => (
  <footer className="border-t border-[#DDE5D8] bg-[#F6F7F1] px-5 py-12 lg:px-10">
    <div className="mx-auto grid max-w-[1360px] gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
      <div>
        <Link to="/" className="flex items-center gap-2.5 text-[#173F35]">
          <span className="grid size-9 place-items-center rounded-full bg-[#173F35] text-[#EAF3D7]">
            <LogoMark className="w-[18px] h-[18px]" strokeWidth={2.4} />
          </span>
          <span className="text-[19px] font-extrabold tracking-[-0.04em]">ЭкоЦикл</span>
        </Link>
        <p className="mt-4 max-w-xs text-sm leading-6 text-[#65756F]">
          Замкнутый обмен сельскохозяйственными материалами и продукцией.
        </p>
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#788B4A]">
          Маркетплейс
        </p>
        <div className="mt-4 space-y-3">
          <Link to="/catalog/raw" className="block text-sm text-[#52645D] hover:text-[#173F35]">
            Сырьё
          </Link>
          <Link
            to="/catalog/products"
            className="block text-sm text-[#52645D] hover:text-[#173F35]"
          >
            Продукция
          </Link>
          <Link to="/recycling" className="block text-sm text-[#52645D] hover:text-[#173F35]">
            Сеть переработки
          </Link>
        </div>
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#788B4A]">
          Компания
        </p>
        <div className="mt-4 space-y-3">
          <Link to="/" className="block text-sm text-[#52645D] hover:text-[#173F35]">
            О платформе
          </Link>
          <Link to="/premium" className="block text-sm text-[#52645D] hover:text-[#173F35]">
            Подписки
          </Link>
        </div>
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#788B4A]">
          Кабинет
        </p>
        <div className="mt-4 space-y-3">
          <Link to="/profile" className="block text-sm text-[#52645D] hover:text-[#173F35]">
            Профиль
          </Link>
          <Link to="/orders" className="block text-sm text-[#52645D] hover:text-[#173F35]">
            Заказы
          </Link>
          <Link to="/add" className="block text-sm text-[#52645D] hover:text-[#173F35]">
            Разместить
          </Link>
        </div>
      </div>
    </div>

    <div className="mx-auto mt-12 flex max-w-[1360px] flex-col justify-between gap-3 border-t border-[#DDE5D8] pt-6 text-xs text-[#84908B] sm:flex-row">
      <span>© {new Date().getFullYear()} ЭкоЦикл</span>
      <span>Прослеживаемые материалы. Измеримый эффект.</span>
    </div>
  </footer>
);
