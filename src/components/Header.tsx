import React from 'react';
import { useApp } from '../context/AppContext';
import { Plus, LogOut, User } from 'lucide-react';

interface HeaderProps {
  onOpenAddLead: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenAddLead }) => {
  const { currentUser, logout } = useApp();

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3 md:px-6">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs font-bold text-lg">
            TL
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 leading-tight">Team Lead Tracker</h1>
            <p className="text-xs text-slate-500 hidden sm:block">Simple Lead & Team Performance System</p>
          </div>
        </div>

        {/* Right side controls: Logged In User Profile & Logout */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Add Lead Quick Button */}
          <button
            onClick={onOpenAddLead}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm px-3.5 py-2 rounded-lg transition-colors shadow-xs active:scale-98"
          >
            <Plus className="w-4 h-4" />
            <span>Add Lead</span>
          </button>

          {/* User Badge */}
          <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
            <div className="h-6 w-6 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-bold">
              {currentUser.initials}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-bold text-slate-900 leading-tight max-w-[120px] truncate">{currentUser.name}</p>
            </div>
            <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${currentUser.role === 'admin' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-700'}`}>
              {currentUser.role}
            </span>
          </div>

          {/* Logout Button */}
          <button
            onClick={logout}
            className="flex items-center gap-1 bg-slate-100 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-slate-600 font-bold text-xs px-2.5 py-2 rounded-lg border border-slate-200 transition-colors"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden md:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
};
