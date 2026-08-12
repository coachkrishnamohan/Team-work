import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Users, 
  PhoneCall, 
  Clock, 
  Trophy, 
  ArrowRight,
  Sparkles,
  UserCheck,
  CheckCircle2,
  Medal,
  Award,
  ChevronRight,
  TrendingUp,
  HelpCircle
} from 'lucide-react';

type LeaderboardCategory = 'leadsWorked' | 'followUpsCompleted' | 'conversions';

export const DashboardView: React.FC = () => {
  const { 
    getTeamStats, 
    teamMembers, 
    getMemberStats, 
    leads, 
    setCurrentTab, 
    setSelectedMemberId,
    currentUser,
    addLeadActivity
  } = useApp();

  const [leaderboardCategory, setLeaderboardCategory] = useState<LeaderboardCategory>('leadsWorked');

  const stats = getTeamStats();

  const todayStr = new Date().toISOString().split('T')[0];
  const todayFollowUps = leads.filter(
    (l) => l.followUpDate === todayStr && l.status !== 'Converted' && l.status !== 'Not Interested'
  );

  const activeMembers = teamMembers.filter((m) => m.status === 'active');

  // Member with most work & most conversions
  const sortedByWork = [...activeMembers].sort((a, b) => getMemberStats(b.id, 'all').leadsWorked - getMemberStats(a.id, 'all').leadsWorked);
  const sortedByConversions = [...activeMembers].sort((a, b) => getMemberStats(b.id, 'all').conversions - getMemberStats(a.id, 'all').conversions);

  const topWorkMember = sortedByWork[0];
  const topConversionMember = sortedByConversions[0];

  const topWorkStats = topWorkMember ? getMemberStats(topWorkMember.id, 'all') : null;
  const topConvStats = topConversionMember ? getMemberStats(topConversionMember.id, 'all') : null;

  // Active Leaderboard sorting
  const sortedLeaderboardMembers = [...activeMembers].sort((a, b) => {
    const statsA = getMemberStats(a.id, 'all');
    const statsB = getMemberStats(b.id, 'all');
    return statsB[leaderboardCategory] - statsA[leaderboardCategory];
  });

  const handleMemberClick = (memberId: string) => {
    setSelectedMemberId(memberId);
    setCurrentTab('member-detail');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Welcome & Role Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 md:p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 border border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-indigo-500/20 text-indigo-300 text-xs font-bold px-2.5 py-1 rounded-full mb-2 border border-indigo-500/30">
            <Sparkles className="w-3 h-3 text-amber-300" />
            <span>Team Overview & Real-time Metrics</span>
          </div>
          <h2 className="text-xl md:text-2xl font-black tracking-tight">
            Welcome, {currentUser.name}! 👋
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Track team workload, pending follow-ups, and top performers
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentTab('team')}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition-all shadow-xs flex items-center gap-1.5"
          >
            <span>Team Performance</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 5 Core Answers Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {/* Q1: How many leads do we have? */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[10px] font-extrabold uppercase text-slate-400">Q1: Total Leads</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-3xl font-black text-slate-900">{stats.totalLeads}</p>
          <p className="text-xs text-slate-500">
            <strong className="text-blue-600 font-bold">{stats.newLeads}</strong> New Leads
          </p>
        </div>

        {/* Q2: How much work completed? */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[10px] font-extrabold uppercase text-slate-400">Q2: Work Completed</span>
            <PhoneCall className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-3xl font-black text-slate-900">{stats.leadsContacted}</p>
          <p className="text-xs text-slate-500">
            <strong className="text-amber-600 font-bold">{stats.followUpsCompleted}</strong> Follow-ups Done
          </p>
        </div>

        {/* Q3: Who is doing the most work? */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[10px] font-extrabold uppercase text-slate-400">Q3: Most Work Done</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-base font-extrabold text-slate-900 truncate">
            {topWorkMember ? topWorkMember.name.split(' ')[0] : 'None'}
          </p>
          <p className="text-xs text-slate-500">
            <strong className="text-slate-900 font-bold">{topWorkStats?.leadsWorked ?? 0}</strong> Leads Worked
          </p>
        </div>

        {/* Q4: Who has most conversions? */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[10px] font-extrabold uppercase text-slate-400">Q4: Most Conversions</span>
            <Trophy className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-base font-extrabold text-emerald-700 truncate">
            {topConversionMember ? topConversionMember.name.split(' ')[0] : 'None'}
          </p>
          <p className="text-xs text-slate-500">
            <strong className="text-emerald-600 font-extrabold">{topConvStats?.conversions ?? 0}</strong> Converted Leads
          </p>
        </div>

        {/* Q5: What follow-ups are pending? */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[10px] font-extrabold uppercase text-slate-400">Q5: Pending Follow-ups</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-3xl font-black text-amber-600">{todayFollowUps.length}</p>
          <p className="text-xs text-slate-500 font-medium">Due today</p>
        </div>
      </div>

      {/* Leaderboard Component (With 3 ranking tab switchers) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            <h3 className="text-base font-extrabold text-slate-900">Team Leaderboard</h3>
          </div>

          {/* Ranking Switcher */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold self-start sm:self-auto">
            <button
              onClick={() => setLeaderboardCategory('leadsWorked')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                leaderboardCategory === 'leadsWorked'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              Top Leads Worked
            </button>
            <button
              onClick={() => setLeaderboardCategory('followUpsCompleted')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                leaderboardCategory === 'followUpsCompleted'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              Top Follow-ups
            </button>
            <button
              onClick={() => setLeaderboardCategory('conversions')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                leaderboardCategory === 'conversions'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              Top Conversions
            </button>
          </div>
        </div>

        {/* Leaderboard Table / Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {sortedLeaderboardMembers.slice(0, 3).map((member, idx) => {
            const mStats = getMemberStats(member.id, 'all');
            const rank = idx + 1;

            let rankBadge = 'bg-slate-200 text-slate-800';
            let rankTitle = 'Rank 3';
            if (rank === 1) {
              rankBadge = 'bg-amber-400 text-slate-900 font-black';
              rankTitle = '🥇 #1 Rank';
            } else if (rank === 2) {
              rankBadge = 'bg-slate-300 text-slate-900 font-bold';
              rankTitle = '🥈 #2 Rank';
            } else if (rank === 3) {
              rankBadge = 'bg-amber-700/20 text-amber-900 font-bold';
              rankTitle = '🥉 #3 Rank';
            }

            let metricVal = mStats.leadsWorked;
            let metricLabel = 'Leads Worked';
            if (leaderboardCategory === 'followUpsCompleted') {
              metricVal = mStats.followUpsCompleted;
              metricLabel = 'Follow-ups Completed';
            } else if (leaderboardCategory === 'conversions') {
              metricVal = mStats.conversions;
              metricLabel = 'Conversions Generated';
            }

            return (
              <div
                key={member.id}
                onClick={() => handleMemberClick(member.id)}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:border-indigo-300 transition-all cursor-pointer space-y-2 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-xs px-2.5 py-0.5 rounded-full ${rankBadge}`}>
                      {rankTitle}
                    </span>
                    <span className="text-xs font-bold text-slate-400">
                      Conv. Rate: {mStats.conversionRate}%
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-900 text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                      {member.initials}
                    </div>
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-sm">{member.name}</h4>
                      <p className="text-xs text-slate-500 capitalize">{member.role}</p>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">{metricLabel}:</span>
                  <span className="text-base font-black text-indigo-700">{metricVal}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Prominent Team Performance Summary Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 md:p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">Team Performance Summary</h3>
            <p className="text-xs text-slate-500">Live work status and conversion metrics across all members</p>
          </div>
          <button
            onClick={() => setCurrentTab('team')}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 self-start sm:self-auto"
          >
            <span>View Full Team Section</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase font-bold border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">Member Name</th>
                <th className="py-3.5 px-4 text-center">Assigned</th>
                <th className="py-3.5 px-4 text-center">Worked</th>
                <th className="py-3.5 px-4 text-center">Contacted</th>
                <th className="py-3.5 px-4 text-center">Follow-ups</th>
                <th className="py-3.5 px-4 text-center">Interested</th>
                <th className="py-3.5 px-4 text-center">Converted</th>
                <th className="py-3.5 px-4 text-right">Conversion Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {activeMembers.map((member) => {
                const mStats = getMemberStats(member.id, 'all');
                return (
                  <tr
                    key={member.id}
                    onClick={() => handleMemberClick(member.id)}
                    className="hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 font-extrabold text-slate-900">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs shrink-0">
                          {member.initials}
                        </div>
                        <div>
                          <p className="leading-snug">{member.name}</p>
                          <span className="text-[10px] font-normal text-slate-400 capitalize">{member.role}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-center font-semibold text-slate-700">{mStats.assignedLeadsCount}</td>
                    <td className="py-3.5 px-4 text-center font-bold text-slate-900">{mStats.leadsWorked}</td>
                    <td className="py-3.5 px-4 text-center text-slate-700">{mStats.callsAndMessages}</td>
                    <td className="py-3.5 px-4 text-center text-slate-700">{mStats.followUpsCompleted}</td>
                    <td className="py-3.5 px-4 text-center font-bold text-indigo-700">{mStats.interestedLeads}</td>
                    <td className="py-3.5 px-4 text-center font-black text-emerald-600">{mStats.conversions}</td>
                    <td className="py-3.5 px-4 text-right font-extrabold text-slate-900">
                      {mStats.conversionRate}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pending Follow-ups Section */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-500" />
            <h3 className="text-base font-extrabold text-slate-900">
              Pending Follow-ups Due Today ({todayFollowUps.length})
            </h3>
          </div>
          <button
            onClick={() => setCurrentTab('leads')}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800"
          >
            All Leads Directory →
          </button>
        </div>

        {todayFollowUps.length === 0 ? (
          <div className="text-center py-6 text-slate-500 text-xs bg-slate-50 rounded-xl">
            🎉 All follow-ups scheduled for today have been completed!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {todayFollowUps.map((lead) => (
              <div key={lead.id} className="p-3.5 rounded-xl border border-amber-200 bg-amber-50/50 space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-extrabold text-slate-900 text-sm">{lead.name}</p>
                    <p className="text-xs text-slate-600">{lead.phone}</p>
                  </div>
                  <span className="text-[10px] font-extrabold bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">
                    Due Today
                  </span>
                </div>
                <p className="text-xs text-slate-600 line-clamp-2 italic">"{lead.notes || 'Follow-up pending'}"</p>
                <div className="pt-2 border-t border-amber-200/60 flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">Assigned: {lead.assignedMemberName}</span>
                  <button
                    onClick={() => addLeadActivity(lead.id, 'Follow-up', 'Follow-up completed from dashboard', undefined, 'Follow-up')}
                    className="bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs px-2.5 py-1 rounded-lg transition-colors shadow-xs"
                  >
                    Follow-up Done
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
