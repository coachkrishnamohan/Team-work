import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { TeamMember } from '../types';
import { EditMemberModal } from './EditMemberModal';
import { 
  ShieldCheck, 
  UserPlus, 
  Trash2, 
  RefreshCw, 
  Users, 
  ArrowRightLeft, 
  CheckCircle2, 
  Activity,
  UserCheck,
  Edit,
  Power,
  Target
} from 'lucide-react';

interface AdminPanelViewProps {
  onOpenAddMember: () => void;
  onOpenAddLead: () => void;
}

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({ onOpenAddMember, onOpenAddLead }) => {
  const { 
    teamMembers, 
    removeTeamMember, 
    updateTeamMember,
    leads, 
    updateLead, 
    resetAllData, 
    clearDemoData,
    activityLogs, 
    getMemberStats,
    setSelectedMemberId,
    setCurrentTab
  } = useApp();

  const [fromMemberId, setFromMemberId] = useState<string>('');
  const [toMemberId, setToMemberId] = useState<string>('');
  const [reassignSuccessMsg, setReassignSuccessMsg] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);

  const handleBulkReassign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromMemberId || !toMemberId || fromMemberId === toMemberId) {
      alert('Please select two different team members');
      return;
    }

    const toMember = teamMembers.find((m) => m.id === toMemberId);
    if (!toMember) return;

    leads.forEach((l) => {
      if (l.assignedMemberId === fromMemberId) {
        updateLead(l.id, {
          assignedMemberId: toMember.id,
          assignedMemberName: toMember.name,
        });
      }
    });

    setReassignSuccessMsg(true);
    setTimeout(() => setReassignSuccessMsg(false), 3000);
  };

  const activeMembers = teamMembers.filter((m) => m.status === 'active');

  const handleClearDemoData = () => {
    if (confirm('Are you sure you want to remove all demo data?')) {
      clearDemoData();
      alert('Demo data cleared successfully.');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 md:p-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-slate-800 text-amber-400 text-xs font-bold px-2.5 py-1 rounded-md mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Administrator Control Center</span>
          </div>
          <h2 className="text-xl md:text-2xl font-extrabold tracking-tight">Team & System Administration</h2>
          <p className="text-xs text-slate-300 mt-1">Manage team members, targets, lead reassignment, and system reset</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={onOpenAddMember}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm px-3.5 py-2.5 rounded-xl transition-colors shadow-xs flex items-center gap-1.5"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Team Member</span>
          </button>
        </div>
      </div>

      {/* Team Roster Management Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            <h3 className="text-base font-extrabold text-slate-900">Manage Team Members ({teamMembers.length})</h3>
          </div>
          <button
            onClick={onOpenAddMember}
            className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
          >
            + Add New Member
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {teamMembers.map((member) => {
            const stats = getMemberStats(member.id, 'all');

            return (
              <div key={member.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className={`h-10 w-10 rounded-full text-white flex items-center justify-center font-bold text-xs shrink-0 ${member.status === 'active' ? 'bg-slate-900' : 'bg-slate-400'}`}>
                    {member.initials}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-extrabold text-slate-900 text-sm leading-tight">{member.name}</p>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${member.role === 'admin' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'}`}>
                        {member.role}
                      </span>
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${member.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                        {member.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">{member.email} • {member.phone}</p>
                    <p className="text-[11px] text-slate-600 font-medium mt-0.5">
                      Targets: Daily {member.dailyTarget ?? 20} | Weekly {member.weeklyTarget ?? 100} | Monthly {member.monthlyTarget ?? 400}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 text-xs">
                  <div className="text-left sm:text-right">
                    <p className="font-bold text-slate-900">{stats.assignedLeadsCount} Leads Assigned</p>
                    <p className="text-slate-500">{stats.conversions} Conversions ({stats.conversionRate}%)</p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* View Profile */}
                    <button
                      onClick={() => {
                        setSelectedMemberId(member.id);
                        setCurrentTab('member-detail');
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold transition-colors"
                    >
                      View
                    </button>

                    {/* Edit Member & Targets */}
                    <button
                      onClick={() => setEditingMember(member)}
                      className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold transition-colors flex items-center gap-1"
                      title="Edit Member & Targets"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Edit</span>
                    </button>

                    {/* Toggle Active/Inactive */}
                    <button
                      onClick={() => {
                        const newStatus = member.status === 'active' ? 'inactive' : 'active';
                        updateTeamMember(member.id, { status: newStatus });
                      }}
                      className={`p-1.5 rounded-lg font-bold text-xs transition-colors ${
                        member.status === 'active'
                          ? 'bg-amber-50 hover:bg-amber-100 text-amber-800'
                          : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800'
                      }`}
                      title={member.status === 'active' ? 'Deactivate Member' : 'Activate Member'}
                    >
                      <Power className="w-3.5 h-3.5" />
                    </button>

                    {/* Delete Member */}
                    {member.role !== 'admin' && (
                      <button
                        onClick={() => {
                          if (confirm(`Remove team member "${member.name}"? Their leads will be reassigned to Admin.`)) {
                            removeTeamMember(member.id);
                          }
                        }}
                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors"
                        title="Remove Member"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bulk Lead Workload Reassignment */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <ArrowRightLeft className="w-5 h-5 text-indigo-600" />
          <h3 className="text-base font-extrabold text-slate-900">Reassign Lead Workload</h3>
        </div>
        <p className="text-xs text-slate-500">Transfer all assigned leads from one team member to another</p>

        <form onSubmit={handleBulkReassign} className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Transfer From</label>
            <select
              value={fromMemberId}
              onChange={(e) => setFromMemberId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-900 bg-white"
            >
              <option value="">Select Member</option>
              {teamMembers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.status})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Transfer To</label>
            <select
              value={toMemberId}
              onChange={(e) => setToMemberId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-900 bg-white"
            >
              <option value="">Select Target Member</option>
              {activeMembers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2.5 rounded-xl transition-colors shadow-xs"
            >
              Reassign Workload
            </button>
          </div>
        </form>

        {reassignSuccessMsg && (
          <p className="text-xs font-bold text-emerald-600 flex items-center gap-1 pt-1">
            <CheckCircle2 className="w-4 h-4" />
            <span>Leads reassigned successfully!</span>
          </p>
        )}
      </div>

      {/* Activity Logs Timeline */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-slate-700" />
            <h3 className="text-base font-extrabold text-slate-900">Recent Audit Logs</h3>
          </div>
          <span className="text-xs text-slate-400">Live system activity</span>
        </div>

        <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto pr-1">
          {activityLogs.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-3 text-center">No activity recorded</p>
          ) : (
            activityLogs.map((log) => (
              <div key={log.id} className="py-2.5 flex items-start justify-between text-xs">
                <div>
                  <p className="font-bold text-slate-900">{log.description}</p>
                  <p className="text-slate-500">By: {log.memberName} • Lead: {log.leadName}</p>
                </div>
                <span className="text-[10px] text-slate-400 shrink-0">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Clear Demo Data & Data Reset Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Option A: Clear Demo Data */}
        <div className="bg-rose-50/70 border border-rose-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between space-y-3">
          <div>
            <h4 className="font-extrabold text-rose-900 text-sm">Clear Demo Data</h4>
            <p className="text-xs text-rose-700 mt-1">
              Removes all sample demo leads and activity logs so you can enter real team data from scratch.
            </p>
          </div>

          <button
            onClick={handleClearDemoData}
            className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-colors shadow-xs flex items-center justify-center gap-1.5 self-start"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Demo Data</span>
          </button>
        </div>

        {/* Option B: Restore Default Demo Data */}
        <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between space-y-3">
          <div>
            <h4 className="font-extrabold text-amber-900 text-sm">Restore Sample Demo Data</h4>
            <p className="text-xs text-amber-700 mt-1">
              Restores original sample leads, team members, and activity logs for testing/evaluation.
            </p>
          </div>

          <button
            onClick={() => {
              if (confirm('Are you sure you want to reset all data back to original sample state?')) {
                resetAllData();
                alert('Sample data restored.');
              }
            }}
            className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-colors shadow-xs flex items-center justify-center gap-1.5 self-start"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </div>

      {/* Edit Member Modal */}
      {editingMember && (
        <EditMemberModal
          member={editingMember}
          onClose={() => setEditingMember(null)}
        />
      )}
    </div>
  );
};

