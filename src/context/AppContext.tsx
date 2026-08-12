import React, { createContext, useContext, useState, useEffect } from 'react';
import { TeamMember, Lead, ActivityLog, ActivityType, NavigationTab, LeadStatus } from '../types';
import { INITIAL_TEAM_MEMBERS, INITIAL_LEADS, INITIAL_ACTIVITY_LOGS } from '../data/mockData';

export interface ProductivityTimeframeStats {
  leadsWorked: number;
  leadsContacted: number;
  followUpsCompleted: number;
  interestedLeads: number;
  conversions: number;
}

interface AppContextType {
  currentUser: TeamMember;
  setCurrentUser: (user: TeamMember) => void;
  teamMembers: TeamMember[];
  leads: Lead[];
  activityLogs: ActivityLog[];
  currentTab: NavigationTab;
  setCurrentTab: (tab: NavigationTab) => void;
  selectedMemberId: string | null;
  setSelectedMemberId: (id: string | null) => void;
  
  // Actions
  switchUser: (userId: string) => void;
  addTeamMember: (memberData: Omit<TeamMember, 'id' | 'joinedDate' | 'initials'>) => void;
  updateTeamMember: (id: string, updates: Partial<TeamMember>) => void;
  updateMemberTargets: (id: string, targets: { dailyTarget?: number; weeklyTarget?: number; monthlyTarget?: number }) => void;
  removeTeamMember: (id: string) => void;
  addLead: (leadData: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'assignedMemberName'>) => Lead;
  updateLead: (id: string, updates: Partial<Lead>) => void;
  deleteLead: (id: string) => void;
  addLeadActivity: (
    leadId: string,
    type: ActivityType,
    description: string,
    nextFollowUpDate?: string,
    newStatus?: LeadStatus
  ) => void;
  resetAllData: () => void;
  clearDemoData: () => void;
  
  // Metrics & Helpers (All dynamic from leads + activityLogs)
  getMemberStats: (
    memberId: string, 
    timeframe?: 'today' | 'week' | 'month' | 'all' | 'custom',
    customDate?: string
  ) => {
    leadsWorked: number;
    callsAndMessages: number;
    followUpsCompleted: number;
    interestedLeads: number;
    conversions: number;
    conversionRate: number;
    assignedLeadsCount: number;
  };
  getTeamStats: () => {
    totalLeads: number;
    newLeads: number;
    leadsContacted: number;
    followUpsCompleted: number;
    interestedLeads: number;
    convertedLeads: number;
    totalMembers: number;
    teamConversionRate: number;
  };
  getMyWorkStats: (memberId: string) => {
    today: ProductivityTimeframeStats;
    week: ProductivityTimeframeStats;
    month: ProductivityTimeframeStats;
  };
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY_MEMBERS = 'team_lead_tracker_members_v2';
const STORAGE_KEY_LEADS = 'team_lead_tracker_leads_v2';
const STORAGE_KEY_LOGS = 'team_lead_tracker_logs_v2';
const STORAGE_KEY_USER_ID = 'team_lead_tracker_current_user_v2';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_MEMBERS);
    return saved ? JSON.parse(saved) : INITIAL_TEAM_MEMBERS;
  });

  const [leads, setLeads] = useState<Lead[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_LEADS);
    return saved ? JSON.parse(saved) : INITIAL_LEADS;
  });

  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_LOGS);
    return saved ? JSON.parse(saved) : INITIAL_ACTIVITY_LOGS;
  });

  const [currentUser, setCurrentUser] = useState<TeamMember>(() => {
    const savedUserId = localStorage.getItem(STORAGE_KEY_USER_ID);
    if (savedUserId) {
      const found = teamMembers.find((m) => m.id === savedUserId);
      if (found) return found;
    }
    return teamMembers[1] || teamMembers[0]; // Default to Krishna or Admin
  });

  const [currentTab, setCurrentTab] = useState<NavigationTab>('dashboard');
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);

  // Sync state to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_MEMBERS, JSON.stringify(teamMembers));
  }, [teamMembers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_LEADS, JSON.stringify(leads));
  }, [leads]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(activityLogs));
  }, [activityLogs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_USER_ID, currentUser.id);
  }, [currentUser]);

  const switchUser = (userId: string) => {
    const member = teamMembers.find((m) => m.id === userId);
    if (member) {
      setCurrentUser(member);
    }
  };

  const addTeamMember = (memberData: Omit<TeamMember, 'id' | 'joinedDate' | 'initials'>) => {
    const names = memberData.name.trim().split(' ');
    const initials = names.length >= 2 
      ? (names[0][0] + names[names.length - 1][0]).toUpperCase()
      : memberData.name.slice(0, 2).toUpperCase();

    const newMember: TeamMember = {
      ...memberData,
      id: `mem-${Date.now()}`,
      initials,
      joinedDate: new Date().toISOString().split('T')[0],
      status: 'active',
      dailyTarget: memberData.dailyTarget ?? 20,
      weeklyTarget: memberData.weeklyTarget ?? 100,
      monthlyTarget: memberData.monthlyTarget ?? 400,
    };

    setTeamMembers((prev) => [...prev, newMember]);
  };

  const updateTeamMember = (id: string, updates: Partial<TeamMember>) => {
    setTeamMembers((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          let updatedInitials = m.initials;
          if (updates.name && updates.name.trim() !== m.name) {
            const names = updates.name.trim().split(' ');
            updatedInitials = names.length >= 2
              ? (names[0][0] + names[names.length - 1][0]).toUpperCase()
              : updates.name.slice(0, 2).toUpperCase();
          }
          const updated = {
            ...m,
            ...updates,
            initials: updatedInitials,
          };
          if (currentUser.id === id) {
            setCurrentUser(updated);
          }
          return updated;
        }
        return m;
      })
    );
  };

  const updateMemberTargets = (
    id: string, 
    targets: { dailyTarget?: number; weeklyTarget?: number; monthlyTarget?: number }
  ) => {
    updateTeamMember(id, targets);
  };

  const removeTeamMember = (id: string) => {
    const admin = teamMembers.find((m) => m.role === 'admin') || teamMembers[0];
    setLeads((prev) =>
      prev.map((lead) => {
        if (lead.assignedMemberId === id) {
          return {
            ...lead,
            assignedMemberId: admin.id,
            assignedMemberName: admin.name,
            updatedAt: new Date().toISOString(),
          };
        }
        return lead;
      })
    );

    setTeamMembers((prev) => prev.filter((m) => m.id !== id));

    if (currentUser.id === id) {
      setCurrentUser(admin);
    }
  };

  const addLead = (leadData: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'assignedMemberName'>): Lead => {
    const assignedMember = teamMembers.find((m) => m.id === leadData.assignedMemberId) || currentUser;
    const nowISO = new Date().toISOString();
    const todayStr = nowISO.split('T')[0];

    const newLead: Lead = {
      ...leadData,
      id: `lead-${Date.now()}`,
      assignedMemberName: assignedMember.name,
      createdAt: nowISO,
      updatedAt: nowISO,
    };

    setLeads((prev) => [newLead, ...prev]);

    // Add activity log
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      leadId: newLead.id,
      leadName: newLead.name,
      memberId: currentUser.id,
      memberName: currentUser.name,
      actionType: 'Created',
      description: `Added lead from ${newLead.source} and assigned to ${assignedMember.name}`,
      timestamp: nowISO,
      date: todayStr,
    };
    setActivityLogs((prev) => [newLog, ...prev]);

    return newLead;
  };

  const updateLead = (id: string, updates: Partial<Lead>) => {
    setLeads((prev) =>
      prev.map((lead) => {
        if (lead.id === id) {
          let updatedMemberName = lead.assignedMemberName;
          if (updates.assignedMemberId) {
            const member = teamMembers.find((m) => m.id === updates.assignedMemberId);
            if (member) updatedMemberName = member.name;
          }
          return {
            ...lead,
            ...updates,
            assignedMemberName: updatedMemberName,
            updatedAt: new Date().toISOString(),
          };
        }
        return lead;
      })
    );
  };

  const deleteLead = (id: string) => {
    setLeads((prev) => prev.filter((l) => l.id !== id));
    setActivityLogs((prev) => prev.filter((log) => log.leadId !== id));
  };

  const addLeadActivity = (
    leadId: string,
    type: ActivityType,
    description: string,
    nextFollowUpDate?: string,
    newStatus?: LeadStatus
  ) => {
    const lead = leads.find((l) => l.id === leadId);
    if (!lead) return;

    const nowISO = new Date().toISOString();
    const todayStr = nowISO.split('T')[0];

    const leadUpdates: Partial<Lead> = {
      updatedAt: nowISO,
    };

    if (type === 'Call' || type === 'WhatsApp Message' || type === 'Follow-up') {
      leadUpdates.lastContacted = todayStr;
    }

    if (nextFollowUpDate) {
      leadUpdates.followUpDate = nextFollowUpDate;
    }

    if (newStatus) {
      leadUpdates.status = newStatus;
    }

    updateLead(leadId, leadUpdates);

    const newLog: ActivityLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      leadId: lead.id,
      leadName: lead.name,
      memberId: currentUser.id,
      memberName: currentUser.name,
      actionType: type,
      description,
      timestamp: nowISO,
      date: todayStr,
    };

    setActivityLogs((prev) => [newLog, ...prev]);
  };

  const resetAllData = () => {
    setTeamMembers(INITIAL_TEAM_MEMBERS);
    setLeads(INITIAL_LEADS);
    setActivityLogs(INITIAL_ACTIVITY_LOGS);
    setCurrentUser(INITIAL_TEAM_MEMBERS[1]);
    localStorage.removeItem(STORAGE_KEY_MEMBERS);
    localStorage.removeItem(STORAGE_KEY_LEADS);
    localStorage.removeItem(STORAGE_KEY_LOGS);
    localStorage.removeItem(STORAGE_KEY_USER_ID);
  };

  const clearDemoData = () => {
    setLeads([]);
    setActivityLogs([]);
    localStorage.setItem(STORAGE_KEY_LEADS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify([]));
  };

  // Helper: Overall Team Stats (100% derived from actual lead records)
  const getTeamStats = () => {
    const totalLeads = leads.length;
    const newLeads = leads.filter((l) => l.status === 'New').length;
    const leadsContacted = leads.filter((l) => l.status !== 'New').length;
    const followUpsCompleted = activityLogs.filter((a) => a.actionType === 'Follow-up').length;
    const interestedLeads = leads.filter((l) => l.status === 'Interested').length;
    const convertedLeads = leads.filter((l) => l.status === 'Converted').length;
    const totalMembers = teamMembers.filter((m) => m.status === 'active').length;

    const teamConversionRate = leadsContacted > 0 ? Math.round((convertedLeads / leadsContacted) * 100) : 0;

    return {
      totalLeads,
      newLeads,
      leadsContacted,
      followUpsCompleted,
      interestedLeads,
      convertedLeads,
      totalMembers,
      teamConversionRate,
    };
  };

  // Helper: Individual Member Stats (100% derived from actual lead records & logs)
  const getMemberStats = (
    memberId: string, 
    timeframe: 'today' | 'week' | 'month' | 'all' | 'custom' = 'all',
    customDate?: string
  ) => {
    const memberLeads = leads.filter((l) => l.assignedMemberId === memberId);
    
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const sevenDaysAgoStr = new Date(now.getTime() - 7 * 86400000).toISOString().split('T')[0];
    const monthStartStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;

    const memberLogs = activityLogs.filter((a) => {
      if (a.memberId !== memberId) return false;
      if (timeframe === 'today') return a.date === todayStr;
      if (timeframe === 'week') return a.date >= sevenDaysAgoStr;
      if (timeframe === 'month') return a.date >= monthStartStr;
      if (timeframe === 'custom' && customDate) return a.date === customDate;
      return true;
    });

    const callsAndMessages = memberLogs.filter(
      (a) => a.actionType === 'Call' || a.actionType === 'WhatsApp Message'
    ).length;

    const followUpsCompleted = memberLogs.filter((a) => a.actionType === 'Follow-up').length;

    // Filter leads worked in this timeframe
    let leadsWorked = 0;
    let interestedLeads = 0;
    let conversions = 0;

    if (timeframe === 'all') {
      leadsWorked = memberLeads.filter((l) => l.status !== 'New').length;
      interestedLeads = memberLeads.filter((l) => l.status === 'Interested').length;
      conversions = memberLeads.filter((l) => l.status === 'Converted').length;
    } else {
      // Find unique lead IDs worked during this timeframe
      const uniqueLeadIdsInLogs = new Set(memberLogs.map((a) => a.leadId));
      
      const leadsWorkedInLogs = memberLeads.filter((l) => {
        if (uniqueLeadIdsInLogs.has(l.id)) return true;
        if (timeframe === 'today') return l.lastContacted === todayStr || (l.status !== 'New' && l.updatedAt.startsWith(todayStr));
        if (timeframe === 'custom' && customDate) return l.lastContacted === customDate || (l.status !== 'New' && l.updatedAt.startsWith(customDate));
        if (timeframe === 'week') return l.status !== 'New' && l.updatedAt.split('T')[0] >= sevenDaysAgoStr;
        if (timeframe === 'month') return l.status !== 'New' && l.updatedAt.split('T')[0] >= monthStartStr;
        return false;
      });

      leadsWorked = leadsWorkedInLogs.length;

      // Interested/Converted created/updated or currently assigned in period
      interestedLeads = memberLeads.filter((l) => l.status === 'Interested').length;
      conversions = memberLeads.filter((l) => l.status === 'Converted').length;
    }

    const conversionRate = leadsWorked > 0 ? Math.round((conversions / leadsWorked) * 100) : 0;

    return {
      leadsWorked,
      callsAndMessages,
      followUpsCompleted,
      interestedLeads,
      conversions,
      conversionRate,
      assignedLeadsCount: memberLeads.length,
    };
  };

  // Helper: "My Work" Personal Productivity stats for Today, This Week, This Month
  const getMyWorkStats = (memberId: string) => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    
    // Start of current week (Monday or 7 days back)
    const sevenDaysAgoStr = new Date(now.getTime() - 7 * 86400000).toISOString().split('T')[0];
    
    // Start of current month (YYYY-MM-01)
    const monthStartStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;

    const myLeads = leads.filter((l) => l.assignedMemberId === memberId);
    const myLogs = activityLogs.filter((a) => a.memberId === memberId);

    const computeTimeframe = (startDateStr: string, isTodayOnly: boolean): ProductivityTimeframeStats => {
      const logsInPeriod = myLogs.filter((a) => (isTodayOnly ? a.date === startDateStr : a.date >= startDateStr));

      // Leads worked in period
      const uniqueLeadIdsInLogs = new Set(logsInPeriod.map((a) => a.leadId));
      const leadsWorked = myLeads.filter((l) => {
        if (uniqueLeadIdsInLogs.has(l.id)) return true;
        if (isTodayOnly) return l.lastContacted === todayStr || (l.status !== 'New' && l.updatedAt.startsWith(todayStr));
        return l.status !== 'New' && l.updatedAt >= startDateStr;
      }).length;

      const leadsContacted = logsInPeriod.filter(
        (a) => a.actionType === 'Call' || a.actionType === 'WhatsApp Message'
      ).length;

      const followUpsCompleted = logsInPeriod.filter((a) => a.actionType === 'Follow-up').length;

      // Interested & Converted
      const interestedLeads = myLeads.filter((l) => l.status === 'Interested').length;
      const conversions = myLeads.filter((l) => l.status === 'Converted').length;

      return {
        leadsWorked,
        leadsContacted,
        followUpsCompleted,
        interestedLeads,
        conversions,
      };
    };

    return {
      today: computeTimeframe(todayStr, true),
      week: computeTimeframe(sevenDaysAgoStr, false),
      month: computeTimeframe(monthStartStr, false),
    };
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        teamMembers,
        leads,
        activityLogs,
        currentTab,
        setCurrentTab,
        selectedMemberId,
        setSelectedMemberId,
        switchUser,
        addTeamMember,
        updateTeamMember,
        updateMemberTargets,
        removeTeamMember,
        addLead,
        updateLead,
        deleteLead,
        addLeadActivity,
        resetAllData,
        clearDemoData,
        getMemberStats,
        getTeamStats,
        getMyWorkStats,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

