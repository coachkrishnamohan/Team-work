import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  BarChart3, 
  Download, 
  Filter, 
  Calendar, 
  Trophy, 
  UserCheck, 
  PhoneCall, 
  Clock, 
  Sparkles 
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

export const ReportsView: React.FC = () => {
  const { leads, teamMembers, dailyActivities, getMemberStats, getTeamStats } = useApp();

  const [timeframe, setTimeframe] = useState<'today' | 'week' | 'month' | 'all'>('month');
  const [selectedMember, setSelectedMember] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  const teamStats = getTeamStats();

  // Filtered Leads
  const filteredLeads = leads.filter((l) => {
    const matchMember = selectedMember === 'all' || l.assignedMemberId === selectedMember;
    const matchStatus = selectedStatus === 'all' || l.status === selectedStatus;
    return matchMember && matchStatus;
  });

  // Team comparison chart data
  const activeMembers = teamMembers.filter((m) => m.status === 'active');
  const teamComparisonData = activeMembers.map((m) => {
    const mStats = getMemberStats(m.id, timeframe);
    return {
      name: m.name.split(' ')[0],
      Worked: mStats.leadsWorked,
      Followups: mStats.followUpsCompleted,
      Interested: mStats.interestedLeads,
      Converted: mStats.conversions,
      ConversionRate: mStats.conversionRate,
    };
  });

  // Status Breakdown Pie Chart Data
  const statusCounts = {
    New: leads.filter((l) => l.status === 'New').length,
    Contacted: leads.filter((l) => l.status === 'Contacted').length,
    Followup: leads.filter((l) => l.status === 'Follow-up').length,
    Interested: leads.filter((l) => l.status === 'Interested').length,
    NotInterested: leads.filter((l) => l.status === 'Not Interested').length,
    Converted: leads.filter((l) => l.status === 'Converted').length,
  };

  const pieData = [
    { name: 'New', value: statusCounts.New, color: '#3b82f6' },
    { name: 'Contacted', value: statusCounts.Contacted, color: '#6366f1' },
    { name: 'Follow-up', value: statusCounts.Followup, color: '#f59e0b' },
    { name: 'Interested', value: statusCounts.Interested, color: '#a855f7' },
    { name: 'Not Interested', value: statusCounts.NotInterested, color: '#64748b' },
    { name: 'Converted', value: statusCounts.Converted, color: '#10b981' },
  ].filter((d) => d.value > 0);

  // CSV Export handler
  const handleExportCSV = () => {
    const headers = ['Lead Name', 'Phone', 'Source', 'Assigned To', 'Status', 'Follow-up Date', 'Notes'];
    const rows = filteredLeads.map((l) => [
      `"${l.name}"`,
      `"${l.phone}"`,
      `"${l.source}"`,
      `"${l.assignedMemberName}"`,
      `"${l.status}"`,
      `"${l.followUpDate}"`,
      `"${(l.notes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Team_Lead_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Export Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl md:text-2xl font-extrabold text-slate-900">Performance Reports</h2>
          <p className="text-xs text-slate-500">Analyze team output, lead conversion rates, and progress</p>
        </div>

        <button
          onClick={handleExportCSV}
          className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition-all shadow-xs flex items-center justify-center gap-2 self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV Report</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Timeframe selector */}
        <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <span className="text-xs font-bold text-slate-400 mr-1">Period:</span>
          {(['today', 'week', 'month', 'all'] as const).map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-colors ${
                timeframe === tf
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tf === 'all' ? 'All Time' : tf}
            </button>
          ))}
        </div>

        {/* Member & Status Dropdowns */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={selectedMember}
            onChange={(e) => setSelectedMember(e.target.value)}
            className="w-full md:w-44 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-white"
          >
            <option value="all">All Members</option>
            {activeMembers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full md:w-44 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-white"
          >
            <option value="all">All Statuses</option>
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Follow-up">Follow-up</option>
            <option value="Interested">Interested</option>
            <option value="Converted">Converted</option>
          </select>
        </div>
      </div>

      {/* Conversion & Key Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-xs font-bold text-slate-500 uppercase">Filtered Leads</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{filteredLeads.length}</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-xs font-bold text-indigo-700 uppercase">Total Contacted</p>
          <p className="text-2xl font-extrabold text-indigo-900 mt-1">{teamStats.leadsContacted}</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-xs font-bold text-amber-700 uppercase">Total Follow-ups</p>
          <p className="text-2xl font-extrabold text-amber-900 mt-1">{teamStats.followUpsCompleted}</p>
        </div>

        <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl shadow-xs">
          <p className="text-xs font-extrabold text-emerald-800 uppercase">Conversion Rate</p>
          <p className="text-2xl font-black text-emerald-600 mt-1">{teamStats.teamConversionRate}%</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Team Member Comparison Bar Chart */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-slate-900">Member Work Output Comparison</h3>
            <span className="text-xs text-slate-400 capitalize">{timeframe} View</span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={teamComparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                />
                <Bar dataKey="Worked" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Leads Worked" />
                <Bar dataKey="Followups" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Follow-ups" />
                <Bar dataKey="Converted" fill="#10b981" radius={[4, 4, 0, 0]} name="Conversions" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Lead Status Distribution Pie Chart */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-base font-extrabold text-slate-900">Lead Status Pipeline</h3>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={70}
                  innerRadius={35}
                  paddingAngle={3}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
