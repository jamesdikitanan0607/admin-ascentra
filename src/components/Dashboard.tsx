import React, { useState, useEffect } from 'react';
import { apiClient } from '../api/client';
import { StatsCard } from './StatsCard';
import { Button } from './ui/button';

export function Dashboard() {
  console.log('Dashboard component rendering');
  const [activities, setActivities] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalSpots: 0,
    totalActivities: 0,
    totalReviews: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [activitiesData, statsData] = await Promise.all([
        apiClient.getAllUserActivities().catch(err => {
          console.error('Activities failed, using empty array:', err);
          return [];
        }),
        apiClient.getDashboardStats().catch(err => {
          console.error('Stats failed, using zeros:', err);
          return {
            totalUsers: 0,
            totalSpots: 0,
            totalActivities: 0,
            totalReviews: 0
          };
        })
      ]);
      
      setActivities(activitiesData.slice(0, 10)); // Show latest 10 activities
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      setError('Failed to load dashboard data. Please try again.');
      // Set fallback data
      setStats({
        totalUsers: 0,
        totalSpots: 0,
        totalActivities: 0,
        totalReviews: 0
      });
      setActivities([]);
    } finally {
      setLoading(false);
    }
  };

  const formatActivity = (activity: any) => {
    const action = activity.is_public ? 'completed a hike at' : 'started a hike at';
    const timeAgo = activity.created_at ? new Date(activity.created_at).toLocaleString() : 'Unknown time';
    
    return {
      id: activity.id,
      type: 'post',
      user: activity.profiles?.username || 'Unknown User',
      action: action,
      content: activity.hiking_spots?.name || 'Unknown Location',
      time: timeAgo,
      distance: activity.distance ? `${activity.distance} km` : null,
      duration: activity.duration ? `${Math.round(activity.duration / 60)} min` : null
    };
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="mb-2">Dashboard</h1>
        <p className="text-[#757575]">Welcome back! Here's what's happening with Ascentra today.</p>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="text-red-700">{error}</div>
            <Button 
              onClick={loadDashboardData}
              className="bg-red-600 hover:bg-red-700 text-white rounded-lg"
            >
              Retry
            </Button>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Total Users"
          value={stats.totalUsers.toLocaleString()}
          change="+12.5%"
          trend="up"
          icon="users"
          color="#3498db"
        />
        <StatsCard
          title="Total Spots"
          value={stats.totalSpots.toLocaleString()}
          change="+8.2%"
          trend="up"
          icon="message"
          color="#4CAF50"
        />
        <StatsCard
          title="Total Activities"
          value={stats.totalActivities.toLocaleString()}
          change="+15.3%"
          trend="up"
          icon="comment"
          color="#2196F3"
        />
        <StatsCard
          title="Total Reviews"
          value={stats.totalReviews.toLocaleString()}
          change="-5.4%"
          trend="down"
          icon="warning"
          color="#f39c12"
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-[#E0E0E0] mb-8">
        <h2 className="mb-4">Quick Actions</h2>
        <div className="flex gap-3">
          <Button className="bg-[#3498db] hover:bg-[#2980b9] text-white rounded-lg">
            <PlusIcon className="w-4 h-4 mr-2" />
            Add Hiking Spot
          </Button>
          <Button className="bg-[#f39c12] hover:bg-[#e67e22] text-white rounded-lg">
            <AlertIcon className="w-4 h-4 mr-2" />
            Issue Warning
          </Button>
          <Button className="bg-[#4CAF50] hover:bg-[#45a049] text-white rounded-lg">
            <FlagIcon className="w-4 h-4 mr-2" />
            Review Reports
          </Button>
        </div>
      </div>

      {/* Activity Feed */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-[#E0E0E0]">
        <h2 className="mb-4">Real-time Activity Feed</h2>
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-8 text-[#757575]">Loading activities...</div>
          ) : activities.length === 0 ? (
            <div className="text-center py-8 text-[#757575]">No recent activities</div>
          ) : (
            activities.map((activity) => {
              const formattedActivity = formatActivity(activity);
              return (
                <div
                  key={formattedActivity.id}
                  className="flex items-start gap-4 pb-4 border-b border-[#EEEEEE] last:border-0 last:pb-0 hover:bg-[#FAFAFA] p-3 rounded-lg transition-colors"
                >
                  <div className="w-10 h-10 rounded-full flex items-center justify-center bg-[#3498db]/10">
                    <MessageIcon className="w-5 h-5 text-[#3498db]" />
                  </div>
                  <div className="flex-1">
                    <p>
                      <span className="text-[#000000]">{formattedActivity.user}</span>{' '}
                      <span className="text-[#757575]">{formattedActivity.action}</span>
                    </p>
                    <p className="text-[#757575] mt-1">{formattedActivity.content}</p>
                    {formattedActivity.distance && (
                      <p className="text-[#757575] text-sm mt-1">
                        Distance: {formattedActivity.distance}
                        {formattedActivity.duration && ` • Duration: ${formattedActivity.duration}`}
                      </p>
                    )}
                    <p className="text-[#757575] mt-1">{formattedActivity.time}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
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

function AlertIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
      <path d="M12 9v4"/><path d="M12 17h.01"/>
    </svg>
  );
}

function FlagIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/>
      <line x1="4" x2="4" y1="22" y2="15"/>
    </svg>
  );
}

function MessageIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
    </svg>
  );
}

function CommentIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>
    </svg>
  );
}

function UserIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/>
      <circle cx="12" cy="7" r="4"/>
    </svg>
  );
}
