import { useState } from 'react';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';
import { UserManagement } from './components/UserManagement';
import { ContentModeration } from './components/ForumModeration';
import { HikingSpots } from './components/HikingSpots';
import { Warnings } from './components/Warnings';
import { Settings } from './components/Settings';


export default function App() {
  console.log('App component rendering');
  const [isLoggedIn, setIsLoggedIn] = useState(true); // Set to true for direct admin access
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [notificationCount] = useState(3);

  console.log('App state:', { isLoggedIn, currentPage });

  if (!isLoggedIn) {
    console.log('Showing Login component');
    return <Login onLogin={() => setIsLoggedIn(true)} />;
  }

  console.log('Rendering main app');

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'users':
        return <UserManagement />;
      case 'forum':
        return <ContentModeration />;
      case 'hiking':
        return <HikingSpots />;
      case 'warnings':
        return <Warnings />;
      case 'settings':
        return <Settings />;

      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#FAFAFA]">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-[#E0E0E0] flex flex-col">
        <div className="p-6 border-b border-[#E0E0E0]">
          <h1 className="text-[#3498db]">Ascentra Admin</h1>
        </div>

        <nav className="flex-1 p-4">
          <SidebarItem
            icon="LayoutDashboard"
            label="Dashboard"
            active={currentPage === 'dashboard'}
            onClick={() => setCurrentPage('dashboard')}
          />
          <SidebarItem
            icon="Users"
            label="Users"
            active={currentPage === 'users'}
            onClick={() => setCurrentPage('users')}
          />
          <SidebarItem
            icon="MessageSquare"
            label="Forum"
            active={currentPage === 'forum'}
            onClick={() => setCurrentPage('forum')}
          />
          <SidebarItem
            icon="Mountain"
            label="Hiking Spots"
            active={currentPage === 'hiking'}
            onClick={() => setCurrentPage('hiking')}
          />

          <SidebarItem
            icon="AlertTriangle"
            label="Warnings"
            active={currentPage === 'warnings'}
            onClick={() => setCurrentPage('warnings')}
            badge={notificationCount}
          />
          <SidebarItem
            icon="Settings"
            label="Settings"
            active={currentPage === 'settings'}
            onClick={() => setCurrentPage('settings')}
          />
        </nav>

        <div className="p-4 border-t border-[#E0E0E0]">
          <button
            onClick={() => setIsLoggedIn(false)}
            className="w-full px-4 py-2 text-[#757575] hover:bg-[#FAFAFA] rounded-lg transition-colors flex items-center gap-2"
          >
            <LogOutIcon className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {renderPage()}
      </main>
    </div>
  );
}

function SidebarItem({ icon, label, active, onClick, badge }: any) {
  const iconMap: any = {
    LayoutDashboard: <LayoutDashboardIcon className="w-5 h-5" />,
    Users: <UsersIcon className="w-5 h-5" />,
    MessageSquare: <MessageSquareIcon className="w-5 h-5" />,
    Mountain: <MountainIcon className="w-5 h-5" />,
    Map: <MapIcon className="w-5 h-5" />,
    AlertTriangle: <AlertTriangleIcon className="w-5 h-5" />,
    Settings: <SettingsIcon className="w-5 h-5" />
  };

  return (
    <button
      onClick={onClick}
      className={`w-full px-4 py-3 rounded-lg flex items-center gap-3 transition-colors mb-1 relative ${active
        ? 'bg-[#3498db] text-white'
        : 'text-[#757575] hover:bg-[#FAFAFA]'
        }`}
    >
      {iconMap[icon]}
      <span>{label}</span>
      {badge && badge > 0 && (
        <span className="absolute right-3 bg-[#F44336] text-white rounded-full w-5 h-5 flex items-center justify-center">
          {badge}
        </span>
      )}
    </button>
  );
}

function LayoutDashboardIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect width="7" height="9" x="3" y="3" rx="1" />
      <rect width="7" height="5" x="14" y="3" rx="1" />
      <rect width="7" height="9" x="14" y="12" rx="1" />
      <rect width="7" height="5" x="3" y="16" rx="1" />
    </svg>
  );
}

function UsersIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function MessageSquareIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function MountainIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="m8 3 4 8 5-5 5 15H2L8 3z" />
    </svg>
  );
}

function AlertTriangleIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}

function SettingsIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function LogOutIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" x2="9" y1="12" y2="12" />
    </svg>
  );
}

function MapIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
      <line x1="8" y1="2" x2="8" y2="18" />
      <line x1="16" y1="6" x2="16" y2="22" />
    </svg>
  );
}
