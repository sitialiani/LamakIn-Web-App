import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, BookOpen, User } from 'lucide-react';
import { useTranslation } from '../hooks/useTranslation';

export default function BottomNav() {
  const location = useLocation();
  const { t } = useTranslation();
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] pb-safe">
      <div className="flex justify-around items-center h-16 px-2">
        <NavItem to="/" icon={<Home className="h-6 w-6" />} label={t('nav_home')} active={isActive('/')} />
        <NavItem to="/library" icon={<BookOpen className="h-6 w-6" />} label={t('nav_library')} active={isActive('/library')} />
        <NavItem to="/profile" icon={<User className="h-6 w-6" />} label={t('nav_profile')} active={isActive('/profile')} />
      </div>
    </nav>
  );
}

function NavItem({ to, icon, label, active }) {
  return (
    <Link 
      to={to} 
      className={`flex flex-col items-center justify-center w-full h-full transition-all duration-200 ${
        active ? 'text-yellow-700' : 'text-gray-400 hover:text-gray-600'
      }`}
    >
      <div className={`transition-all duration-300 ${active ? 'bg-primary/30 p-1.5 rounded-xl transform -translate-y-1' : 'p-1.5'}`}>
        {icon}
      </div>
      <span className={`text-[11px] font-bold mt-0.5 transition-all duration-300 ${active ? 'opacity-100' : 'opacity-70'}`}>
        {label}
      </span>
    </Link>
  );
}
