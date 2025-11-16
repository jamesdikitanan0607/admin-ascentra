import React, { useState, useEffect } from 'react';
import { apiClient } from '../api/client';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';

export function Settings() {
  const [activeTab, setActiveTab] = useState('roles');
  const [adminUsers, setAdminUsers] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [warningTemplates] = useState([
    { id: 1, name: 'Spam Warning', type: 'spam', message: 'Your account has been flagged for posting spam content. Please review our community guidelines.' },
    { id: 2, name: 'Inappropriate Content', type: 'inappropriate', message: 'Your recent post/comment contains inappropriate content that violates our community standards.' },
    { id: 3, name: 'Harassment', type: 'harassment', message: 'You have been reported for harassment. This behavior is not tolerated in our community.' },
    { id: 4, name: 'Misinformation', type: 'misinformation', message: 'You have shared misleading or false information. Please ensure all shared content is accurate.' },
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettingsData();
  }, []);

  const loadSettingsData = async () => {
    try {
      setLoading(true);
      // For now, we'll use mock data for admin users and audit logs
      // These would need to be implemented in the backend
      setAdminUsers([
        { id: 1, name: 'Rachel Green', email: 'rachel.g@ascentra.com', role: 'Admin', permissions: ['Full Access'], joinedDate: '2023-08-01' },
        { id: 2, name: 'Mike Chen', email: 'mike.c@ascentra.com', role: 'Moderator', permissions: ['Manage Content', 'Issue Warnings'], joinedDate: '2023-11-20' },
      ]);
      
      setAuditLogs([
        { id: 1, action: 'User Suspended', admin: 'Rachel Green', target: 'John Doe', timestamp: '2024-11-15 10:30 AM', details: 'Suspended for violating community guidelines' },
        { id: 2, action: 'Warning Issued', admin: 'Mike Chen', target: 'Emily Davis', timestamp: '2024-11-14 03:15 PM', details: 'Warning for inappropriate content' },
        { id: 3, action: 'Post Deleted', admin: 'Rachel Green', target: 'Post #8392', timestamp: '2024-11-13 09:45 AM', details: 'Spam content removed' },
        { id: 4, action: 'Hiking Spot Added', admin: 'Rachel Green', target: 'Mount Rainier Summit Trail', timestamp: '2024-11-12 02:20 PM', details: 'New hiking spot added to database' },
        { id: 5, action: 'User Role Changed', admin: 'Rachel Green', target: 'Mike Chen', timestamp: '2024-11-10 11:00 AM', details: 'Promoted to Moderator' },
        { id: 6, action: 'Content Approved', admin: 'Mike Chen', target: 'Post #8380', timestamp: '2024-11-09 04:30 PM', details: 'Reviewed and approved reported content' },
      ]);
    } catch (error) {
      console.error('Failed to load settings data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="mb-2">Settings & Admin Tools</h1>
        <p className="text-[#757575]">Manage roles, templates, and system configuration</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="bg-white border border-[#E0E0E0] p-1 rounded-lg">
          <TabsTrigger value="roles" className="rounded-lg">
            Role Management
          </TabsTrigger>
          <TabsTrigger value="templates" className="rounded-lg">
            Warning Templates
          </TabsTrigger>
          <TabsTrigger value="audit" className="rounded-lg">
            Audit Log
          </TabsTrigger>
        </TabsList>

        <TabsContent value="roles">
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-[#E0E0E0]">
              <div className="flex items-center justify-between mb-6">
                <h2>Admin & Moderator Roles</h2>
                <Button className="bg-[#3498db] hover:bg-[#2980b9] text-white rounded-lg">
                  <PlusIcon className="w-4 h-4 mr-2" />
                  Add Admin User
                </Button>
              </div>

              <div className="space-y-4">
                {adminUsers.map((admin) => (
                  <div key={admin.id} className="p-4 border border-[#E0E0E0] rounded-lg hover:bg-[#FAFAFA] transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-full bg-[#3498db] flex items-center justify-center text-white">
                          {admin.name.charAt(0)}
                        </div>
                        <div>
                          <h3 className="mb-1">{admin.name}</h3>
                          <p className="text-[#757575] mb-2">{admin.email}</p>
                          <div className="flex items-center gap-2">
                            <span className={`px-3 py-1 rounded-full ${
                              admin.role === 'Admin' ? 'bg-[#F44336]/10 text-[#F44336]' :
                              'bg-[#f39c12]/10 text-[#f39c12]'
                            }`}>
                              {admin.role}
                            </span>
                            <span className="text-[#757575]">Joined {admin.joinedDate}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button className="bg-white hover:bg-[#FAFAFA] text-[#3498db] border border-[#E0E0E0] rounded-lg">
                          <EditIcon className="w-4 h-4 mr-2" />
                          Edit
                        </Button>
                        <Button className="bg-white hover:bg-[#FAFAFA] text-[#F44336] border border-[#E0E0E0] rounded-lg">
                          <TrashIcon className="w-4 h-4 mr-2" />
                          Remove
                        </Button>
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-[#EEEEEE]">
                      <p className="text-[#757575] mb-2">Permissions:</p>
                      <div className="flex flex-wrap gap-2">
                        {admin.permissions.map((permission: string, i: number) => (
                          <span key={i} className="px-3 py-1 bg-[#4CAF50]/10 text-[#4CAF50] rounded-full">
                            {permission}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-[#E0E0E0]">
              <h2 className="mb-4">Permission Groups</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 border border-[#E0E0E0] rounded-lg">
                  <h3 className="mb-2 text-[#F44336]">Admin Permissions</h3>
                  <ul className="space-y-2 text-[#757575]">
                    <li className="flex items-center gap-2">
                      <CheckIcon className="w-4 h-4 text-[#4CAF50]" />
                      Full system access
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckIcon className="w-4 h-4 text-[#4CAF50]" />
                      Manage all users
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckIcon className="w-4 h-4 text-[#4CAF50]" />
                      Manage content & moderation
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckIcon className="w-4 h-4 text-[#4CAF50]" />
                      Issue & manage warnings
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckIcon className="w-4 h-4 text-[#4CAF50]" />
                      Manage hiking spots & trails
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckIcon className="w-4 h-4 text-[#4CAF50]" />
                      View audit logs
                    </li>
                  </ul>
                </div>
                <div className="p-4 border border-[#E0E0E0] rounded-lg">
                  <h3 className="mb-2 text-[#f39c12]">Moderator Permissions</h3>
                  <ul className="space-y-2 text-[#757575]">
                    <li className="flex items-center gap-2">
                      <CheckIcon className="w-4 h-4 text-[#4CAF50]" />
                      Manage content & moderation
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckIcon className="w-4 h-4 text-[#4CAF50]" />
                      Issue warnings
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckIcon className="w-4 h-4 text-[#4CAF50]" />
                      Review reported content
                    </li>
                    <li className="flex items-center gap-2">
                      <XIcon className="w-4 h-4 text-[#F44336]" />
                      Manage users
                    </li>
                    <li className="flex items-center gap-2">
                      <XIcon className="w-4 h-4 text-[#F44336]" />
                      Manage hiking spots
                    </li>
                    <li className="flex items-center gap-2">
                      <XIcon className="w-4 h-4 text-[#F44336]" />
                      View audit logs
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="templates">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-[#E0E0E0]">
            <div className="flex items-center justify-between mb-6">
              <h2>Warning Message Templates</h2>
              <Button className="bg-[#3498db] hover:bg-[#2980b9] text-white rounded-lg">
                <PlusIcon className="w-4 h-4 mr-2" />
                Create Template
              </Button>
            </div>

            <div className="space-y-4">
              {warningTemplates.map((template) => (
                <div key={template.id} className="p-4 border border-[#E0E0E0] rounded-lg hover:bg-[#FAFAFA] transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="mb-1">{template.name}</h3>
                      <span className="px-3 py-1 rounded-full bg-[#3498db]/10 text-[#3498db]">
                        {template.type}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Button className="bg-white hover:bg-[#FAFAFA] text-[#3498db] border border-[#E0E0E0] rounded-lg">
                        <EditIcon className="w-4 h-4 mr-2" />
                        Edit
                      </Button>
                      <Button className="bg-white hover:bg-[#FAFAFA] text-[#F44336] border border-[#E0E0E0] rounded-lg">
                        <TrashIcon className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-[#757575] bg-[#FAFAFA] p-3 rounded-lg">{template.message}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-6 border-t border-[#E0E0E0]">
              <h3 className="mb-4">Create New Template</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="template-name">Template Name</Label>
                    <Input
                      id="template-name"
                      placeholder="e.g., Spam Warning"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="template-type">Type</Label>
                    <Input
                      id="template-type"
                      placeholder="e.g., spam"
                      className="mt-1"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="template-message">Message</Label>
                  <Textarea
                    id="template-message"
                    placeholder="Enter the warning message template..."
                    className="mt-1 min-h-24"
                  />
                </div>
                <Button className="bg-[#3498db] hover:bg-[#2980b9] text-white rounded-lg">
                  Save Template
                </Button>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="audit">
          <div className="bg-white rounded-xl shadow-sm border border-[#E0E0E0] overflow-hidden">
            <div className="p-6 border-b border-[#E0E0E0]">
              <h2>Admin Action Audit Log</h2>
              <p className="text-[#757575] mt-1">Track all administrative actions and system changes</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[#FAFAFA] border-b border-[#E0E0E0]">
                  <tr>
                    <th className="px-6 py-4 text-left text-[#757575]">Action</th>
                    <th className="px-6 py-4 text-left text-[#757575]">Admin</th>
                    <th className="px-6 py-4 text-left text-[#757575]">Target</th>
                    <th className="px-6 py-4 text-left text-[#757575]">Timestamp</th>
                    <th className="px-6 py-4 text-left text-[#757575]">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map((log) => (
                    <tr
                      key={log.id}
                      className="border-b border-[#EEEEEE] last:border-0 hover:bg-[#FAFAFA] transition-colors"
                    >
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full ${
                          log.action.includes('Suspended') || log.action.includes('Deleted') ? 'bg-[#F44336]/10 text-[#F44336]' :
                          log.action.includes('Warning') ? 'bg-[#f39c12]/10 text-[#f39c12]' :
                          log.action.includes('Approved') || log.action.includes('Added') ? 'bg-[#4CAF50]/10 text-[#4CAF50]' :
                          'bg-[#3498db]/10 text-[#3498db]'
                        }`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="px-6 py-4">{log.admin}</td>
                      <td className="px-6 py-4 text-[#757575]">{log.target}</td>
                      <td className="px-6 py-4 text-[#757575]">{log.timestamp}</td>
                      <td className="px-6 py-4 text-[#757575]">{log.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t border-[#E0E0E0] flex items-center justify-between">
              <p className="text-[#757575]">Showing 6 of 156 entries</p>
              <div className="flex gap-2">
                <Button className="bg-white hover:bg-[#FAFAFA] text-[#757575] border border-[#E0E0E0] rounded-lg">
                  Previous
                </Button>
                <Button className="bg-white hover:bg-[#FAFAFA] text-[#757575] border border-[#E0E0E0] rounded-lg">
                  Next
                </Button>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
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

function TrashIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 6h18"/>
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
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

function XIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M18 6 6 18"/>
      <path d="m6 6 12 12"/>
    </svg>
  );
}
