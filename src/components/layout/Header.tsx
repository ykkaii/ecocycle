import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Plus, X, Shield } from 'lucide-react';
import { LogoMark } from '../ui/LogoMark';
import { useAuth } from '../../context/AuthContext';
import { canSeeOrders, canSellRaw, canSellProducts } from '../../lib/roles';

export const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const publicLinks = [
    { to: '/catalog/raw', label: 'Сырьё' },
    { to: '/catalog/products', label: 'Продукция' },
    { to: '/recycling', label: 'Сеть переработки' },
    { to: '/premium', label: 'Подписки' },
  ];

  const authLinks =
    user && canSeeOrders(profile?.role)
      ? [
          { to: '/orders', label: 'Заказы' },
          { to: '/tracking', label: 'Доставка' },
        ]
      : [];

  const navLinks = [
    ...publicLinks,
    ...authLinks,
    ...(profile?.role === 'recycler' ? [{ to: '/recycler', label: 'Управление переработкой' }] : []),
    ...(profile?.role === 'admin' ? [{ to: '/admin', label: 'Админка' }] : []),
  ];

  const handleSignOut = async () => {
    await signOut();
    setMenuOpen(false);
    navigate('/');
  };

  const closeMenu = () => setMenuOpen(false);
  const isActive = (to: string) => location.pathname.startsWith(to);

  return (
    <header
      className={`${location.pathname === '/' ? 'absolute inset-x-0 top-0' : 'sticky top-0'} z-50 bg-transparent px-3 pt-3 transition-all duration-300 sm:px-5`}
    >
      <div className="ecocycle-nav mx-auto flex h-[64px] max-w-[1480px] items-center justify-between rounded-[22px] border border-white/85 bg-white/78 px-4 shadow-[0_12px_32px_rgba(47,59,35,.08)] backdrop-blur-2xl sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 text-[#173F35]" onClick={closeMenu}>
          <span className="grid size-11 shrink-0 place-items-center">
            <LogoMark className="w-11 h-11 object-contain" />
          </span>
          <span className="text-[22px] font-extrabold tracking-[-0.035em]">ЭкоЦикл</span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`text-[13px] font-semibold transition-colors hover:text-[#788B4A] ${
                isActive(link.to) ? 'text-[#788B4A]' : 'text-[#173F35]'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <>
              <Link
                to="/profile"
                className="flex h-10 items-center gap-2 rounded-full border border-white/90 bg-white/68 pl-1.5 pr-4 text-sm font-semibold text-[#173F35] backdrop-blur-xl"
              >
                <span className="grid size-8 place-items-center rounded-full bg-[#A9C66A] text-xs font-bold">
                  {(profile?.name || 'U').slice(0, 1).toUpperCase()}
                </span>
                {profile?.name?.split(' ')[0] || 'Профиль'}
              </Link>
              {(canSellRaw(profile?.role) || canSellProducts(profile?.role)) && (
                <Link
                  to="/add"
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-[#43522D] bg-[#4F6035] px-5 text-sm font-bold text-white shadow-[0_8px_22px_rgba(54,69,34,.20)] transition-colors hover:bg-[#3F5029]"
                >
                  <Plus size={17} />
                  Разместить
                </Link>
              )}
              {profile?.role === 'admin' && (
                <Link
                  to="/admin"
                  className="grid size-10 place-items-center rounded-full text-[#173F35] hover:bg-white/70"
                >
                  <Shield size={18} />
                </Link>
              )}
              <button
                type="button"
                onClick={handleSignOut}
                className="grid size-10 place-items-center rounded-full text-[#65756F] hover:bg-white/70"
                aria-label="Выйти"
              >
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3 py-2 text-sm font-semibold text-[#173F35] hover:text-[#788B4A]"
              >
                Войти
              </Link>
              <Link
                to="/add"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-[#43522D] bg-[#4F6035] px-5 text-sm font-bold text-white shadow-[0_8px_22px_rgba(54,69,34,.20)] transition-colors hover:bg-[#3F5029]"
              >
                <Plus size={17} />
                Разместить
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="grid size-11 place-items-center text-[#173F35] lg:hidden"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Меню"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {menuOpen && (
        <div className="ecocycle-mobile-menu mx-auto mt-2 max-w-[1500px] rounded-[22px] border border-white/80 bg-white/90 p-5 shadow-xl backdrop-blur-2xl lg:hidden">
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={closeMenu}
                className="rounded-xl px-3 py-3 text-left font-semibold text-[#173F35] hover:bg-white"
              >
                {link.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link
                  to="/profile"
                  onClick={closeMenu}
                  className="rounded-xl px-3 py-3 text-left font-semibold text-[#173F35] hover:bg-white"
                >
                  Профиль
                </Link>
                <Link
                  to="/add"
                  onClick={closeMenu}
                  className="mt-2 inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#43522D] bg-[#4F6035] text-sm font-bold text-white shadow-[0_8px_22px_rgba(54,69,34,.20)]"
                >
                  <Plus size={17} /> Разместить
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="mt-1 rounded-xl px-3 py-3 text-left font-semibold text-[#65756F]"
                >
                  Выйти
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="rounded-xl px-3 py-3 text-left font-semibold text-[#173F35] hover:bg-white"
                >
                  Войти
                </Link>
                <Link
                  to="/add"
                  onClick={closeMenu}
                  className="mt-2 inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#43522D] bg-[#4F6035] text-sm font-bold text-white shadow-[0_8px_22px_rgba(54,69,34,.20)]"
                >
                  <Plus size={17} /> Разместить
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};
