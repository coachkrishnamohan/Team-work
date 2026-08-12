import React from 'react';
import { useApp } from '../context/AppContext';
import { NavigationTab } from '../types';
import { 
  LayoutDashboard, 
  UserCheck, 
  CalendarCheck, 
  Users, 
  BarChart3, 
  ShieldCheck,
  User
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { currentTab, setCurrentTab, currentUser, selectedMemberId, setSelectedMemberId } = useApp();

  const handleTabChange = (tab: NavigationTab) => {
    if (tab !== 'member-detail') {
      setSelectedMemberId(null);
    }
    setCurrentTab(tab);
  };

  const navItems: { id: NavigationTab; label: string; icon: React.ReactNode; adminOnly?: boolean }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'leads', label: 'Leads', icon: <UserCheck className="w-5 h-5" /> },
    { id: 'my-work', label: 'My Work', icon: <CalendarCheck className="w-5 h-5" /> },
    { id: 'team', label: 'Team', icon: <Users className="w-5 h-5" /> },
    { id: 'reports', label: 'Reports', icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'admin', label: 'Admin Panel', icon: <ShieldCheck className="w-5 h-5" />, adminOnly: true },
  ];

  return (
    <aside className="hidden md:flex flex-col w-60 bg-white border-r border-slate-200 p-4 min-h-[calc(100vh-61px)]">
      <div className="space-y-1">
        {navItems.map((item) => {
          if (item.adminOnly && currentUser.role !== 'admin') return null;

          const isActive = currentTab === item.id && !selectedMemberId;

          return (
            <button
              key={item.id}
              onClick={() => handleTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-blue-50 text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
              }`}
            >
              <span className={isActive ? 'text-blue-600' : 'text-slate-400'}>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* User Context Footer Badge */}
      <div className="mt-auto pt-6 border-t border-slate-100">
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-xs shrink-0">
            {currentUser.initials}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-bold text-slate-900 truncate">{currentUser.name}</p>
            <p className="text-[11px] text-slate-500 capitalize">{currentUser.role} Account</p>
          </div>
        </div>
      </div>
    </aside>
  );
};
