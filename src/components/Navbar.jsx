import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Activity, BookOpen, Home, User, LogOut } from 'lucide-react';
import { useGlobalContext } from '../context/GlobalContext';
import { useTranslation } from '../hooks/useTranslation';

export default function Navbar() {
  const location = useLocation();
  const { userProfile, logout } = useGlobalContext();
  const { t, translateData } = useTranslation();
  
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100 transition-all duration-300 shadow-sm">
      <div className="w-full px-4 md:px-8 lg:px-12 max-w-7xl mx-auto">
        <div className="flex justify-between h-20 items-center">
          <div className="flex">
            <Link 
              to="/" 
              onClick={(e) => {
                if (isActive('/')) {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                } else {
                  window.scrollTo(0, 0);
                }
              }}
              className="flex-shrink-0 flex items-center group"
            >
              <div className="bg-primary p-2.5 rounded-xl group-hover:bg-primary-hover shadow-sm transition-all transform group-hover:scale-105">
                <Activity className="h-6 w-6 text-yellow-900" />
              </div>
              <span className="ml-3 text-2xl font-black tracking-tight text-gray-900">LamakIn</span>
            </Link>
          </div>
          
          {/* Navigasi Desktop (Disembunyikan di Mobile) */}
          <div className="hidden md:flex space-x-2 items-center">
            <NavLink to="/" icon={<Home className="h-5 w-5" />} label={t('nav_home')} active={isActive('/')} />
            <NavLink to="/library" icon={<BookOpen className="h-5 w-5" />} label={t('nav_library')} active={isActive('/library')} />
            
            {userProfile && (
              <div className="flex items-center gap-3 border-l border-gray-200 pl-4 ml-2">
                <div className="flex flex-col text-right mr-1">
                  <span className="text-sm font-bold text-gray-900">{userProfile.name}</span>
                  {userProfile.condition && userProfile.condition !== "Tidak Ada" && userProfile.condition.toLowerCase() !== "none" && (
                    <span className="text-[10px] font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded-full mt-0.5 inline-block w-max ml-auto">
                      {(() => {
                        const conditions = userProfile.condition.split(',').map(c => c.trim());
                        const firstTranslated = translateData(conditions[0]);
                        return conditions.length > 1 ? `${firstTranslated} +${conditions.length - 1}` : firstTranslated;
                      })()}
                    </span>
                  )}
                </div>
                <Link to="/profile" className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-100 to-orange-100 shadow-sm flex items-center justify-center text-yellow-600 border border-yellow-200 hover:ring-2 hover:ring-yellow-400 hover:scale-105 transition-all">
                  <User className="w-5 h-5" />
                </Link>
                <button onClick={logout} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all" title={t('btn_logout')}>
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

function NavLink({ to, icon, label, active }) {
  return (
    <Link 
      to={to} 
      className={`flex items-center px-5 py-2.5 rounded-xl text-base font-bold transition-all duration-200 ${
        active 
        ? 'text-yellow-900 bg-primary shadow-sm transform -translate-y-0.5' 
        : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
      }`}
    >
      {icon}
      <span className="ml-2.5">{label}</span>
    </Link>
  );
}
