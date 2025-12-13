// Shared API Configuration for Admin Dashboard and Mobile App Integration
// This ensures both applications use the same Supabase instance and data structure

export const SHARED_API_CONFIG = {
  // Supabase Configuration - Same for both Admin and Mobile
  SUPABASE_URL: 'https://tppimfexrhptzdxlxcbj.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRwcGltZmV4cmhwdHpkeGx4Y2JqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwOTM3MzMsImV4cCI6MjA3MzY2OTczM30.sQCNoudMxCodsGqNespKTBrH0i34c71eyzYDrSzyz78',
  SUPABASE_SERVICE_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRwcGltZmV4cmhwdHpkeGx4Y2JqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODA5MzczMywiZXhwIjoyMDczNjY5NzMzfQ.SYCLq43OaWJv-M6JH6eZonwNgApI6wJlr_pr7ROAGzM'
};

// Shared TypeScript Interfaces - Used by both Admin and Mobile
export interface SharedHikingSpot {
  hiking_spot_id: string | number;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  elevation: number;
  difficulty: 'easy' | 'medium' | 'hard' | 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  trail_length: number; // in kilometers
  estimated_duration: number; // in hours
  cover_image_url: string | null;
  average_rating: number | null;
  number_of_reviews: number | null;
  is_verified: boolean;
  is_active: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface SharedTrailRoute {
  route_id: string | number;
  hiking_spot_id: string | number;
  route_name: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  distance_km: number;
  elevation_gain_m: number;
  estimated_duration_hr: number;
  trail_type: 'loop' | 'out_and_back' | 'point_to_point' | 'Loop' | 'Out and Back' | 'Point to Point';
  highlights: string[];
  route_color: string;
  waypoints?: string; // JSON string for mobile app
  geojson_path?: { type: string; coordinates: number[][] };
  route_coordinates?: { latitude: number; longitude: number }[];
  start_coordinates?: [number, number] | string;
  end_coordinates?: [number, number] | string;
  gpx_data?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SharedUserProfile {
  id: string;
  username: string;
  email?: string;
  full_name?: string;
  avatar_url?: string;
  bio?: string;
  location?: string;
  hiking_experience?: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  is_active?: boolean;
  total_hikes?: number;
  total_distance?: number;
  created_at?: string;
  updated_at?: string;
}

// Forum Post interface matching database schema
export interface SharedForumPost {
  id: string;
  user_id: string;
  title: string;
  content: string;
  category: 'general' | 'trails' | 'gear' | 'safety' | 'events';
  created_at: string;
  updated_at: string;
}

// Forum Comment interface matching database schema
export interface SharedForumComment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
}

// Forum Post Media interface matching database schema
export interface SharedForumPostMedia {
  id: string;
  post_id: string;
  media_url: string;
  media_type: 'image' | 'video';
  created_at: string;
}

// Forum Like interface matching database schema
export interface SharedForumLike {
  id: string;
  post_id: string;
  user_id: string;
  created_at: string;
}

export interface SharedNotification {
  id: string;
  user_id: string;
  type: 'warning' | 'info' | 'success' | 'error';
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
  metadata?: any;
}

// Shared API Endpoints
export const SHARED_API_ENDPOINTS = {
  // Hiking Spots
  HIKING_SPOTS: {
    BASE: '/rest/v1/hiking_spots',
    BY_ID: (id: string | number) => `/rest/v1/hiking_spots?hiking_spot_id=eq.${id}`,
    ACTIVE: '/rest/v1/hiking_spots?is_active=eq.true',
    VERIFIED: '/rest/v1/hiking_spots?is_verified=eq.true'
  },
  // Trail Routes
  TRAIL_ROUTES: {
    BASE: '/rest/v1/trail_routes',
    BY_ID: (id: string | number) => `/rest/v1/trail_routes?route_id=eq.${id}`,
    BY_SPOT: (spotId: string | number) => `/rest/v1/trail_routes?hiking_spot_id=eq.${spotId}`,
    ACTIVE: '/rest/v1/trail_routes?is_active=eq.true'
  },
  // User Profiles
  PROFILES: {
    BASE: '/rest/v1/profiles',
    BY_ID: (id: string) => `/rest/v1/profiles?id=eq.${id}`,
    BY_USERNAME: (username: string) => `/rest/v1/profiles?username=eq.${username}`
  },
  // Reviews
  REVIEWS: {
    BASE: '/rest/v1/reviews',
    BY_SPOT: (spotId: string | number) => `/rest/v1/reviews?hiking_spot_id=eq.${spotId}`,
    BY_USER: (userId: string) => `/rest/v1/reviews?user_id=eq.${userId}`
  },
  // Hike Records
  HIKE_RECORDS: {
    BASE: '/rest/v1/hike_records',
    BY_USER: (userId: string) => `/rest/v1/hike_records?user_id=eq.${userId}`,
    BY_SPOT: (spotId: string | number) => `/rest/v1/hike_records?hiking_spot_id=eq.${spotId}`
  },
  // Forum Posts
  FORUM_POSTS: {
    BASE: '/rest/v1/forum_posts',
    BY_ID: (id: string) => `/rest/v1/forum_posts?id=eq.${id}`,
    BY_USER: (userId: string) => `/rest/v1/forum_posts?user_id=eq.${userId}`,
    BY_CATEGORY: (category: string) => `/rest/v1/forum_posts?category=eq.${category}`
  },
  // Forum Comments
  FORUM_COMMENTS: {
    BASE: '/rest/v1/forum_comments',
    BY_ID: (id: string) => `/rest/v1/forum_comments?id=eq.${id}`,
    BY_POST: (postId: string) => `/rest/v1/forum_comments?post_id=eq.${postId}`,
    BY_USER: (userId: string) => `/rest/v1/forum_comments?user_id=eq.${userId}`
  },
  // Forum Post Media
  FORUM_POST_MEDIA: {
    BASE: '/rest/v1/forum_post_media',
    BY_ID: (id: string) => `/rest/v1/forum_post_media?id=eq.${id}`,
    BY_POST: (postId: string) => `/rest/v1/forum_post_media?post_id=eq.${postId}`
  },
  // Forum Likes
  FORUM_LIKES: {
    BASE: '/rest/v1/forum_likes',
    BY_ID: (id: string) => `/rest/v1/forum_likes?id=eq.${id}`,
    BY_POST: (postId: string) => `/rest/v1/forum_likes?post_id=eq.${postId}`,
    BY_USER: (userId: string) => `/rest/v1/forum_likes?user_id=eq.${userId}`
  },
  // Notifications
  NOTIFICATIONS: {
    BASE: '/rest/v1/notifications',
    BY_USER: (userId: string) => `/rest/v1/notifications?user_id=eq.${userId}`
  }
};

// Utility Functions for Data Transformation
export const transformDifficulty = (difficulty: string): 'easy' | 'medium' | 'hard' => {
  const normalized = difficulty.toLowerCase();
  if (normalized === 'beginner' || normalized === 'easy') return 'easy';
  if (normalized === 'intermediate' || normalized === 'medium') return 'medium';
  if (normalized === 'advanced' || normalized === 'expert' || normalized === 'hard') return 'hard';
  return 'medium'; // default
};

export const transformTrailType = (trailType: string): 'loop' | 'out_and_back' | 'point_to_point' => {
  const normalized = trailType.toLowerCase().replace(/\s+/g, '_');
  if (normalized === 'loop') return 'loop';
  if (normalized === 'out_and_back' || normalized === 'out-and-back') return 'out_and_back';
  if (normalized === 'point_to_point' || normalized === 'point-to-point') return 'point_to_point';
  return 'loop'; // default
};

export const transformForumPost = (post: any): SharedForumPost => ({
  id: post.id,
  user_id: post.user_id,
  title: post.title,
  content: post.content,
  category: post.category,
  created_at: post.created_at,
  updated_at: post.updated_at,
});

export const transformForumComment = (comment: any): SharedForumComment => ({
  id: comment.id,
  post_id: comment.post_id,
  user_id: comment.user_id,
  content: comment.content,
  created_at: comment.created_at,
  updated_at: comment.updated_at,
});

export const transformForumPostMedia = (media: any): SharedForumPostMedia => ({
  id: media.id,
  post_id: media.post_id,
  media_url: media.media_url,
  media_type: media.media_type,
  created_at: media.created_at,
});

export const transformForumLike = (like: any): SharedForumLike => ({
  id: like.id,
  post_id: like.post_id,
  user_id: like.user_id,
  created_at: like.created_at,
});

// Validation Functions
export const validateHikingSpot = (spot: any): spot is SharedHikingSpot => {
  return (
    spot &&
    typeof spot.hiking_spot_id !== 'undefined' &&
    typeof spot.name === 'string' &&
    typeof spot.latitude === 'number' &&
    typeof spot.longitude === 'number'
  );
};

export const validateTrailRoute = (route: any): route is SharedTrailRoute => {
  return (
    route &&
    typeof route.route_id !== 'undefined' &&
    typeof route.hiking_spot_id !== 'undefined' &&
    typeof route.route_name === 'string'
  );
};

export const validateForumPost = (post: any): boolean => {
  return post &&
    typeof post.id === 'string' &&
    typeof post.user_id === 'string' &&
    typeof post.title === 'string' &&
    typeof post.content === 'string' &&
    ['general', 'trails', 'gear', 'safety', 'events'].includes(post.category);
};

export const validateForumComment = (comment: any): boolean => {
  return comment &&
    typeof comment.id === 'string' &&
    typeof comment.post_id === 'string' &&
    typeof comment.user_id === 'string' &&
    typeof comment.content === 'string';
};
