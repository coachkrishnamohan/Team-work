import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  signOut, 
  User as FirebaseUser 
} from 'firebase/auth';
import { 
  collection, 
  doc, 
  getDoc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  where,
  getDocs
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { TeamMember, Lead, ActivityLog, ActivityType, NavigationTab, LeadStatus } from '../types';

export interface ProductivityTimeframeStats {
  leadsWorked: number;
  leadsContacted: number;
  followUpsCompleted: number;
  interestedLeads: number;
  conversions: number;
}

interface AppContextType {
  currentUser: TeamMember | null;
  authLoading: boolean;
  teamMembers: TeamMember[];
  leads: Lead[];
  activityLogs: ActivityLog[];
  currentTab: NavigationTab;
  setCurrentTab: (tab: NavigationTab) => void;
  selectedMemberId: string | null;
  setSelectedMemberId: (id: string | null) => void;
  
  // Actions
  logout: () => Promise<void>;
  addTeamMember: (memberData: Omit<TeamMember, 'id' | 'joinedDate' | 'initials'>) => Promise<void>;
  updateTeamMember: (id: string, updates: Partial<TeamMember>) => Promise<void>;
  updateMemberTargets: (id: string, targets: { dailyTarget?: number; weeklyTarget?: number; monthlyTarget?: number }) => Promise<void>;
  removeTeamMember: (id: string) => Promise<void>;
  addLead: (leadData: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'assignedMemberName'>) => Promise<Lead>;
  updateLead: (id: string, updates: Partial<Lead>) => Promise<void>;
  deleteLead: (id: string) => Promise<void>;
  addLeadActivity: (
    leadId: string,
    type: ActivityType,
    description: string,
    nextFollowUpDate?: string,
    newStatus?: LeadStatus
  ) => Promise<void>;
  clearDemoData: () => Promise<void>;
  resetAllData: () => Promise<void>;
  
  // Metrics & Helpers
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

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [currentUser, setCurrentUser] = useState<TeamMember | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);

  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);

  const [currentTab, setCurrentTab] = useState<NavigationTab>('dashboard');
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);

  // 1. Auth Listener - Wait for Firestore user document to load before resolving role
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        setAuthLoading(true);
        try {
          const userDocRef = doc(db, 'users', user.uid);
          const userSnap = await getDoc(userDocRef);
          
          let userData: any = null;
          let docId = user.uid;

          if (userSnap.exists()) {
            userData = userSnap.data();
            docId = userSnap.id;
          } else {
            // Check if there is an existing user document matching by email (in case created with custom ID)
            const q = query(collection(db, 'users'), where('email', '==', user.email));
            const querySnap = await getDocs(q);
            
            if (!querySnap.empty) {
              const matchedDoc = querySnap.docs[0];
              const existingData = matchedDoc.data();
              userData = {
                ...existingData,
                id: user.uid,
                uid: user.uid,
              };
              docId = user.uid;
              // Ensure the Firestore user document exists at /users/{currentUser.uid} with matching ID
              await setDoc(userDocRef, userData);
            } else {
              // Create new member profile if no document exists in Firestore
              const names = (user.email || 'User').split('@')[0].split('.');
              const nameStr = names.map(n => n.charAt(0).toUpperCase() + n.slice(1)).join(' ');
              const initials = nameStr.slice(0, 2).toUpperCase();

              userData = {
                id: user.uid,
                uid: user.uid,
                name: nameStr,
                email: user.email || '',
                phone: '+91 98765 00000',
                role: 'member',
                status: 'active',
                initials,
                joinedDate: new Date().toISOString().split('T')[0],
                dailyTarget: 20,
                weeklyTarget: 100,
                monthlyTarget: 400,
                createdAt: new Date().toISOString(),
              };

              await setDoc(userDocRef, userData);
              docId = user.uid;
            }
          }

          // Exact role resolution from Firestore document data
          const rawRole = String(userData?.role || '').toLowerCase().trim();
          const resolvedRole: 'admin' | 'member' = rawRole === 'admin' ? 'admin' : 'member';

          // Debugging console logs as required
          console.log('currentUser.uid:', user.uid);
          console.log('Firestore user document ID:', docId);
          console.log('Firestore user document data:', userData);
          console.log('resolved role:', resolvedRole);

          const finalUser: TeamMember = {
            id: user.uid,
            name: userData.name || (user.email || 'User').split('@')[0],
            email: userData.email || user.email || '',
            phone: userData.phone || '+91 98765 00000',
            role: resolvedRole,
            status: userData.status || 'active',
            initials: userData.initials || (userData.name ? userData.name.slice(0, 2).toUpperCase() : 'U'),
            joinedDate: userData.joinedDate || new Date().toISOString().split('T')[0],
            dailyTarget: userData.dailyTarget ?? 20,
            weeklyTarget: userData.weeklyTarget ?? 100,
            monthlyTarget: userData.monthlyTarget ?? 400,
          };

          setCurrentUser(finalUser);
        } catch (err) {
          console.error('Error fetching user profile from Firestore:', err);
        }
      } else {
        setCurrentUser(null);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // 2. Real-time Listeners for Users, Leads, Activities
  useEffect(() => {
    if (!currentUser) {
      setTeamMembers([]);
      setLeads([]);
      setActivityLogs([]);
      return;
    }

    // Subscribe to Team Members (Users collection)
    const usersUnsub = onSnapshot(collection(db, 'users'), (snapshot) => {
      const members = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as TeamMember[];
      setTeamMembers(members);

      // Keep current user updated if changed in Firestore in real time
      const updatedSelf = members.find((m) => m.id === currentUser.id || m.email === currentUser.email);
      if (updatedSelf) {
        const rawRole = String(updatedSelf.role || '').toLowerCase().trim();
        const resolvedRole: 'admin' | 'member' = rawRole === 'admin' ? 'admin' : 'member';
        
        if (updatedSelf.role !== currentUser.role || updatedSelf.name !== currentUser.name) {
          console.log('currentUser.uid:', currentUser.id);
          console.log('Firestore user document ID:', updatedSelf.id);
          console.log('Firestore user document data:', updatedSelf);
          console.log('resolved role:', resolvedRole);

          setCurrentUser({
            ...updatedSelf,
            id: currentUser.id,
            role: resolvedRole,
          });
        }
      }
    }, (err) => console.error('Error listening to users:', err));

    // Subscribe to Leads (Query based on Role for Firestore Security Rule compliance)
    let leadsQuery = collection(db, 'leads') as any;
    if (currentUser.role !== 'admin') {
      leadsQuery = query(collection(db, 'leads'), where('assignedMemberId', '==', currentUser.id));
    }

    const leadsUnsub = onSnapshot(leadsQuery, (snapshot: any) => {
      const leadList = snapshot.docs.map((doc: any) => ({
        id: doc.id,
        ...doc.data(),
      })) as Lead[];

      // Sort newest first
      leadList.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      setLeads(leadList);
    }, (err: any) => console.error('Error listening to leads:', err));

    // Subscribe to Activities
    const activitiesUnsub = onSnapshot(collection(db, 'activities'), (snapshot) => {
      const logList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as ActivityLog[];

      // Sort newest first
      logList.sort((a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime());
      setActivityLogs(logList);
    }, (err) => console.error('Error listening to activities:', err));

    return () => {
      usersUnsub();
      leadsUnsub();
      activitiesUnsub();
    };
  }, [currentUser?.id, currentUser?.role]);

  // Actions
  const logout = async () => {
    await signOut(auth);
    setCurrentUser(null);
  };

  const addTeamMember = async (memberData: Omit<TeamMember, 'id' | 'joinedDate' | 'initials'>) => {
    const names = memberData.name.trim().split(' ');
    const initials = names.length >= 2 
      ? (names[0][0] + names[names.length - 1][0]).toUpperCase()
      : memberData.name.slice(0, 2).toUpperCase();

    const newId = `mem-${Date.now()}`;
    const newMember: TeamMember = {
      ...memberData,
      id: newId,
      initials,
      joinedDate: new Date().toISOString().split('T')[0],
      status: 'active',
      dailyTarget: memberData.dailyTarget ?? 20,
      weeklyTarget: memberData.weeklyTarget ?? 100,
      monthlyTarget: memberData.monthlyTarget ?? 400,
    };

    await setDoc(doc(db, 'users', newId), newMember);
  };

  const updateTeamMember = async (id: string, updates: Partial<TeamMember>) => {
    let updatedInitials = updates.initials;
    if (updates.name) {
      const names = updates.name.trim().split(' ');
      updatedInitials = names.length >= 2
        ? (names[0][0] + names[names.length - 1][0]).toUpperCase()
        : updates.name.slice(0, 2).toUpperCase();
    }

    const payload: any = { ...updates };
    if (updatedInitials) payload.initials = updatedInitials;

    await updateDoc(doc(db, 'users', id), payload);
  };

  const updateMemberTargets = async (
    id: string, 
    targets: { dailyTarget?: number; weeklyTarget?: number; monthlyTarget?: number }
  ) => {
    await updateTeamMember(id, targets);
  };

  const removeTeamMember = async (id: string) => {
    const admin = teamMembers.find((m) => m.role === 'admin') || currentUser;
    if (admin) {
      // Reassign member's leads to admin
      const memberLeads = leads.filter((l) => l.assignedMemberId === id);
      for (const lead of memberLeads) {
        await updateDoc(doc(db, 'leads', lead.id), {
          assignedMemberId: admin.id,
          assignedMemberName: admin.name,
          updatedAt: new Date().toISOString(),
        });
      }
    }

    // Set member inactive
    await updateDoc(doc(db, 'users', id), { status: 'inactive' });
  };

  const addLead = async (leadData: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'assignedMemberName'>): Promise<Lead> => {
    const assignedMember = teamMembers.find((m) => m.id === leadData.assignedMemberId) || currentUser;
    const nowISO = new Date().toISOString();
    const todayStr = nowISO.split('T')[0];

    const newLeadDoc = {
      ...leadData,
      assignedMemberName: assignedMember ? assignedMember.name : 'Unassigned',
      createdBy: currentUser ? currentUser.id : 'system',
      createdAt: nowISO,
      updatedAt: nowISO,
    };

    const docRef = await addDoc(collection(db, 'leads'), newLeadDoc);
    const createdLead: Lead = { id: docRef.id, ...newLeadDoc };

    // Log Creation Activity
    await addDoc(collection(db, 'activities'), {
      leadId: docRef.id,
      leadName: newLeadDoc.name,
      memberId: currentUser ? currentUser.id : 'system',
      memberName: currentUser ? currentUser.name : 'System',
      actionType: 'Created',
      description: `Added lead from ${newLeadDoc.source} and assigned to ${assignedMember ? assignedMember.name : 'Unassigned'}`,
      timestamp: nowISO,
      date: todayStr,
    });

    return createdLead;
  };

  const updateLead = async (id: string, updates: Partial<Lead>) => {
    let updatedMemberName = updates.assignedMemberName;
    if (updates.assignedMemberId) {
      const member = teamMembers.find((m) => m.id === updates.assignedMemberId);
      if (member) updatedMemberName = member.name;
    }

    const payload: any = {
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    if (updatedMemberName) payload.assignedMemberName = updatedMemberName;

    await updateDoc(doc(db, 'leads', id), payload);
  };

  const deleteLead = async (id: string) => {
    await deleteDoc(doc(db, 'leads', id));
  };

  const addLeadActivity = async (
    leadId: string,
    type: ActivityType,
    description: string,
    nextFollowUpDate?: string,
    newStatus?: LeadStatus
  ) => {
    const lead = leads.find((l) => l.id === leadId);
    if (!lead || !currentUser) return;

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

    await updateLead(leadId, leadUpdates);

    await addDoc(collection(db, 'activities'), {
      leadId: lead.id,
      leadName: lead.name,
      memberId: currentUser.id,
      memberName: currentUser.name,
      actionType: type,
      description,
      timestamp: nowISO,
      date: todayStr,
    });
  };

  const clearDemoData = async () => {
    // Delete all leads
    const leadsSnap = await getDocs(collection(db, 'leads'));
    for (const d of leadsSnap.docs) {
      await deleteDoc(doc(db, 'leads', d.id));
    }

    // Delete all activity logs
    const activitiesSnap = await getDocs(collection(db, 'activities'));
    for (const d of activitiesSnap.docs) {
      await deleteDoc(doc(db, 'activities', d.id));
    }
  };

  const resetAllData = async () => {
    await clearDemoData();
  };

  // Metrics Helpers (Pure calculations from Firestore synced state)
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

    let leadsWorked = 0;
    let interestedLeads = 0;
    let conversions = 0;

    if (timeframe === 'all') {
      leadsWorked = memberLeads.filter((l) => l.status !== 'New').length;
      interestedLeads = memberLeads.filter((l) => l.status === 'Interested').length;
      conversions = memberLeads.filter((l) => l.status === 'Converted').length;
    } else {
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

  const getMyWorkStats = (memberId: string) => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const sevenDaysAgoStr = new Date(now.getTime() - 7 * 86400000).toISOString().split('T')[0];
    const monthStartStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;

    const myLeads = leads.filter((l) => l.assignedMemberId === memberId);
    const myLogs = activityLogs.filter((a) => a.memberId === memberId);

    const computeTimeframe = (startDateStr: string, isTodayOnly: boolean): ProductivityTimeframeStats => {
      const logsInPeriod = myLogs.filter((a) => (isTodayOnly ? a.date === startDateStr : a.date >= startDateStr));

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
        authLoading,
        teamMembers,
        leads,
        activityLogs,
        currentTab,
        setCurrentTab,
        selectedMemberId,
        setSelectedMemberId,
        logout,
        addTeamMember,
        updateTeamMember,
        updateMemberTargets,
        removeTeamMember,
        addLead,
        updateLead,
        deleteLead,
        addLeadActivity,
        clearDemoData,
        resetAllData,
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
