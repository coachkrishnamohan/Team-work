import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { BottomNav } from './components/BottomNav';
import { DashboardView } from './components/DashboardView';
import { LeadsView } from './components/LeadsView';
import { MyWorkView } from './components/MyWorkView';
import { TeamView } from './components/TeamView';
import { ReportsView } from './components/ReportsView';
import { AdminPanelView } from './components/AdminPanelView';
import { MemberPerformanceView } from './components/MemberPerformanceView';
import { AddLeadModal } from './components/AddLeadModal';
import { AddMemberModal } from './components/AddMemberModal';

const AppContent: React.FC = () => {
  const { currentTab, selectedMemberId, currentUser } = useApp();
  const [isAddLeadOpen, setIsAddLeadOpen] = useState(false);
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);

  const renderActiveView = () => {
    if (selectedMemberId) {
      return <MemberPerformanceView memberId={selectedMemberId} />;
    }

    switch (currentTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'leads':
        return <LeadsView onOpenAddLead={() => setIsAddLeadOpen(true)} />;
      case 'my-work':
        return <MyWorkView />;
      case 'team':
        return <TeamView onOpenAddMember={() => setIsAddMemberOpen(true)} />;
      case 'reports':
        return <ReportsView />;
      case 'admin':
        if (currentUser.role !== 'admin') {
          return <DashboardView />;
        }
        return (
          <AdminPanelView
            onOpenAddMember={() => setIsAddMemberOpen(true)}
            onOpenAddLead={() => setIsAddLeadOpen(true)}
          />
        );
      case 'member-detail':
        return selectedMemberId ? <MemberPerformanceView memberId={selectedMemberId} /> : <TeamView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased flex flex-col">
      {/* Header */}
      <Header onOpenAddLead={() => setIsAddLeadOpen(true)} />

      {/* Main Body with Sidebar + Content */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar />

        <main className="flex-1 p-4 md:p-6 pb-20 md:pb-6 overflow-y-auto">
          {renderActiveView()}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <BottomNav />

      {/* Modals */}
      <AddLeadModal isOpen={isAddLeadOpen} onClose={() => setIsAddLeadOpen(false)} />
      <AddMemberModal isOpen={isAddMemberOpen} onClose={() => setIsAddMemberOpen(false)} />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
