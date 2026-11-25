import BrandLogo from "./components/BrandLogo";
import { useState } from "react";
import { useAuth } from "./auth/useAuth";
import { Notice } from "./components/ui";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

const VolunteerLayout = () => {
  const { user, signOut } = useAuth();
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Достаем логин волонтера
  const userLogin = user?.name || user?.username || "Волонтер";
  const initials = userLogin.substring(0, 2).toUpperCase();

  // === ЛОГИКА УРОВНЯ ===
  // 10 часов = 1 уровень
  const totalHours = parseFloat(user?.confirmed_hours || "0");
  const currentLevel = Math.floor(totalHours / 10) + 1;
  const hoursInCurrentLevel = totalHours % 10;
  const progressPercent = (hoursInCurrentLevel / 10) * 100;

  // Состояние для мобильного меню
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Функция выхода (смена пользователя)
  const handleLogout = async () => {
    try {
      await signOut();
      navigate("/login");
    } catch (error) {
      setError(error.message);
    }
  };

  // Классы для активных и неактивных вкладок (для десктопа)
  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-2 py-6 border-b-2 font-medium transition-colors ${
      isActive
        ? "text-blue-600 border-blue-600 dark:text-blue-400 dark:border-blue-400"
        : "text-slate-500 border-transparent hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
    }`;

  // Классы для мобильного меню
  const mobileNavLinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-colors text-left ${
      isActive 
        ? "bg-blue-50 text-blue-600 dark:bg-slate-800 dark:text-blue-400" 
        : "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
    }`;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 font-sans transition-colors">
      {/* ШАПКА (HEADER) */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-20 flex items-center justify-between">
          {/* Логотип */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0 shadow-sm">
              <BrandLogo />
            </div>
            <div className="hidden sm:flex flex-col">
              <span className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
                Цифровой волонтер
              </span>
              <span className="text-sm font-bold tracking-wider text-slate-900 dark:text-white">
                ИАТЭ
              </span>
            </div>
          </div>

          {/* НАВИГАЦИЯ (Desktop) */}
          <nav className="hidden md:flex items-center gap-8 h-full">
            <NavLink to="/dashboard" end className={navLinkClass}>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              Главная
            </NavLink>

            <NavLink to="/dashboard/rewards" className={navLinkClass}>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
              </svg>
              Поощрения
            </NavLink>

            {/* ВКЛАДКА: ЛИДЕРЫ (с иконкой гистограммы) */}
            <NavLink to="/dashboard/leaderboard" className={navLinkClass}>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Лидеры
            </NavLink>

            <NavLink to="/dashboard/profile" className={navLinkClass}>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Мой профиль
            </NavLink>
          </nav>

          {/* Правая часть: баланс + профиль + бургер */}
          <div className="flex items-center gap-3">
            {/* Баланс */}
            <div className="hidden sm:flex items-center gap-2 bg-blue-50 dark:bg-slate-800 px-4 py-2 rounded-full border border-blue-100 dark:border-slate-700">
              <div className="w-6 h-6 rounded-full overflow-hidden flex-shrink-0">
                <img src="/coin.png" alt="Коин" className="w-full h-full object-cover" />
              </div>
              <span className="text-blue-900 dark:text-white font-bold">{user?.balance || 0}</span>
              <span className="text-blue-700 dark:text-slate-400 text-sm">коинов</span>
            </div>

            {/* Профиль (Desktop) */}
            <div className="flex items-center gap-3 md:border-l md:border-slate-200 dark:md:border-slate-700 md:pl-6">
              <div className="relative group cursor-pointer" onClick={() => navigate("/dashboard/profile")}>
                <div className="w-10 h-10 bg-[#1e4b8f] rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0 transition-transform group-hover:scale-105">
                  {initials}
                </div>
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-sm">
                  {currentLevel}
                </div>
              </div>
              
              <div className="hidden md:flex flex-col w-36">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {userLogin}
                  </span>
                  <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-1.5 py-0.5 rounded">
                    Ур. {currentLevel}
                  </span>
                </div>
                
                <div className="flex items-center justify-between mt-0.5">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">Волонтер</span>
                  <button onClick={handleLogout} className="text-[10px] text-blue-600 dark:text-blue-400 hover:underline">
                    сменить
                  </button>
                </div>
                
                <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-1.5 overflow-hidden" title={`${hoursInCurrentLevel} из 10 часов до ${currentLevel + 1} уровня`}>
                  <div
                    className="bg-[#8cd646] h-1.5 rounded-full transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* БУРГЕР-КНОПКА (мобильная) */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              {isMobileMenuOpen ? (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* ВЫПАДАЮЩЕЕ МОБИЛЬНОЕ МЕНЮ */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg absolute w-full left-0">
            <nav className="flex flex-col p-4 gap-1">
              <NavLink to="/dashboard" end onClick={() => setIsMobileMenuOpen(false)} className={mobileNavLinkClass}>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
                Главная
              </NavLink>
              <NavLink to="/dashboard/rewards" onClick={() => setIsMobileMenuOpen(false)} className={mobileNavLinkClass}>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" /></svg>
                Поощрения
              </NavLink>
              
              {/* ВКЛАДКА В МОБИЛЬНОМ МЕНЮ (с иконкой гистограммы) */}
              <NavLink to="/dashboard/leaderboard" onClick={() => setIsMobileMenuOpen(false)} className={mobileNavLinkClass}>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Лидеры
              </NavLink>

              <NavLink to="/dashboard/profile" onClick={() => setIsMobileMenuOpen(false)} className={mobileNavLinkClass}>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                Мой профиль
              </NavLink>

              {/* Информация о пользователе в мобильном меню */}
              <div className="border-t border-slate-100 dark:border-slate-800 mt-3 pt-4 px-4 pb-2">
                <div className="flex items-center gap-4 mb-3">
                  <div className="relative">
                    <div className="w-12 h-12 bg-[#1e4b8f] rounded-full flex items-center justify-center text-white font-bold text-base">
                      {initials}
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-[11px] font-black rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900">
                      {currentLevel}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">{userLogin}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Волонтер · {currentLevel} уровень</div>
                  </div>
                </div>
                
                <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden mb-1">
                  <div
                    className="bg-[#8cd646] h-2 rounded-full"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <div className="flex justify-between items-center mt-2">
                   <span className="text-[10px] text-slate-500 dark:text-slate-400">{hoursInCurrentLevel} / 10 ч. до след. уровня</span>
                   <button onClick={handleLogout} className="text-sm text-blue-600 dark:text-blue-400 hover:underline font-medium">Сменить</button>
                </div>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* ЗДЕСЬ ОТОБРАЖАЕТСЯ КОНТЕНТ СТРАНИЦ */}
      <div className="max-w-7xl mx-auto px-4 pt-4">
        <Notice>{error}</Notice>
      </div>
      <Outlet context={{ userLogin }} />

      {/* Плавающая кнопка помощи */}
      <button className="fixed bottom-6 right-6 w-12 h-12 bg-slate-800 dark:bg-slate-700 text-white rounded-full flex items-center justify-center shadow-xl hover:bg-slate-700 dark:hover:bg-slate-600 transition-colors z-40">
        <span className="font-bold text-xl">?</span>
      </button>
    </div>
  );
};

export default VolunteerLayout;