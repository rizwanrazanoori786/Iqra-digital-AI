
import React, { useState, useEffect } from 'react';
import { Sidebar, BottomNav } from './Navigation';
import { Search, Sun, Moon, User, Menu, X, Globe, ArrowLeft, ChevronDown } from 'lucide-react';
import { APP_NAME, LANGUAGES, APP_LOGO } from '../constants';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';

interface LayoutProps {
  children: React.ReactNode;
  showSidebar?: boolean;
}

const Header: React.FC<{ toggleSidebar: () => void, isDark: boolean, toggleTheme: () => void }> = ({ toggleSidebar, isDark, toggleTheme }) => {
  const [langOpen, setLangOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const currentLangObj = LANGUAGES.find(l => l.code === language) || LANGUAGES[0];
  const isHome = location.pathname === '/';

  const handleBack = () => {
    // Robust Back Navigation Logic:
    // We check the history state index. If it is greater than 0, it means we have 
    // internal history steps to go back to. If it is 0, we are at the entry point 
    // of the session, so we fallback to Home to avoid exiting the PWA context.
    
    // Check if there is history state from React Router (which tracks index 'idx')
    const hasHistory = window.history.state && typeof window.history.state.idx === 'number' && window.history.state.idx > 0;

    if (hasHistory) {
       navigate(-1);
    } else {
       navigate('/', { replace: true });
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-white/95 dark:bg-dark-950/95 backdrop-blur-xl border-b border-gray-200 dark:border-white/5 flex items-center justify-between px-4 md:px-6 z-30 transition-all shadow-sm">
      <div className="flex items-center gap-2 md:gap-3">
        
        {/* MENU BUTTON (Restored on all pages) */}
        <button 
          onClick={toggleSidebar} 
          className="p-2 -ml-2 text-slate-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl transition-colors active:scale-95"
          aria-label="Open Menu"
        >
          <Menu size={28} strokeWidth={2.5} />
        </button>

        {/* BACK BUTTON (Only on sub-pages, next to Menu) */}
        {!isHome && (
           <button 
             onClick={handleBack} 
             className="p-2 text-slate-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl transition-colors active:scale-95 flex items-center gap-2 group"
             aria-label={t('back')}
           >
             <ArrowLeft size={24} strokeWidth={2.5} className="group-hover:-translate-x-1 transition-transform" />
           </button>
        )}

        {/* HEADER LOGO - BRAND IMAGE */}
        <div className="flex items-center gap-2 ml-1">
           <div className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center relative hover:scale-110 transition-transform duration-300">
             <div className="absolute inset-0 bg-emerald-500/20 blur-lg rounded-full"></div>
             <img src={APP_LOGO} alt="Iqra AI" className="w-full h-full object-contain relative z-10" />
           </div>
           <span className="font-bold text-lg text-slate-900 dark:text-white tracking-tight hidden xs:block">{APP_NAME}</span>
        </div>
      </div>
      
      {/* Search Bar - Desktop */}
      <div className="hidden md:flex flex-1 max-w-xl mx-auto relative ml-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
        <input 
          type="text" 
          placeholder={t('search_placeholder')}
          className="w-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-full py-2 pl-10 pr-4 text-sm text-slate-800 dark:text-white focus:outline-none focus:border-emerald-500/50 transition-all"
        />
      </div>

      <div className="flex items-center gap-2 sm:gap-3 ml-auto">
        
        {/* ROBUST LANGUAGE SELECTOR */}
        <div className="relative">
          <button 
            onClick={() => setLangOpen(!langOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs font-medium text-slate-700 dark:text-gray-300 hover:border-emerald-500/50 transition-all active:scale-95"
          >
            <Globe size={16} className="text-emerald-500" />
            <span className="hidden sm:inline font-bold">{currentLangObj.code.toUpperCase()}</span>
            <ChevronDown size={12} className={`transition-transform duration-200 ${langOpen ? 'rotate-180' : ''}`}/>
          </button>
          
          {langOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setLangOpen(false)}></div>
              <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-dark-900 border border-gray-200 dark:border-white/10 rounded-xl shadow-2xl z-20 py-2 overflow-hidden animate-in fade-in zoom-in-95 duration-200 max-h-[80vh] overflow-y-auto">
                <div className="px-4 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider bg-gray-50 dark:bg-white/5 mb-1">Select Language</div>
                {LANGUAGES.map(lang => (
                  <button 
                    key={lang.code}
                    onClick={() => { setLanguage(lang.code); setLangOpen(false); }}
                    className={`w-full text-left px-4 py-3 text-sm flex items-center justify-between hover:bg-gray-50 dark:hover:bg-white/5 ${language === lang.code ? 'text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50/50 dark:bg-emerald-500/10' : 'text-slate-700 dark:text-gray-300'}`}
                  >
                    <span>{lang.native}</span>
                    <span className="text-xs text-gray-400 uppercase">{lang.code}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Theme Toggle */}
        <button 
          onClick={toggleTheme}
          className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors"
          title={t('dark_mode')}
        >
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <Link to="/profile" className="w-9 h-9 rounded-full bg-gradient-to-tr from-emerald-500 to-emerald-700 p-[2px] cursor-pointer hover:scale-105 transition-transform">
          <div className="w-full h-full rounded-full bg-white dark:bg-dark-900 flex items-center justify-center">
            <User size={18} className="text-emerald-500" />
          </div>
        </Link>
      </div>
    </header>
  );
};

const Footer: React.FC = () => {
  const { t } = useLanguage();
  return (
    <footer className="hidden md:block bg-white dark:bg-dark-950 border-t border-gray-200 dark:border-white/5 py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-4 gap-8 text-sm">
        <div>
          <h4 className="font-bold text-slate-900 dark:text-white mb-4">{APP_NAME}</h4>
          <p className="text-gray-500 dark:text-gray-400 leading-relaxed">
            {t('welcome_desc')}
          </p>
        </div>
        <div>
          <h4 className="font-bold text-slate-900 dark:text-white mb-4">{t('menu_system')}</h4>
          <ul className="space-y-2 text-gray-500 dark:text-gray-400">
            <li className="hover:text-emerald-500 cursor-pointer">{t('upgrade_plan')}</li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-slate-900 dark:text-white mb-4">{t('legal')}</h4>
          <ul className="space-y-2 text-gray-500 dark:text-gray-400">
            <li><Link to="/legal" className="hover:text-emerald-500">{t('legal')}</Link></li>
            <li><Link to="/faq" className="hover:text-emerald-500">FAQ & Support</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-200 dark:border-white/5 mt-8 pt-6 text-center text-gray-500 text-xs">
        &copy; {new Date().getFullYear()} {APP_NAME}. All rights reserved.
      </div>
    </footer>
  );
};

export const Layout: React.FC<LayoutProps> = ({ children, showSidebar = true }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const location = useLocation();

  // Close sidebar when route changes
  useEffect(() => {
    setSidebarOpen(false);
  }, [location]);

  // Initialize theme
  useEffect(() => {
    if (document.documentElement.classList.contains('dark')) {
      setIsDark(true);
    } else {
      setIsDark(false);
    }
  }, []);

  const toggleTheme = () => {
    if (isDark) {
      document.documentElement.classList.remove('dark');
      setIsDark(false);
    } else {
      document.documentElement.classList.add('dark');
      setIsDark(true);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-950 transition-colors duration-300">
      
      {/* SIDEBAR & OVERLAY */}
      {showSidebar && (
        <>
          <div 
            className={`fixed inset-0 bg-black/60 z-40 backdrop-blur-sm transition-opacity duration-300 ${
              sidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
            }`}
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          
          <div 
            className={`fixed inset-y-0 left-0 w-72 bg-white dark:bg-dark-950 border-r border-gray-200 dark:border-white/5 z-50 transform transition-transform duration-300 ease-in-out ${
              sidebarOpen ? 'translate-x-0' : '-translate-x-full'
            } shadow-2xl`}
          >
            <div className="absolute right-3 top-3">
               <button 
                onClick={() => setSidebarOpen(false)} 
                className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors"
                aria-label="Close Menu"
               >
                 <X size={24} />
               </button>
            </div>
            <Sidebar onClose={() => setSidebarOpen(false)} />
          </div>
        </>
      )}
      
      {/* MAIN CONTENT AREA */}
      <div className="flex flex-col min-h-screen w-full">
        <Header 
          toggleSidebar={() => setSidebarOpen(true)} 
          isDark={isDark} 
          toggleTheme={toggleTheme} 
        />
        <main className="flex-1 pt-20 pb-24 md:pb-0 px-4 md:px-8 relative animate-in fade-in duration-500">
          {children}
        </main>
        <Footer />
      </div>
      
      {/* MOBILE BOTTOM NAV */}
      <BottomNav />
    </div>
  );
};
