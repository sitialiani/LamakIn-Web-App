import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Activity, BookOpen, Home, User } from 'lucide-react';

export default function Navbar() {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 transition-all duration-300">
      <div className="w-full px-6 lg:px-12">
        <div className="flex justify-between h-20 items-center">
          <div className="flex">
            <Link to="/" className="flex-shrink-0 flex items-center group">
              <div className="bg-primary/20 p-2 rounded-xl group-hover:bg-primary/30 transition-colors">
                <Activity className="h-7 w-7 text-yellow-600" />
              </div>
              <span className="ml-3 text-2xl font-black tracking-tight text-gray-900">LamakIn</span>
            </Link>
          </div>
          
          <div className="flex space-x-2 items-center">
            <NavLink to="/" icon={<Home className="h-5 w-5" />} label="Beranda" active={isActive('/')} />
            <NavLink to="/library" icon={<BookOpen className="h-5 w-5" />} label="Koleksi" active={isActive('/library')} />
            <NavLink to="/profile" icon={<User className="h-5 w-5" />} label="Profil" active={isActive('/profile')} />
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
      className={`flex items-center px-4 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 ${
        active 
        ? 'text-yellow-800 bg-primary shadow-sm' 
        : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
      }`}
    >
      {icon}
      <span className="hidden sm:inline ml-2">{label}</span>
    </Link>
  );
}
