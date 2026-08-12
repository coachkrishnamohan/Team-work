import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Lead, ActivityType, LeadStatus } from '../types';
import { 
  X, 
  Phone, 
  MessageSquare, 
  Clock, 
  FileText, 
  User, 
  Calendar, 
  CheckCircle2, 
  Send,
  Trash2,
  Tag
} from 'lucide-react';

interface LeadDetailModalProps {
  lead: Lead;
  onClose: () => void;
}

export const LeadDetailModal: React.FC<LeadDetailModalProps> = ({ lead, onClose }) => {
  const { 
    currentUser, 
    teamMembers, 
    activityLogs, 
    addLeadActivity, 
    updateLead, 
    deleteLead 
  } = useApp();

  const todayStr = new Date().toISOString().split('T')[0];

  const [activeAction, setActiveAction] = useState<ActivityType>('Call');
  const [description, setDescription] = useState('');
  const [nextFollowUpDate, setNextFollowUpDate] = useState(lead.followUpDate || todayStr);
  const [selectedStatus, setSelectedStatus] = useState<LeadStatus>(lead.status);
  const [assignedMemberId, setAssignedMemberId] = useState(lead.assignedMemberId);
  const [notesInput, setNotesInput] = useState(lead.notes || '');
  const [isEditingNotes, setIsEditingNotes] = useState(false);

  const cleanPhone = lead.phone.replace(/[^0-9+]/g, '');

  // Activity history for this lead
  const leadHistory = activityLogs
    .filter((log) => log.leadId === lead.id)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const handleRecordActivity = (e: React.FormEvent) => {
    e.preventDefault();
    const actionDesc = description.trim() || `${activeAction} completed with lead`;

    let newStatus: LeadStatus | undefined = undefined;
    if (activeAction === 'Call' || activeAction === 'WhatsApp Message') {
      if (lead.status === 'New') newStatus = 'Contacted';
    } else if (activeAction === 'Follow-up') {
      if (lead.status === 'New' || lead.status === 'Contacted') newStatus = 'Follow-up';
    }

    addLeadActivity(lead.id, activeAction, actionDesc, nextFollowUpDate, newStatus);
    setDescription('');
  };

  const handleStatusChange = (status: LeadStatus) => {
    setSelectedStatus(status);
    addLeadActivity(
      lead.id,
      'Status Change',
      `Changed lead status from ${lead.status} to ${status}`,
      undefined,
      status
    );
  };

  const handleAssignChange = (memberId: string) => {
    setAssignedMemberId(memberId);
    const member = teamMembers.find((m) => m.id === memberId);
    if (member) {
      updateLead(lead.id, { assignedMemberId: member.id, assignedMemberName: member.name });
      addLeadActivity(
        lead.id,
        'Note',
        `Reassigned lead to ${member.name}`
      );
    }
  };

  const handleSaveNotes = () => {
    updateLead(lead.id, { notes: notesInput });
    setIsEditingNotes(false);
  };

  const formatDateDisplay = (dateStr: string) => {
    if (!dateStr) return 'Not set';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden my-auto">
        
        {/* Header */}
        <div className="p-4 md:p-5 border-b border-slate-200 flex items-start justify-between bg-slate-50/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-lg md:text-xl font-extrabold text-slate-900">{lead.name}</h3>
              <span className="text-xs font-semibold text-slate-500 bg-slate-200/80 px-2 py-0.5 rounded">
                {lead.source}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
              <span className="font-bold text-indigo-600">{lead.phone}</span>
              {lead.email && <span>• {lead.email}</span>}
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 md:p-5 overflow-y-auto space-y-5 flex-1 text-sm text-slate-700">
          
          {/* Quick Contact & Status Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-indigo-50/50 p-3.5 rounded-xl border border-indigo-100">
            {/* Quick Action Links */}
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                Quick Contact
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={`tel:${cleanPhone}`}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Now</span>
                </a>
                <a
                  href={`https://wa.me/${cleanPhone.replace('+', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Status Dropdown */}
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                Current Status
              </span>
              <select
                value={lead.status}
                onChange={(e) => handleStatusChange(e.target.value as LeadStatus)}
                className="w-full px-3 py-1.5 rounded-lg border border-indigo-200 bg-white font-extrabold text-xs text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="New">New</option>
                <option value="Contacted">Contacted</option>
                <option value="Follow-up">Follow-up</option>
                <option value="Interested">Interested</option>
                <option value="Not Interested">Not Interested</option>
                <option value="Converted">Converted</option>
              </select>
            </div>
          </div>

          {/* Lead Info Details Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <div>
              <span className="text-slate-400 font-medium block">Assigned Member</span>
              {currentUser.role === 'admin' ? (
                <select
                  value={lead.assignedMemberId}
                  onChange={(e) => handleAssignChange(e.target.value)}
                  className="mt-0.5 w-full bg-white font-bold text-slate-900 border border-slate-200 rounded px-1.5 py-1 text-xs"
                >
                  {teamMembers.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              ) : (
                <span className="font-bold text-slate-900 block mt-0.5">{lead.assignedMemberName}</span>
              )}
            </div>

            <div>
              <span className="text-slate-400 font-medium block">Last Contacted</span>
              <span className="font-bold text-slate-900 block mt-0.5">
                {lead.lastContacted ? formatDateDisplay(lead.lastContacted) : 'Not contacted yet'}
              </span>
            </div>

            <div>
              <span className="text-slate-400 font-medium block">Next Follow-up</span>
              <input
                type="date"
                value={lead.followUpDate || ''}
                onChange={(e) => updateLead(lead.id, { followUpDate: e.target.value })}
                className="mt-0.5 bg-white border border-slate-200 font-bold text-slate-900 rounded px-1.5 py-0.5 text-xs w-full"
              />
            </div>

            <div>
              <span className="text-slate-400 font-medium block">Source</span>
              <span className="font-bold text-slate-900 block mt-0.5">{lead.source}</span>
            </div>
          </div>

          {/* Notes Section */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Notes & Information</span>
              {!isEditingNotes ? (
                <button
                  onClick={() => setIsEditingNotes(true)}
                  className="text-xs font-bold text-indigo-600 hover:underline"
                >
                  Edit
                </button>
              ) : (
                <button
                  onClick={handleSaveNotes}
                  className="text-xs font-bold text-emerald-600 hover:underline"
                >
                  Save
                </button>
              )}
            </div>

            {isEditingNotes ? (
              <textarea
                rows={2}
                value={notesInput}
                onChange={(e) => setNotesInput(e.target.value)}
                className="w-full p-2 text-xs rounded border border-slate-300 font-medium text-slate-900"
              />
            ) : (
              <p className="text-xs text-slate-600 italic">
                {lead.notes || 'No notes added yet.'}
              </p>
            )}
          </div>

          {/* Record Activity Form */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
            <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider">
              Record Activity
            </h4>

            {/* Activity Type Selector */}
            <div className="flex flex-wrap gap-1.5">
              {(['Call', 'WhatsApp Message', 'Follow-up', 'Note'] as ActivityType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setActiveAction(type)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    activeAction === type
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            <form onSubmit={handleRecordActivity} className="space-y-3">
              <input
                type="text"
                placeholder={`Describe this ${activeAction.toLowerCase()}...`}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
              />

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs text-slate-600">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Next Follow-up Date:</span>
                  <input
                    type="date"
                    value={nextFollowUpDate}
                    onChange={(e) => setNextFollowUpDate(e.target.value)}
                    className="px-2 py-1 rounded border border-slate-300 text-xs font-bold text-slate-800"
                  />
                </div>

                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Save Activity</span>
                </button>
              </div>
            </form>
          </div>

          {/* Activity History Timeline */}
          <div className="space-y-3 pt-2">
            <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider">
              Activity History ({leadHistory.length})
            </h4>

            {leadHistory.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-2">No activities recorded yet.</p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {leadHistory.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-xl border border-slate-100 bg-slate-50/70 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between font-bold text-slate-800">
                      <span className="inline-flex items-center gap-1 text-indigo-700">
                        {log.actionType}
                      </span>
                      <span className="text-[11px] text-slate-400 font-normal">
                        {log.date || log.timestamp.split('T')[0]} • {log.memberName}
                      </span>
                    </div>
                    <p className="text-slate-600 font-medium">{log.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="p-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          {currentUser.role === 'admin' ? (
            <button
              onClick={() => {
                if (confirm(`Are you sure you want to delete lead "${lead.name}"?`)) {
                  deleteLead(lead.id);
                  onClose();
                }
              }}
              className="text-xs font-bold text-red-600 hover:text-red-800 flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Lead</span>
            </button>
          ) : (
            <span className="text-xs text-slate-400">Team Lead Tracker</span>
          )}

          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs rounded-xl transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
