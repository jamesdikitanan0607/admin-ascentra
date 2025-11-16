import React, { useState, useEffect } from 'react';
import { apiClient } from '../api/client';
import { SharedUserProfile as User } from '../api/shared-config';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Edit, AlertTriangle, Ban, Check, Search, Filter } from "lucide-react";
import { UserModal } from './UserModal';
import { WarningModal } from './WarningModal';

export function UserManagement() {
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [filterRole, setFilterRole] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const userData = await apiClient.getUsers();
      setUsers(userData);
    } catch (error) {
      console.error('Failed to load users:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesRole = filterRole === 'all' || user.hiking_experience === filterRole;
    const matchesStatus = filterStatus === 'all' || user.is_active === (filterStatus === 'Active');
    const matchesSearch = searchQuery === '' || 
      user.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.full_name?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRole && matchesStatus && matchesSearch;
  });

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setShowUserModal(true);
  };

  const handleIssueWarning = (user: User) => {
    setSelectedUser(user);
    setShowWarningModal(true);
  };

  const handleToggleUserStatus = async (user: User) => {
    try {
      await apiClient.updateUser(user.id, { 
        is_active: !user.is_active 
      });
      await loadUsers();
    } catch (error) {
      console.error('Failed to update user status:', error);
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="mb-2">User Management</h1>
        <p className="text-[#757575]">Manage user accounts, roles, and access permissions</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-[#E0E0E0] mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#757575]" />
              <Input
                type="text"
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-[#E0E0E0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3498db]"
              />
            </div>
          </div>
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="px-4 py-2 border border-[#E0E0E0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3498db]"
          >
            <option value="all">All Experience Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
            <option value="Expert">Expert</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-[#E0E0E0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3498db]"
          >
            <option value="all">All Status</option>
            <option value="Active">Active</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <div className="text-[#757575]">Loading users...</div>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-[#E0E0E0] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#FAFAFA] border-b border-[#E0E0E0]">
                <tr>
                  <th className="px-6 py-4 text-left text-[#757575]">User</th>
                  <th className="px-6 py-4 text-left text-[#757575]">User ID</th>
                  <th className="px-6 py-4 text-left text-[#757575]">Experience</th>
                  <th className="px-6 py-4 text-left text-[#757575]">Total Hikes</th>
                  <th className="px-6 py-4 text-left text-[#757575]">Distance</th>
                  <th className="px-6 py-4 text-left text-[#757575]">Status</th>
                  <th className="px-6 py-4 text-left text-[#757575]">Join Date</th>
                  <th className="px-6 py-4 text-left text-[#757575]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-[#EEEEEE] last:border-0 hover:bg-[#FAFAFA] transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#3498db] flex items-center justify-center text-white">
                          {user.avatar_url ? (
                            <img src={user.avatar_url} alt={user.username} className="w-full h-full rounded-full object-cover" />
                          ) : (
                            <span>{user.username?.charAt(0) || 'U'}</span>
                          )}
                        </div>
                        <div>
                          <div className="font-medium text-[#212121]">{user.username}</div>
                          <div className="text-sm text-[#757575]">{user.full_name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 text-xs rounded-full bg-[#E3F2FD] text-[#1976D2]">
                        {user.hiking_experience || 'Not specified'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[#424242]">{user.total_hikes || 0}</td>
                    <td className="px-6 py-4 text-[#424242]">{user.total_distance ? `${user.total_distance} km` : '0 km'}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        user.is_active ? 'bg-[#E8F5E9] text-[#2E7D32]' : 'bg-[#FFEBEE] text-[#D32F2F]'
                      }`}>
                        {user.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[#424242]">
                      {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEditUser(user)}
                          className="p-1 hover:bg-[#F5F5F5] rounded transition-colors"
                          title="Edit user"
                        >
                          <Edit className="w-4 h-4 text-[#616161]" />
                        </button>
                        <button
                          onClick={() => handleIssueWarning(user)}
                          className="p-1 hover:bg-[#F5F5F5] rounded transition-colors"
                          title="Issue warning"
                        >
                          <AlertTriangle className="w-4 h-4 text-[#FF9800]" />
                        </button>
                        <button
                          onClick={() => handleToggleUserStatus(user)}
                          className={`p-1 hover:bg-[#F5F5F5] rounded transition-colors ${
                            user.is_active ? 'text-[#D32F2F]' : 'text-[#2E7D32]'
                          }`}
                          title={user.is_active ? 'Deactivate user' : 'Activate user'}
                        >
                          {user.is_active ? <Ban className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showUserModal && selectedUser && (
        <UserModal
          user={selectedUser}
          onClose={() => {
            setShowUserModal(false);
            setSelectedUser(null);
          }}
        />
      )}

      {showWarningModal && selectedUser && (
        <WarningModal
          user={selectedUser}
          onClose={() => {
            setShowWarningModal(false);
            setSelectedUser(null);
          }}
        />
      )}
    </div>
  );
}

function PlusIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M5 12h14"/><path d="M12 5v14"/>
    </svg>
  );
}

function EditIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>
      <path d="m15 5 4 4"/>
    </svg>
  );
}

function AlertIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
      <path d="M12 9v4"/><path d="M12 17h.01"/>
    </svg>
  );
}

function EyeIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  );
}

function BanIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="10"/>
      <path d="m4.9 4.9 14.2 14.2"/>
    </svg>
  );
}

function CheckIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M20 6 9 17l-5-5"/>
    </svg>
  );
}
