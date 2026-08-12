import React from 'react';
import { useApp } from '../context/AppContext';
import { LeadStatus } from '../types';
import { 
  ArrowLeft, 
  PhoneCall, 
  Clock, 
  Sparkles, 
  Trophy, 
  UserCheck, 
  MessageSquare,
  Phone,
  BarChart2,
  Calendar,
  CheckCircle2
} from 'lucide-react';

interface MemberPerformanceViewProps {
  memberId: string;
  onBack?: () => void;
}

export const MemberPerformanceView: React.FC<MemberPerformanceViewProps> = ({ memberId, onBack }) => {
  const { 
    teamMembers, 
    getMemberStats, 
    leads, 
    activityLogs, 
    addLeadActivity, 
    setCurrentTab, 
    setSelectedMemberId 
  } = useApp();

  const member = teamMembers.find((m) => m.id === memberId);
  if (!member) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-slate-200">
        <p className="text-slate-500 font-semibold">Team member not found.</p>
        <button
          onClick={() => {
            setSelectedMemberId(null);
            setCurrentTab('team');
          }}
          className="mt-3 text-xs font-bold text-indigo-600 hover:underline"
        >
          Return to Team Performance
        </button>
      </div>
    );
  }

  const todayStats = getMemberStats(member.id, 'today');
  const weekStats = getMemberStats(member.id, 'week');
  const monthStats = getMemberStats(member.id, 'month');

  const memberLeads = leads.filter((l) => l.assignedMemberId === member.id);

  // Daily activity chart for the last 7 days
  const now = new Date();
  const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  
  const dailyActivityData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getTime() - (6 - i) * 86400000);
    const dateStr = d.toISOString().split('T')[0];
    const dayName = daysOfWeek[d.getDay()];

    const memberDayLogs = activityLogs.filter(a => a.memberId === member.id && a.date === dateStr);
    const uniqueLeadIds = new Set(memberDayLogs.map(a => a.leadId));
    
    // Also include leads contacted/updated on this date
    const leadsWorkedOnDay = memberLeads.filter(l => {
      if (uniqueLeadIds.has(l.id)) return true;
      return l.lastContacted === dateStr || l.updatedAt.startsWith(dateStr);
    }).length;

    return {
      dayName,
      dateStr,
      count: Math.max(memberDayLogs.length, leadsWorkedOnDay),
    };
  });

  const maxDailyCount = Math.max(...dailyActivityData.map(d => d.count), 10);

  const memberLogs = activityLogs
    .filter((a) => a.memberId === member.id)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const getStatusBadge = (status: LeadStatus) => {
    switch (status) {
      case 'New': return 'bg-blue-100 text-blue-800';
      case 'Contacted': return 'bg-indigo-100 text-indigo-800';
      case 'Follow-up': return 'bg-amber-100 text-amber-800';
      case 'Interested': return 'bg-purple-100 text-purple-800';
      case 'Not Interested': return 'bg-slate-100 text-slate-700';
      case 'Converted': return 'bg-emerald-100 text-emerald-800';
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => {
            if (onBack) onBack();
            else {
              setSelectedMemberId(null);
              setCurrentTab('team');
            }
          }}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-xs transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Team Performance</span>
        </button>
      </div>

      {/* Header Member Profile Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-extrabold text-2xl shadow-xs shrink-0">
            {member.initials}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl md:text-2xl font-extrabold text-slate-900">{member.name}</h2>
              <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
                {member.role}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">{member.email} • {member.phone}</p>
            <p className="text-xs text-slate-400 mt-0.5">Joined Team: {member.joinedDate}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-xl text-center min-w-[120px]">
            <span className="text-[10px] font-extrabold text-emerald-700 uppercase block">Conversion Rate</span>
            <span className="text-2xl font-black text-emerald-600">{weekStats.conversionRate}%</span>
          </div>
          <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-xl text-center min-w-[120px]">
            <span className="text-[10px] font-extrabold text-indigo-700 uppercase block">Leads Assigned</span>
            <span className="text-2xl font-black text-indigo-700">{memberLeads.length}</span>
          </div>
        </div>
      </div>

      {/* 3-Column Timeframe Stats Comparison (Today, This Week, This Month) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Today */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h3 className="text-sm font-extrabold text-slate-900">Today</h3>
            <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full">Daily</span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500 font-medium">Leads Worked</span>
              <span className="font-extrabold text-slate-900">{todayStats.leadsWorked}</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500 font-medium">Contacts (Calls/Msgs)</span>
              <span className="font-bold text-slate-800">{todayStats.callsAndMessages}</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500 font-medium">Follow-ups</span>
              <span className="font-bold text-slate-800">{todayStats.followUpsCompleted}</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500 font-medium">Interested</span>
              <span className="font-bold text-indigo-700">{todayStats.interestedLeads}</span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="text-slate-500 font-medium">Conversions</span>
              <span className="font-black text-emerald-600">{todayStats.conversions}</span>
            </div>
          </div>
        </div>

        {/* This Week */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h3 className="text-sm font-extrabold text-slate-900">This Week</h3>
            <span className="text-[10px] font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">Weekly</span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500 font-medium">Leads Worked</span>
              <span className="font-extrabold text-slate-900">{weekStats.leadsWorked}</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500 font-medium">Contacts (Calls/Msgs)</span>
              <span className="font-bold text-slate-800">{weekStats.callsAndMessages}</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500 font-medium">Follow-ups</span>
              <span className="font-bold text-slate-800">{weekStats.followUpsCompleted}</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500 font-medium">Interested</span>
              <span className="font-bold text-indigo-700">{weekStats.interestedLeads}</span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="text-slate-500 font-medium">Conversions</span>
              <span className="font-black text-emerald-600">{weekStats.conversions}</span>
            </div>
          </div>
        </div>

        {/* This Month */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h3 className="text-sm font-extrabold text-slate-900">This Month</h3>
            <span className="text-[10px] font-bold bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full">Monthly</span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500 font-medium">Leads Worked</span>
              <span className="font-extrabold text-slate-900">{monthStats.leadsWorked}</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500 font-medium">Contacts (Calls/Msgs)</span>
              <span className="font-bold text-slate-800">{monthStats.callsAndMessages}</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500 font-medium">Follow-ups</span>
              <span className="font-bold text-slate-800">{monthStats.followUpsCompleted}</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500 font-medium">Interested</span>
              <span className="font-bold text-indigo-700">{monthStats.interestedLeads}</span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="text-slate-500 font-medium">Conversions</span>
              <span className="font-black text-emerald-600">{monthStats.conversions}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Simple Daily Activity Chart */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-indigo-600" />
            <h3 className="text-base font-extrabold text-slate-900">Daily Activity (Past 7 Days)</h3>
          </div>
          <span className="text-xs text-slate-500 font-medium">Leads worked per day</span>
        </div>

        {/* Visual Bar Chart */}
        <div className="pt-4 pb-2">
          <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-40 border-b border-slate-200 pb-2">
            {dailyActivityData.map((day, idx) => {
              const heightPercent = Math.max(8, Math.round((day.count / maxDailyCount) * 100));

              return (
                <div key={idx} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-xs font-black text-slate-800">{day.count}</span>
                  <div className="w-full max-w-[40px] bg-slate-100 rounded-t-xl overflow-hidden h-full flex items-end">
                    <div
                      className="w-full bg-indigo-600 rounded-t-xl transition-all duration-500 hover:bg-indigo-700"
                      style={{ height: `${heightPercent}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-bold text-slate-600 text-center truncate w-full">
                    {day.dayName.slice(0, 3)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-slate-500">
            {dailyActivityData.map((day, idx) => (
              <span key={idx} className="bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100">
                <strong className="text-slate-800">{day.dayName}:</strong> {day.count} leads
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Assigned Leads Table / Cards */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <h3 className="text-base font-extrabold text-slate-900">
          Assigned Leads ({memberLeads.length})
        </h3>

        {memberLeads.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">No leads currently assigned to {member.name}.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {memberLeads.map((lead) => {
              const cleanPhone = lead.phone.replace(/[^0-9+]/g, '');
              return (
                <div key={lead.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-sm">{lead.name}</h4>
                      <p className="text-xs text-slate-500">{lead.phone} • Source: {lead.source}</p>
                    </div>
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${getStatusBadge(lead.status)}`}>
                      {lead.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/60">
                    <div className="flex items-center gap-1.5">
                      <a
                        href={`tel:${cleanPhone}`}
                        className="p-1.5 bg-blue-100 text-blue-800 hover:bg-blue-200 rounded-lg text-xs font-bold flex items-center gap-1"
                      >
                        <Phone className="w-3 h-3" />
                        <span>Call</span>
                      </a>
                      <a
                        href={`https://wa.me/${cleanPhone.replace('+', '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 bg-emerald-100 text-emerald-800 hover:bg-emerald-200 rounded-lg text-xs font-bold flex items-center gap-1"
                      >
                        <MessageSquare className="w-3 h-3" />
                        <span>WhatsApp</span>
                      </a>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => addLeadActivity(lead.id, 'Follow-up', 'Follow-up done', undefined, 'Follow-up')}
                        className="px-2.5 py-1 bg-amber-100 hover:bg-amber-200 text-amber-900 font-extrabold text-xs rounded-lg"
                      >
                        Follow-up
                      </button>
                      <button
                        onClick={() => addLeadActivity(lead.id, 'Status Change', 'Converted lead', undefined, 'Converted')}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-lg shadow-xs"
                      >
                        Convert
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Activity Log */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
        <h3 className="text-base font-extrabold text-slate-900">Activity History</h3>
        {memberLogs.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">No activity history found.</p>
        ) : (
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {memberLogs.map((log) => (
              <div key={log.id} className="p-3 rounded-xl border border-slate-100 bg-slate-50 text-xs space-y-1">
                <div className="flex items-center justify-between font-bold text-slate-800">
                  <span className="text-indigo-700 font-extrabold">{log.actionType} • {log.leadName}</span>
                  <span className="text-[11px] text-slate-400 font-normal">{log.date || log.timestamp.split('T')[0]}</span>
                </div>
                <p className="text-slate-600 font-medium">{log.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
