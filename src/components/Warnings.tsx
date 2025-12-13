import React, { useState, useEffect } from 'react';
import { apiClient } from '../api/client';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { SharedUserProfile } from '../api/shared-config';
import { WarningModal } from './WarningModal';

interface Warning extends SharedUserProfile {
  warningId: number;
  type: string;
  severity: string;
  message: string;
  issuedBy: string;
  status: string;
  warningDate: string;
}

export function Warnings() {
  const [selectedWarning, setSelectedWarning] = useState<Warning | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [selectedUserForWarning, setSelectedUserForWarning] = useState<Warning | null>(null);

  const [filterSeverity, setFilterSeverity] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [warnings, setWarnings] = useState<Warning[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWarnings();
  }, []);

  const loadWarnings = async () => {
    try {
      setLoading(true);
      // Fetch real users and map to warning structure
      const users = await apiClient.getUsers();

      const mappedWarnings: Warning[] = users.map((user, index) => ({
        ...user,
        warningId: index + 1, // Generate a temporary ID for the view
        type: 'N/A',
        severity: 'low', // Default severity
        message: 'No warning details available.',
        issuedBy: 'System',
        status: user.is_active ? 'Active' : 'Inactive',
        warningDate: user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'
      }));

      setWarnings(mappedWarnings);
    } catch (error) {
      console.error('Failed to load users for warnings:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredWarnings = warnings.filter(warning => {
    const matchesSeverity = filterSeverity === 'all' || warning.severity === filterSeverity;
    const matchesSearch = (warning.username || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (warning.email || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSeverity && matchesSearch;
  });

  const handleViewDetails = (warning: Warning) => {
    setSelectedWarning(warning);
    setShowDetailModal(true);
  };

  const handleIssueWarning = (user: Warning) => {
    setSelectedUserForWarning(user);
    setShowIssueModal(true);
  };

  const severityColors = {
    low: { bg: 'bg-[#4CAF50]/10', text: 'text-[#4CAF50]' },
    medium: { bg: 'bg-[#f39c12]/10', text: 'text-[#f39c12]' },
    high: { bg: 'bg-[#FF6B6B]/10', text: 'text-[#FF6B6B]' },
    critical: { bg: 'bg-[#F44336]/10', text: 'text-[#F44336]' }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="mb-2">Warnings & Notifications</h1>
        <p className="text-[#757575]">Track and manage all issued warnings and user notifications</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-[#E0E0E0]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[#757575]">Total Users</span>
            <div className="w-10 h-10 rounded-lg bg-[#3498db]/10 flex items-center justify-center">
              <AlertIcon className="w-5 h-5 text-[#3498db]" />
            </div>
          </div>
          <h2>{warnings.length}</h2>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-[#E0E0E0]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[#757575]">Active Users</span>
            <div className="w-10 h-10 rounded-lg bg-[#f39c12]/10 flex items-center justify-center">
              <BellIcon className="w-5 h-5 text-[#f39c12]" />
            </div>
          </div>
          <h2>{warnings.filter(w => w.status === 'Active').length}</h2>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-[#E0E0E0]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[#757575]">Critical</span>
            <div className="w-10 h-10 rounded-lg bg-[#F44336]/10 flex items-center justify-center">
              <WarningIcon className="w-5 h-5 text-[#F44336]" />
            </div>
          </div>
          <h2>{warnings.filter(w => w.severity === 'critical').length}</h2>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-[#E0E0E0]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[#757575]">This Month</span>
            <div className="w-10 h-10 rounded-lg bg-[#4CAF50]/10 flex items-center justify-center">
              <CalendarIcon className="w-5 h-5 text-[#4CAF50]" />
            </div>
          </div>
          <h2>{warnings.length}</h2>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-[#E0E0E0] mb-6">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-[#757575] mb-2">Search Users</label>
            <Input
              placeholder="Search by user or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-[#757575] mb-2">Filter by Severity</label>
            <Select value={filterSeverity} onValueChange={setFilterSeverity}>
              <SelectTrigger>
                <SelectValue placeholder="All Severities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severities</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="block text-[#757575] mb-2">Date Range</label>
            <Select defaultValue="all">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Warnings Table */}
      <div className="bg-white rounded-xl shadow-sm border border-[#E0E0E0] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#FAFAFA] border-b border-[#E0E0E0]">
              <tr>
                <th className="px-6 py-4 text-left text-[#757575]">User</th>
                <th className="px-6 py-4 text-left text-[#757575]">Type</th>
                <th className="px-6 py-4 text-left text-[#757575]">Severity</th>
                <th className="px-6 py-4 text-left text-[#757575]">Issued By</th>
                <th className="px-6 py-4 text-left text-[#757575]">Date</th>
                <th className="px-6 py-4 text-left text-[#757575]">Status</th>
                <th className="px-6 py-4 text-left text-[#757575]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredWarnings.map((warning) => (
                <tr
                  key={warning.warningId}
                  className="border-b border-[#EEEEEE] last:border-0 hover:bg-[#FAFAFA] transition-colors"
                >
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-[#000000]">{warning.username || 'Unknown User'}</p>
                      <p className="text-[#757575]">{warning.email || 'No Email'}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 rounded-full bg-[#3498db]/10 text-[#3498db]">
                      {warning.type}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full ${severityColors[warning.severity as keyof typeof severityColors].bg} ${severityColors[warning.severity as keyof typeof severityColors].text} uppercase`}>
                      {warning.severity}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-[#757575]">{warning.issuedBy}</td>
                  <td className="px-6 py-4 text-[#757575]">{warning.warningDate}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full ${warning.status === 'Active' ? 'bg-[#4CAF50]/10 text-[#4CAF50]' :
                      'bg-[#f39c12]/10 text-[#f39c12]'
                      }`}>
                      {warning.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleViewDetails(warning)}
                        className="p-2 text-[#3498db] hover:bg-[#3498db]/10 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <EyeIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleIssueWarning(warning)}
                        className="p-2 text-[#757575] hover:bg-[#757575]/10 rounded-lg transition-colors"
                        title="Send Notification"
                      >
                        <SendIcon className="w-4 h-4" />
                      </button>
                      {warning.status === 'Active' && (
                        <button
                          className="p-2 text-[#4CAF50] hover:bg-[#4CAF50]/10 rounded-lg transition-colors"
                          title="Mark as Resolved"
                        >
                          <CheckIcon className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showDetailModal && selectedWarning && (
        <WarningDetailModal warning={selectedWarning} onClose={() => {
          setShowDetailModal(false);
          setSelectedWarning(null);
        }} />
      )}

      {showIssueModal && selectedUserForWarning && (
        <WarningModal
          user={selectedUserForWarning}
          onClose={() => {
            setShowIssueModal(false);
            setSelectedUserForWarning(null);
          }}
        />
      )}
    </div>
  );
}

function WarningDetailModal({ warning, onClose }: { warning: Warning, onClose: () => void }) {
  const severityColors = {
    low: { bg: 'bg-[#4CAF50]/10', border: 'border-[#4CAF50]/20', text: 'text-[#4CAF50]' },
    medium: { bg: 'bg-[#f39c12]/10', border: 'border-[#f39c12]/20', text: 'text-[#f39c12]' },
    high: { bg: 'bg-[#FF6B6B]/10', border: 'border-[#FF6B6B]/20', text: 'text-[#FF6B6B]' },
    critical: { bg: 'bg-[#F44336]/10', border: 'border-[#F44336]/20', text: 'text-[#F44336]' }
  };

  const colors = severityColors[warning.severity as keyof typeof severityColors];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-in fade-in">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-auto animate-in slide-in-from-bottom-4">
        <div className="p-6 border-b border-[#E0E0E0] flex items-center justify-between">
          <h2>Warning Details</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#FAFAFA] rounded-lg transition-colors"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className={`${colors.bg} border ${colors.border} rounded-lg p-4`}>
            <div className="flex items-start gap-3">
              <AlertIcon className={`w-5 h-5 ${colors.text} mt-0.5`} />
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h3 className={colors.text}>{warning.type}</h3>
                  <span className={`px-3 py-1 rounded-full ${colors.bg} ${colors.text} uppercase`}>
                    {warning.severity}
                  </span>
                </div>
                <p className="text-[#000000]">{warning.message}</p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-[#FAFAFA] rounded-lg">
              <span className="text-[#757575]">Warning ID:</span>
              <span>#{warning.warningId}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-[#FAFAFA] rounded-lg">
              <span className="text-[#757575]">User:</span>
              <span>{warning.username} ({warning.email})</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-[#FAFAFA] rounded-lg">
              <span className="text-[#757575]">Issued By:</span>
              <span>{warning.issuedBy}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-[#FAFAFA] rounded-lg">
              <span className="text-[#757575]">Date & Time:</span>
              <span>{warning.warningDate}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-[#FAFAFA] rounded-lg">
              <span className="text-[#757575]">Status:</span>
              <span className={`px-3 py-1 rounded-full ${warning.status === 'Active' ? 'bg-[#4CAF50]/10 text-[#4CAF50]' :
                'bg-[#f39c12]/10 text-[#f39c12]'
                }`}>
                {warning.status}
              </span>
            </div>
          </div>

          <div className="bg-[#2196F3]/10 border border-[#2196F3]/20 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <InfoIcon className="w-5 h-5 text-[#2196F3] mt-0.5" />
              <div>
                <p className="text-[#2196F3]">Notification Status</p>
                <p className="text-[#757575] mt-1">Email notification sent to user. In-app notification delivered.</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-3">Actions History</h3>
            <div className="space-y-2">
              <div className="flex items-start gap-3 p-3 bg-[#FAFAFA] rounded-lg">
                <div className="w-2 h-2 rounded-full bg-[#3498db] mt-2"></div>
                <div className="flex-1">
                  <p className="text-[#000000]">Warning issued</p>
                  <p className="text-[#757575]">{warning.warningDate} by {warning.issuedBy}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-[#FAFAFA] rounded-lg">
                <div className="w-2 h-2 rounded-full bg-[#4CAF50] mt-2"></div>
                <div className="flex-1">
                  <p className="text-[#000000]">Email notification sent</p>
                  <p className="text-[#757575]">{warning.warningDate}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-[#E0E0E0] flex gap-3 justify-end">
          <Button
            onClick={onClose}
            className="bg-white hover:bg-[#FAFAFA] text-[#757575] border border-[#E0E0E0] rounded-lg"
          >
            Close
          </Button>
          <Button className="bg-[#3498db] hover:bg-[#2980b9] text-white rounded-lg">
            <SendIcon className="w-4 h-4 mr-2" />
            Resend Notification
          </Button>
          {warning.status === 'Active' && (
            <Button className="bg-[#4CAF50] hover:bg-[#45a049] text-white rounded-lg">
              Mark as Resolved
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function AlertIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4" /><path d="M12 17h.01" />
    </svg>
  );
}

function BellIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}

function WarningIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
    </svg>
  );
}

function CalendarIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
      <path d="M16 2v4" />
      <path d="M8 2v4" />
      <path d="M3 10h18" />
    </svg>
  );
}

function EyeIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function SendIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="m22 2-7 20-4-9-9-4Z" />
      <path d="M22 2 11 13" />
    </svg>
  );
}

function CheckIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function XIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

function InfoIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  );
}

