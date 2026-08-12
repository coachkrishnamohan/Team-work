export type UserRole = 'admin' | 'member';

export type LeadStatus = 'New' | 'Contacted' | 'Follow-up' | 'Interested' | 'Not Interested' | 'Converted';

export type LeadSource = 'Website' | 'Social Media' | 'Cold Call' | 'Referral' | 'Google Ads' | 'Event' | 'Other';

export type ActivityType = 'Call' | 'WhatsApp Message' | 'Follow-up' | 'Note' | 'Status Change' | 'Created';

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatarUrl?: string;
  initials: string;
  status: 'active' | 'inactive';
  joinedDate: string;
  dailyTarget?: number;
  weeklyTarget?: number;
  monthlyTarget?: number;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email?: string;
  source: LeadSource;
  assignedMemberId: string;
  assignedMemberName: string;
  status: LeadStatus;
  notes: string;
  followUpDate: string; // YYYY-MM-DD format
  lastContacted?: string; // YYYY-MM-DD or formatted string
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface ActivityLog {
  id: string;
  leadId: string;
  leadName: string;
  memberId: string;
  memberName: string;
  actionType: ActivityType;
  description: string;
  timestamp: string; // ISO string
  date: string; // YYYY-MM-DD format
}

export type NavigationTab = 'dashboard' | 'leads' | 'my-work' | 'team' | 'reports' | 'admin' | 'member-detail';

