// Import shared configuration for mobile app integration
import { 
  SHARED_API_CONFIG, 
  SHARED_API_ENDPOINTS
} from './shared-config';

// Temporarily define interfaces here to fix import issues
export interface SharedHikingSpot {
  hiking_spot_id: string | number;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  difficulty?: 'easy' | 'medium' | 'hard';
  trail_length?: number;
  estimated_duration?: string;
  cover_image_url?: string;
  average_rating?: number;
  number_of_reviews?: number;
  is_verified?: boolean;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
}

export interface SharedTrailRoute {
  route_id: string | number;
  hiking_spot_id: string | number;
  route_name: string;
  description?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  distance_km?: number;
  elevation_gain_m?: number;
  estimated_duration_hr?: number;
  trail_type?: 'loop' | 'out_and_back' | 'point_to_point';
  highlights?: string[];
  route_color?: string;
  created_at?: string;
  updated_at?: string;
}

export interface SharedUserProfile {
  id: string;
  username: string;
  email?: string;
  full_name?: string;
  avatar_url?: string;
  hiking_experience?: 'beginner' | 'intermediate' | 'advanced';
  is_active?: boolean;
  created_at?: string;
}

// Export shared types for backward compatibility
export { SharedHikingSpot as HikingSpot };
export { SharedTrailRoute as TrailRoute };
export { SharedUserProfile as User };

// Re-export shared configuration
export { SHARED_API_CONFIG as API_CONFIG };
export { SHARED_API_ENDPOINTS as API_ENDPOINTS };

// TypeScript Interfaces for API Responses
export interface CheckIn {
  check_in_id: number;
  user_id: string;
  hiking_spot_id: number;
  route_id: number;
  start_time: string;
  end_time: string;
  is_completed: boolean;
  distance_completed_km: number;
  elevation_completed_m: number;
  difficulty_rating: number;
  enjoyment_rating: number;
  weather_conditions: string;
  notes: string;
  photos: string[];
  created_at: string;
  updated_at: string;
}

export interface ForumPost {
  post_id: number;
  user_id: string;
  title: string;
  content: string;
  category: string;
  is_pinned: boolean;
  is_locked: boolean;
  created_at: string;
  updated_at: string;
}

export interface ActivityFeed {
  id: number;
  title: string;
  description: string;
  activity_type: string;
  date: string;
  distance: number;
  duration: number;
  elevation: number;
  media: string[];
  created_at: string;
  username: string;
  full_name: string;
  avatar_url: string;
  like_count: number;
  comment_count: number;
}

export interface DashboardStats {
  totalUsers: number;
  totalSpots: number;
  totalActivities: number;
  totalReviews: number;
}
