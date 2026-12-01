
import React from 'react';
import { HeartIcon } from './IconComponents';

interface HeaderProps {
  isLoggedIn: boolean;
  onLogout: () => void;
  onViewChange: (view: 'welcome' | 'applicationSubmitted') => void;
}

const Header: React.FC<HeaderProps> = ({ isLoggedIn, onLogout, onViewChange }) => {
  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-stone-150 sticky top-0 z-50 shadow-sm transition-all duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex justify-between items-center">
        <div 
          className="flex items-center gap-2 sm:gap-3 cursor-pointer select-none active:scale-95 transition-transform" 
          onClick={() => onViewChange(isLoggedIn ? 'applicationSubmitted' : 'welcome')}
        >
          <div className="bg-emerald-50 p-2 rounded-xl border border-emerald-150">
            <HeartIcon className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600 " />
          </div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-emerald-950">
            Zawaj<span className="text-emerald-600 font-medium">Connect</span>
          </h1>
        </div>
        <nav>
          {isLoggedIn ? (
            <button
              onClick={onLogout}
              className="bg-stone-100 hover:bg-stone-200 active:scale-95 text-stone-700 font-semibold text-sm py-2 px-3.5 sm:px-4 rounded-xl border border-stone-200 transition-all duration-200 shadow-xs"
            >
              Sign out
            </button>
          ) : (
            <button 
              onClick={() => onViewChange('welcome')}
              className="text-emerald-700 hover:text-emerald-950 hover:bg-emerald-50/50 font-semibold text-sm py-2 px-3.5 rounded-xl transition-all duration-200 active:bg-emerald-50"
            >
              Home
            </button>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
