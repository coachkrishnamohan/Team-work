import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  Calendar, 
  PhoneCall, 
  Clock, 
  Sparkles, 
  Trophy, 
  UserCheck, 
  Phone, 
  MessageSquare,
  ChevronRight,
  Target,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export const MyWorkView: React.FC = () => {
  const { currentUser, leads, getMyWorkStats, setCurrentTab, addLeadActivity } = useApp();
  const [activeTargetTab, setActiveTargetTab] = React.useState<'today' | 'week' | 'month'>('today');

  const todayStr = new Date().toISOString().split('T')[0];
  const workStats = getMyWorkStats(currentUser.id);

  // Daily target stats
  const dailyTarget = currentUser.dailyTarget ?? 20;
  const completedToday = workStats.today.leadsWorked;
  const remainingToday = Math.max(0, dailyTarget - completedToday);
  const dailyPercentage = Math.min(100, Math.round((completedToday / dailyTarget) * 100));

  // Weekly target stats
  const weeklyTarget = currentUser.weeklyTarget ?? 100;
  const completedWeek = workStats.week.leadsWorked;
  const remainingWeek = Math.max(0, weeklyTarget - completedWeek);
  const weeklyPercentage = Math.min(100, Math.round((completedWeek / weeklyTarget) * 100));

  // Monthly target stats
  const monthlyTarget = currentUser.monthlyTarget ?? 400;
  const completedMonth = workStats.month.leadsWorked;
  const remainingMonth = Math.max(0, monthlyTarget - completedMonth);
  const monthlyPercentage = Math.min(100, Math.round((completedMonth / monthlyTarget) * 100));

  // Determine current active display values based on active tab
  const currentTargetVal = activeTargetTab === 'today' ? dailyTarget : activeTargetTab === 'week' ? weeklyTarget : monthlyTarget;
  const currentCompletedVal = activeTargetTab === 'today' ? completedToday : activeTargetTab === 'week' ? completedWeek : completedMonth;
  const currentRemainingVal = activeTargetTab === 'today' ? remainingToday : activeTargetTab === 'week' ? remainingWeek : remainingMonth;
  const currentPercentageVal = activeTargetTab === 'today' ? dailyPercentage : activeTargetTab === 'week' ? weeklyPercentage : monthlyPercentage;
  const currentTabTitle = activeTargetTab === 'today' ? "Today's Target" : activeTargetTab === 'week' ? "This Week's Target" : "This Month's Target";

  // User's assigned pending followups for today
  const myLeads = leads.filter((l) => l.assignedMemberId === currentUser.id);
  const myTodayFollowups = myLeads.filter(
    (l) => l.followUpDate === todayStr && l.status !== 'Converted' && l.status !== 'Not Interested'
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header Card */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full mb-1">
            <Calendar className="w-3.5 h-3.5" />
            <span>My Work Dashboard</span>
          </div>
          <h2 className="text-xl md:text-2xl font-extrabold text-slate-900">
            Welcome back, {currentUser.name}!
          </h2>
          <p className="text-xs text-slate-500">Track your daily, weekly, and monthly targets & follow-ups</p>
        </div>
      </div>

      {/* Prominent Target & Progress Card with Timeframe Toggles */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 md:p-6 shadow-md space-y-4 border border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-indigo-400" />
            <h3 className="text-lg font-black tracking-tight">{currentTabTitle}</h3>
          </div>

          {/* Timeframe Switcher Tabs */}
          <div className="inline-flex p-1 bg-slate-800 rounded-xl gap-1 self-start sm:self-auto">
            <button
              onClick={() => setActiveTargetTab('today')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTargetTab === 'today' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
            >
              Today
            </button>
            <button
              onClick={() => setActiveTargetTab('week')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTargetTab === 'week' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
            >
              Weekly
            </button>
            <button
              onClick={() => setActiveTargetTab('month')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTargetTab === 'month' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
            >
              Monthly
            </button>
          </div>
        </div>

        {/* Numbers Row: Target / Completed / Remaining / Progress */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="bg-white/10 p-3.5 rounded-xl text-center">
            <span className="text-xs font-bold text-slate-300 block mb-0.5">Target</span>
            <span className="text-2xl sm:text-3xl font-black text-white">{currentTargetVal}</span>
          </div>
          <div className="bg-emerald-500/20 border border-emerald-500/30 p-3.5 rounded-xl text-center">
            <span className="text-xs font-bold text-emerald-300 block mb-0.5">Completed</span>
            <span className="text-2xl sm:text-3xl font-black text-emerald-400">{currentCompletedVal}</span>
          </div>
          <div className="bg-amber-500/20 border border-amber-500/30 p-3.5 rounded-xl text-center">
            <span className="text-xs font-bold text-amber-300 block mb-0.5">Remaining</span>
            <span className="text-2xl sm:text-3xl font-black text-amber-300">{currentRemainingVal}</span>
          </div>
          <div className="bg-indigo-500/20 border border-indigo-500/30 p-3.5 rounded-xl text-center">
            <span className="text-xs font-bold text-indigo-300 block mb-0.5">Progress</span>
            <span className="text-2xl sm:text-3xl font-black text-indigo-300">{currentPercentageVal}%</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span className="text-slate-300">{currentTabTitle} Progress</span>
            <span className="text-emerald-400">{currentCompletedVal} / {currentTargetVal} ({currentPercentageVal}%)</span>
          </div>
          <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden p-0.5 border border-slate-700">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                currentPercentageVal >= 100 ? 'bg-emerald-400' : 'bg-indigo-500'
              }`}
              style={{ width: `${currentPercentageVal}%` }}
            />
          </div>
        </div>
      </div>

      {/* 4 Main Performance Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Contacts */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Contacts</span>
            <PhoneCall className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-black text-slate-900">{workStats.today.leadsContacted}</p>
          <span className="text-[11px] text-slate-400 font-medium">Calls / WhatsApp sent</span>
        </div>

        {/* Follow-ups */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Follow-ups</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-black text-slate-900">{workStats.today.followUpsCompleted}</p>
          <span className="text-[11px] text-slate-400 font-medium">Completed today</span>
        </div>

        {/* Interested */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Interested</span>
            <Sparkles className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-black text-indigo-700">{workStats.today.interestedLeads}</p>
          <span className="text-[11px] text-slate-400 font-medium">High potential leads</span>
        </div>

        {/* Conversions */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Conversions</span>
            <Trophy className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-emerald-600">{workStats.today.conversions}</p>
          <span className="text-[11px] text-slate-400 font-medium">Successfully converted</span>
        </div>
      </div>

      {/* Pending Follow-ups Quick Action Section */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500" />
            <h3 className="text-base font-extrabold text-slate-900">
              Today's Pending Follow-ups ({myTodayFollowups.length})
            </h3>
          </div>
          <button
            onClick={() => setCurrentTab('leads')}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5"
          >
            <span>View All My Leads</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {myTodayFollowups.length === 0 ? (
          <div className="text-center py-6 bg-slate-50 rounded-xl space-y-1">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
            <p className="text-xs font-bold text-slate-800">Great job! No pending follow-ups for today.</p>
            <p className="text-[11px] text-slate-500">Check your lead list to pick up new leads or make fresh calls.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {myTodayFollowups.map((lead) => {
              const cleanPhone = lead.phone.replace(/[^0-9+]/g, '');
              return (
                <div key={lead.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-extrabold text-slate-900 text-sm">{lead.name}</p>
                      <p className="text-xs text-slate-500">{lead.phone}</p>
                    </div>
                    <span className="text-[10px] font-extrabold bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full">
                      Follow-up Due
                    </span>
                  </div>

                  {lead.notes && (
                    <p className="text-xs text-slate-600 bg-white p-2 rounded-lg border border-slate-100 italic">
                      "{lead.notes}"
                    </p>
                  )}

                  {/* Quick Actions Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/60">
                    <div className="flex items-center gap-1.5">
                      <a
                        href={`tel:${cleanPhone}`}
                        onClick={() => addLeadActivity(lead.id, 'Call', 'Called lead', undefined, 'Contacted')}
                        className="p-1.5 bg-blue-100 text-blue-800 hover:bg-blue-200 rounded-lg text-xs font-bold flex items-center gap-1"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call</span>
                      </a>
                      <a
                        href={`https://wa.me/${cleanPhone.replace('+', '')}`}
                        onClick={() => addLeadActivity(lead.id, 'WhatsApp Message', 'Sent WhatsApp message', undefined, 'Contacted')}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 bg-emerald-100 text-emerald-800 hover:bg-emerald-200 rounded-lg text-xs font-bold flex items-center gap-1"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => addLeadActivity(lead.id, 'Follow-up', 'Follow-up done', undefined, 'Follow-up')}
                        className="px-2.5 py-1 bg-amber-100 hover:bg-amber-200 text-amber-900 font-extrabold text-xs rounded-lg"
                      >
                        Follow-up Done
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
    </div>
  );
};
