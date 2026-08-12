import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Lead, LeadStatus } from '../types';
import { LeadDetailModal } from './LeadDetailModal';
import { 
  Search, 
  Plus, 
  Phone, 
  MessageSquare, 
  User, 
  Calendar, 
  Trash2,
  CheckCircle2,
  Clock,
  Sparkles,
  Trophy,
  PhoneCall,
  LayoutList,
  LayoutGrid
} from 'lucide-react';

interface LeadsViewProps {
  onOpenAddLead: () => void;
}

export const LeadsView: React.FC<LeadsViewProps> = ({ onOpenAddLead }) => {
  const { leads, teamMembers, addLeadActivity, updateLead, deleteLead, currentUser } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedMember, setSelectedMember] = useState<string>('all');
  const [selectedLeadForDetail, setSelectedLeadForDetail] = useState<Lead | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  // Filter leads (Admins see all leads, Team Members see their assigned leads)
  const baseLeads = currentUser.role === 'admin' 
    ? leads 
    : leads.filter((l) => l.assignedMemberId === currentUser.id);

  const filteredLeads = baseLeads.filter((lead) => {
    const matchesSearch =
      lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.phone.includes(searchTerm) ||
      lead.source.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.notes.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = selectedStatus === 'all' || lead.status === selectedStatus;
    const matchesMember = selectedMember === 'all' || lead.assignedMemberId === selectedMember;

    return matchesSearch && matchesStatus && matchesMember;
  });

  const getStatusBadge = (status: LeadStatus) => {
    switch (status) {
      case 'New':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Contacted':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'Follow-up':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Interested':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Not Interested':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'Converted':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    }
  };

  // Quick Action Handlers
  const handleQuickContact = (e: React.MouseEvent, leadId: string) => {
    e.stopPropagation();
    addLeadActivity(leadId, 'Call', 'Quick Contact logged', undefined, 'Contacted');
  };

  const handleQuickFollowup = (e: React.MouseEvent, leadId: string) => {
    e.stopPropagation();
    addLeadActivity(leadId, 'Follow-up', 'Quick Follow-up completed', undefined, 'Follow-up');
  };

  const handleQuickInterested = (e: React.MouseEvent, leadId: string) => {
    e.stopPropagation();
    addLeadActivity(leadId, 'Status Change', 'Marked lead as Interested', undefined, 'Interested');
  };

  const handleQuickConvert = (e: React.MouseEvent, leadId: string) => {
    e.stopPropagation();
    addLeadActivity(leadId, 'Status Change', 'Converted lead successfully', undefined, 'Converted');
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Top Header & Add Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">Leads List</h2>
          <p className="text-xs text-slate-500">Manage all leads and perform 1-click quick actions</p>
        </div>

        <button
          onClick={onOpenAddLead}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Lead</span>
        </button>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white p-3.5 md:p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-center">
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, phone, notes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
            />
          </div>

          {/* Team Member Filter */}
          <div className="w-full md:w-48">
            {currentUser.role === 'admin' ? (
              <select
                value={selectedMember}
                onChange={(e) => setSelectedMember(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">All Team Members</option>
                {teamMembers
                  .filter((m) => m.status === 'active')
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
              </select>
            ) : (
              <div className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700">
                Assigned to {currentUser.name}
              </div>
            )}
          </div>

          {/* View Toggle */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0 self-end md:self-auto">
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                viewMode === 'table' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-500'
              }`}
              title="Table View"
            >
              <LayoutList className="w-4 h-4" />
              <span className="hidden sm:inline">Table</span>
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                viewMode === 'cards' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-500'
              }`}
              title="Cards View"
            >
              <LayoutGrid className="w-4 h-4" />
              <span className="hidden sm:inline">Cards</span>
            </button>
          </div>
        </div>

        {/* Status Filters Bar */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 text-xs">
          <span className="text-slate-400 font-bold mr-1">Status:</span>
          {[
            { id: 'all', label: 'All' },
            { id: 'New', label: 'New' },
            { id: 'Contacted', label: 'Contacted' },
            { id: 'Follow-up', label: 'Follow-up' },
            { id: 'Interested', label: 'Interested' },
            { id: 'Converted', label: 'Converted' },
          ].map((st) => (
            <button
              key={st.id}
              onClick={() => setSelectedStatus(st.id)}
              className={`px-3 py-1 rounded-xl transition-all font-bold ${
                selectedStatus === st.id
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      {filteredLeads.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center space-y-3">
          <p className="text-slate-500 font-medium text-sm">No leads match your search criteria.</p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedStatus('all');
              setSelectedMember('all');
            }}
            className="text-xs font-bold text-indigo-600 hover:underline"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'table' ? (
        /* Simple Table View */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm text-slate-600">
              <thead className="bg-slate-50 text-xs text-slate-500 uppercase font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Name</th>
                  <th className="py-3.5 px-4">Phone</th>
                  <th className="py-3.5 px-4">Assigned To</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Last Contact</th>
                  <th className="py-3.5 px-4">Next Follow-up</th>
                  <th className="py-3.5 px-4 text-center">Quick Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredLeads.map((lead) => {
                  const cleanPhone = lead.phone.replace(/[^0-9+]/g, '');

                  return (
                    <tr
                      key={lead.id}
                      onClick={() => setSelectedLeadForDetail(lead)}
                      className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                    >
                      {/* Name */}
                      <td className="py-3.5 px-4 font-extrabold text-slate-900">
                        {lead.name}
                        {lead.source && (
                          <span className="block text-[10px] font-normal text-slate-400">
                            {lead.source}
                          </span>
                        )}
                      </td>

                      {/* Phone */}
                      <td className="py-3.5 px-4 text-slate-800 font-semibold whitespace-nowrap">
                        {lead.phone}
                      </td>

                      {/* Assigned To */}
                      <td className="py-3.5 px-4 text-slate-700 font-semibold whitespace-nowrap">
                        {lead.assignedMemberName}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full border ${getStatusBadge(
                            lead.status
                          )}`}
                        >
                          {lead.status}
                        </span>
                      </td>

                      {/* Last Contact */}
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                        {lead.lastContacted || 'Not yet'}
                      </td>

                      {/* Next Follow-up */}
                      <td className="py-3.5 px-4 font-bold text-slate-800 whitespace-nowrap">
                        {lead.followUpDate || 'None'}
                      </td>

                      {/* Quick Action Buttons */}
                      <td className="py-3.5 px-4 text-center whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={(e) => handleQuickContact(e, lead.id)}
                            className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs rounded-lg transition-colors"
                            title="Log Contact"
                          >
                            Contact
                          </button>
                          <button
                            onClick={(e) => handleQuickFollowup(e, lead.id)}
                            className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-xs rounded-lg transition-colors"
                            title="Complete Follow-up"
                          >
                            Follow-up
                          </button>
                          <button
                            onClick={(e) => handleQuickInterested(e, lead.id)}
                            className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs rounded-lg transition-colors"
                            title="Mark Interested"
                          >
                            Interested
                          </button>
                          <button
                            onClick={(e) => handleQuickConvert(e, lead.id)}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-lg shadow-xs transition-colors"
                            title="Convert Lead"
                          >
                            Convert
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Cards View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredLeads.map((lead) => {
            const cleanPhone = lead.phone.replace(/[^0-9+]/g, '');

            return (
              <div
                key={lead.id}
                onClick={() => setSelectedLeadForDetail(lead)}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between space-y-3 hover:border-indigo-300 transition-all cursor-pointer"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-base leading-tight">
                        {lead.name}
                      </h3>
                      <p className="text-xs font-semibold text-slate-500 mt-0.5">{lead.phone}</p>
                    </div>

                    <span
                      className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full border ${getStatusBadge(
                        lead.status
                      )}`}
                    >
                      {lead.status}
                    </span>
                  </div>

                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-xs space-y-1 text-slate-600">
                    <div className="flex items-center justify-between">
                      <span>Assigned To:</span>
                      <strong className="text-slate-900">{lead.assignedMemberName}</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Last Contact:</span>
                      <strong className="text-slate-800">{lead.lastContacted || 'Not yet'}</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Next Follow-up:</span>
                      <strong className="text-slate-900">{lead.followUpDate}</strong>
                    </div>
                  </div>
                </div>

                {/* Quick Action Buttons */}
                <div className="pt-2 border-t border-slate-100" onClick={(e) => e.stopPropagation()}>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={(e) => handleQuickContact(e, lead.id)}
                      className="px-2 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs rounded-lg transition-colors text-center"
                    >
                      Contact
                    </button>
                    <button
                      onClick={(e) => handleQuickFollowup(e, lead.id)}
                      className="px-2 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-xs rounded-lg transition-colors text-center"
                    >
                      Follow-up
                    </button>
                    <button
                      onClick={(e) => handleQuickInterested(e, lead.id)}
                      className="px-2 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs rounded-lg transition-colors text-center"
                    >
                      Interested
                    </button>
                    <button
                      onClick={(e) => handleQuickConvert(e, lead.id)}
                      className="px-2 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-lg transition-colors text-center shadow-xs"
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

      {/* Detail Modal */}
      {selectedLeadForDetail && (
        <LeadDetailModal
          lead={selectedLeadForDetail}
          onClose={() => setSelectedLeadForDetail(null)}
        />
      )}
    </div>
  );
};
