import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Users, Plus, ChevronDown, Check, UserCheck, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  onOpenAddLead: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenAddLead }) => {
  const { currentUser, teamMembers, switchUser } = useApp();
  const [dropdownOpen, setDropdownOpen] = useState(false);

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

        {/* Right side controls: User Switcher & Add Lead */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Add Lead Quick Button */}
          <button
            onClick={onOpenAddLead}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm px-3.5 py-2 rounded-lg transition-colors shadow-xs active:scale-98"
          >
            <Plus className="w-4 h-4" />
            <span>Add Lead</span>
          </button>

          {/* Switch User Dropdown */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200/80 text-slate-800 font-medium text-xs sm:text-sm px-2.5 py-1.5 rounded-lg border border-slate-200 transition-colors"
            >
              <div className="h-6 w-6 rounded-full bg-slate-800 text-white flex items-center justify-center text-xs font-semibold">
                {currentUser.initials}
              </div>
              <span className="hidden md:inline max-w-[120px] truncate">{currentUser.name}</span>
              <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${currentUser.role === 'admin' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-700'}`}>
                {currentUser.role}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
            </button>

            {dropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setDropdownOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                  <div className="px-3 py-1.5 border-b border-slate-100 mb-1">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Switch Active Persona</p>
                    <p className="text-xs text-slate-500">Test as Admin or Team Member</p>
                  </div>

                  <div className="max-h-60 overflow-y-auto">
                    {teamMembers.map((member) => {
                      const isSelected = member.id === currentUser.id;
                      return (
                        <button
                          key={member.id}
                          onClick={() => {
                            switchUser(member.id);
                            setDropdownOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 text-left hover:bg-slate-50 transition-colors ${
                            isSelected ? 'bg-blue-50/70 text-blue-900 font-medium' : 'text-slate-700'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold ${
                                member.role === 'admin' ? 'bg-amber-600 text-white' : 'bg-slate-700 text-white'
                              }`}
                            >
                              {member.initials}
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-slate-900 leading-tight">{member.name}</p>
                              <p className="text-[11px] text-slate-500 capitalize">{member.role}</p>
                            </div>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-blue-600" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
