import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const chefbiLogoSvg = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAxMDAgMTAwJz48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9J2dyYWQxJyB4MT0nMCUnIHkxPScwJScgeDI9JzEwMCUnIHkyPScxMDAlJz48c3RvcCBvZmZzZXQ9JzAlJyBzdHlsZT0nc3RvcC1jb2xvcjojM0I4MkY2O3N0b3Atb3BhY2l0eToxJy8+PHN0b3Agb2Zmc2V0PScxMDAlJyBzdHlsZT0nc3RvcC1jb2xvcjojMUU0MEFGO3N0b3Atb3BhY2l0eToxJy8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PHJlY3Qgd2lkdGg9JzEwMCcgaGVpZ2h0PScxMDAnIGZpbGw9J3VybCgjZ3JhZDEpJyByeD0nMjAnLz48cGF0aCBkPSdNIDIwIDcwIEwgMzUgNDUgTCA1MCA1NSBMIDY1IDMwIEwgODAgNTAnIHN0cm9rZT0nd2hpdGUnIGZpbGw9J25vbmUnIHN0cm9rZS1saW5lY2FwPSdyb3VuZCcg c3Ryb2tlLWxpbmVqb2luPSdyb3VuZCcvPjxjaXJjbGUgY3g9JzM1JyBjeT0nNDUnIHI9JzMnIGZpbGw9J3doaXRlJy8+PGNpcmNsZSBjeD0nNTAnIGN5PSI1NSIgcj0iMyIgZmlsbD0id2hpdGUiLz48Y2lyY2xlIGN4PSI2NSIgY3k9IjMwIiByPSIzIiBmaWxsPSJ3aGl0ZSIvPjxjaXJjbGUgY3g9IjgwIiBjeT0iNTAiIHI9IjMiIGZpbGw9IndoaXRlIi8+PC9zdmc+";

export const Header: React.FC = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;

  const handleChangeLanguage = () => {
    const newLang = lang === 'pt' ? 'en' : 'pt';
    i18n.changeLanguage(newLang);
    localStorage.setItem('lang', newLang);
  };

  return (
    <header className="bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 sm:py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 hover:opacity-90 cursor-pointer">
            <img src={chefbiLogoSvg} alt="ChefBI logo" className="w-7 h-7 sm:w-8 sm:h-8" />
            <div className="hidden sm:block">
              <h1 className="text-xl sm:text-2xl font-bold">ChefBI</h1>
              <p className="text-blue-100 text-xs">{t('dashboard.overview')}</p>
            </div>
            <div className="sm:hidden">
              <h1 className="text-lg font-bold">ChefBI</h1>
            </div>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-6 text-xs sm:text-base">
            <Link
              to="/"
              className="transition-colors font-medium px-1 sm:px-2 text-white hover:text-blue-200 cursor-pointer"
            >
              {t('navigation.dashboard')}
            </Link>
            <Link
              to="/sales"
              className="transition-colors font-medium px-1 sm:px-2 text-white hover:text-blue-200 cursor-pointer"
            >
              {t('navigation.sales')}
            </Link>
            <Link
              to="/margin"
              className="transition-colors font-medium px-1 sm:px-2 text-white hover:text-blue-200 cursor-pointer"
            >
              {t('navigation.margin')}
            </Link>
            <Link
              to="/analytics"
              className="transition-colors font-medium px-1 sm:px-2 text-white hover:text-blue-200 cursor-pointer"
            >
              {t('navigation.analytics')}
            </Link>
            <button
              onClick={handleChangeLanguage}
              className="ml-2 px-2 py-1 rounded bg-blue-700 hover:bg-blue-900 text-xs sm:text-sm font-medium border border-blue-900 transition cursor-pointer"
              title={t('common.changeLanguage')}
              type="button"
            >
              {lang === 'pt' ? t('common.english') : t('common.portuguese')}
            </button>
            <div className="text-blue-100 text-xs ml-1 sm:ml-0">v1.0</div>
          </nav>
        </div>
      </div>
    </header>
  );
};
