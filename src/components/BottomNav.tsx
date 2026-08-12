import React from 'react';
import { useApp } from '../context/AppContext';
import { NavigationTab } from '../types';
import { 
  LayoutDashboard, 
  UserCheck, 
  CalendarCheck, 
  Users, 
  BarChart3, 
  ShieldCheck 
} from 'lucide-react';

export const BottomNav: React.FC = () => {
  const { currentTab, setCurrentTab, currentUser, setSelectedMemberId } = useApp();

  const handleTabClick = (tab: NavigationTab) => {
    setSelectedMemberId(null);
    setCurrentTab(tab);
  };

  const navItems: { id: NavigationTab; label: string; icon: React.ReactNode; adminOnly?: boolean }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'leads', label: 'Leads', icon: <UserCheck className="w-5 h-5" /> },
    { id: 'my-work', label: 'My Work', icon: <CalendarCheck className="w-5 h-5" /> },
    { id: 'team', label: 'Team', icon: <Users className="w-5 h-5" /> },
    { id: 'reports', label: 'Reports', icon: <BarChart3 className="w-5 h-5" /> },
  ];

  if (currentUser.role === 'admin') {
    navItems.push({ id: 'admin', label: 'Admin', icon: <ShieldCheck className="w-5 h-5" />, adminOnly: true });
  }

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow-lg px-2 py-1.5 flex items-center justify-around">
      {navItems.map((item) => {
        const isActive = currentTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => handleTabClick(item.id)}
            className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg transition-all ${
              isActive ? 'text-blue-600 font-bold' : 'text-slate-500 font-medium'
            }`}
          >
            <span className={isActive ? 'scale-110 transition-transform' : ''}>{item.icon}</span>
            <span className="text-[10px] mt-0.5 leading-none">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
