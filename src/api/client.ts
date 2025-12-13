import { API_CONFIG } from './config';
import { supabase, supabaseAdmin } from './supabaseClient';
import {
  SharedHikingSpot,
  SharedTrailRoute,
  SharedUserProfile,
  SharedForumPost,
  SharedForumComment,
  SharedForumPostMedia,
  SharedForumLike
} from './shared-config';

class ApiClient {
  private baseUrl: string;
  private headers: Record<string, string>;

  constructor() {
    this.baseUrl = API_CONFIG.SUPABASE_URL;
    this.headers = {
      'apikey': API_CONFIG.SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation'
    };
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    try {
      const response = await fetch(url, {
        headers: this.headers,
        ...options
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      // Handle empty responses
      const text = await response.text();
      return text ? JSON.parse(text) : null as T;
    } catch (error) {
      console.error('API Request Error:', error);
      throw error;
    }
  }

  // Generic CRUD operations
  async get<T>(endpoint: string): Promise<T[]> {
    return this.request<T[]>(endpoint);
  }

  async getById<T>(endpoint: string, id: string | number): Promise<T | null> {
    const response = await this.request<T[]>(endpoint);
    return response?.[0] || null;
  }

  async post<T>(endpoint: string, data: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async patch<T>(endpoint: string, data: any): Promise<T[]> {
    return this.request<T[]>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
  }

  async delete(endpoint: string): Promise<void> {
    await this.request(endpoint, {
      method: 'DELETE'
    });
  }

  // Specific API methods
  async getUsers(): Promise<SharedUserProfile[]> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async getUserById(id: string): Promise<SharedUserProfile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  }

  async updateUser(id: string, data: Partial<SharedUserProfile>): Promise<SharedUserProfile> {
    const { data: updatedUser, error } = await supabase
      .from('profiles')
      .update(data)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return updatedUser;
  }

  async deleteUser(id: string): Promise<void> {
    const { error } = await supabase
      .from('profiles')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  async suspendUser(id: string): Promise<SharedUserProfile> {
    return this.updateUser(id, { is_active: false });
  }

  async activateUser(id: string): Promise<SharedUserProfile> {
    return this.updateUser(id, { is_active: true });
  }

  // Hiking Spots Management
  async getHikingSpots(): Promise<SharedHikingSpot[]> {
    const { data, error } = await supabase
      .from('hiking_spots')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async getHikingSpotById(id: number): Promise<SharedHikingSpot | null> {
    const { data, error } = await supabase
      .from('hiking_spots')
      .select('*')
      .eq('hiking_spot_id', id)
      .single();

    if (error) throw error;
    return data;
  }

  async createHikingSpot(data: Partial<SharedHikingSpot>): Promise<SharedHikingSpot> {
    const { data: newSpot, error } = await supabase
      .from('hiking_spots')
      .insert(data)
      .select()
      .single();

    if (error) throw error;
    return newSpot;
  }

  async updateHikingSpot(id: number, data: Partial<SharedHikingSpot>): Promise<SharedHikingSpot> {
    const { data: updatedSpot, error } = await supabase
      .from('hiking_spots')
      .update(data)
      .eq('hiking_spot_id', id)
      .select()
      .single();

    if (error) throw error;
    return updatedSpot;
  }

  async deleteHikingSpot(id: number): Promise<void> {
    const { error } = await supabase
      .from('hiking_spots')
      .delete()
      .eq('hiking_spot_id', id);

    if (error) throw error;
  }

  // Trail Routes Management
  async getTrailRoutes(): Promise<SharedTrailRoute[]> {
    const { data, error } = await supabase
      .from('trail_routes')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async getTrailRoutesBySpot(spotId: number): Promise<SharedTrailRoute[]> {
    const { data, error } = await supabase
      .from('trail_routes')
      .select('*')
      .eq('hiking_spot_id', spotId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async createTrailRoute(data: Partial<SharedTrailRoute>): Promise<SharedTrailRoute> {
    const { data: newRoute, error } = await supabase
      .from('trail_routes')
      .insert(data)
      .select()
      .single();

    if (error) throw error;
    return newRoute;
  }

  async updateTrailRoute(id: number, data: Partial<SharedTrailRoute>): Promise<SharedTrailRoute> {
    const { data: updatedRoute, error } = await supabase
      .from('trail_routes')
      .update(data)
      .eq('route_id', id)
      .select()
      .single();

    if (error) throw error;
    return updatedRoute;
  }

  async deleteTrailRoute(id: number): Promise<void> {
    const { error } = await supabase
      .from('trail_routes')
      .delete()
      .eq('route_id', id);

    if (error) throw error;
  }

  // Hike Records (Real User Activities)
  async getHikeRecords(limit: number = 50): Promise<any[]> {
    const { data, error } = await supabase
      .from('hike_records')
      .select(`
        *,
        profiles:user_id(username, full_name, avatar_url),
        hiking_spots:hiking_spot_id(name, latitude, longitude)
      `)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  }

  async getHikeRecordsByUser(userId: string): Promise<any[]> {
    const { data, error } = await supabase
      .from('hike_records')
      .select(`
        *,
        hiking_spots:hiking_spot_id(name, latitude, longitude)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async getRecentActivity(limit: number = 50): Promise<any[]> {
    return this.getHikeRecords(limit);
  }

  // Reviews Management
  async getReviews(): Promise<any[]> {
    const { data, error } = await supabase
      .from('reviews')
      .select(`
        *,
        profiles:user_id(username, full_name, avatar_url),
        hiking_spots:hiking_spot_id(name)
      `)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      console.error('Error in getReviews:', error);
      // Fallback to simpler query
      const { data: fallbackData, error: fallbackError } = await supabase
        .from('reviews')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (fallbackError) throw fallbackError;
      return fallbackData || [];
    }

    return data || [];
  }

  async getReviewsBySpot(spotId: number): Promise<any[]> {
    const { data, error } = await supabase
      .from('reviews')
      .select(`
        *,
        profiles:user_id(username, full_name, avatar_url)
      `)
      .eq('hiking_spot_id', spotId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async createReview(data: any): Promise<any> {
    const { data: newReview, error } = await supabase
      .from('reviews')
      .insert(data)
      .select()
      .single();

    if (error) throw error;
    return newReview;
  }

  async deleteReview(id: number): Promise<void> {
    const { error } = await supabase
      .from('reviews')
      .delete()
      .eq('review_id', id);

    if (error) throw error;
  }

  // Analytics and Dashboard Stats
  async getDashboardStats(): Promise<{ totalUsers: number; totalSpots: number; totalActivities: number; totalReviews: number }> {
    const [usersResult, spotsResult, activitiesResult, reviewsResult] = await Promise.all([
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('hiking_spots').select('hiking_spot_id', { count: 'exact', head: true }),
      supabase.from('hike_records').select('id', { count: 'exact', head: true }),
      supabase.from('reviews').select('review_id', { count: 'exact', head: true })
    ]);

    return {
      totalUsers: usersResult.count || 0,
      totalSpots: spotsResult.count || 0,
      totalActivities: activitiesResult.count || 0,
      totalReviews: reviewsResult.count || 0
    };
  }

  async getUserStats(): Promise<any[]> {
    const { data, error } = await supabase
      .from('profiles')
      .select(`
        id,
        username,
        full_name,
        total_hikes,
        total_distance,
        hiking_experience,
        created_at,
        hike_records(count)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async getPopularSpots(): Promise<SharedHikingSpot[]> {
    const { data, error } = await supabase
      .from('hiking_spots')
      .select('*')
      .eq('is_verified', true)
      .order('average_rating', { ascending: false })
      .limit(10);

    if (error) throw error;
    return data || [];
  }

  async getActivityFeed(): Promise<any[]> {
    const { data, error } = await supabase
      .from('hike_records')
      .select(`
        *,
        profiles:user_id(username, full_name, avatar_url),
        hiking_spots:hiking_spot_id(name, latitude, longitude)
      `)
      .eq('is_public', true)
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) throw error;
    return data || [];
  }

  // Admin-specific operations
  async getAllUserActivities(): Promise<any[]> {
    const { data, error } = await supabase
      .from('hike_records')
      .select(`
        *,
        profiles:user_id(username, full_name, email, avatar_url),
        hiking_spots:hiking_spot_id(name, difficulty, latitude, longitude),
        trail_routes:trail_route_id(route_name, difficulty)
      `)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      console.error('Error in getAllUserActivities:', error);
      // Fallback to simpler query if complex query fails
      const { data: fallbackData, error: fallbackError } = await supabase
        .from('hike_records')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (fallbackError) throw fallbackError;
      return fallbackData || [];
    }

    return data || [];
  }

  // Forum Posts
  async getForumPosts(): Promise<SharedForumPost[]> {
    const { data, error } = await supabase
      .from('forum_posts')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  }

  async getForumPostById(id: string): Promise<SharedForumPost | null> {
    const { data, error } = await supabase
      .from('forum_posts')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  }

  async createForumPost(post: Partial<SharedForumPost>): Promise<SharedForumPost> {
    const { data, error } = await supabase
      .from('forum_posts')
      .insert(post)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async updateForumPost(id: string, updates: Partial<SharedForumPost>): Promise<SharedForumPost> {
    const { data, error } = await supabase
      .from('forum_posts')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async deleteForumPost(id: string): Promise<void> {
    const { error } = await supabaseAdmin
      .from('forum_posts')
      .delete()
      .eq('id', id);
    if (error) throw error;
  }

  // Forum Comments
  async getForumComments(postId?: string): Promise<SharedForumComment[]> {
    let query = supabase
      .from('forum_comments')
      .select('*')
      .order('created_at', { ascending: false });

    if (postId) {
      query = query.eq('post_id', postId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  }

  async createForumComment(comment: Partial<SharedForumComment>): Promise<SharedForumComment> {
    const { data, error } = await supabase
      .from('forum_comments')
      .insert(comment)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async updateForumComment(id: string, updates: Partial<SharedForumComment>): Promise<SharedForumComment> {
    const { data, error } = await supabase
      .from('forum_comments')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async deleteForumComment(id: string): Promise<void> {
    const { error } = await supabaseAdmin
      .from('forum_comments')
      .delete()
      .eq('id', id);
    if (error) throw error;
  }

  // Forum Post Media
  async getForumPostMedia(postId?: string): Promise<SharedForumPostMedia[]> {
    let query = supabase
      .from('forum_post_media')
      .select('*')
      .order('created_at', { ascending: false });

    if (postId) {
      query = query.eq('post_id', postId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  }

  async createForumPostMedia(media: Partial<SharedForumPostMedia>): Promise<SharedForumPostMedia> {
    const { data, error } = await supabase
      .from('forum_post_media')
      .insert(media)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async deleteForumPostMedia(id: string): Promise<void> {
    const { error } = await supabaseAdmin
      .from('forum_post_media')
      .delete()
      .eq('id', id);
    if (error) throw error;
  }

  // Forum Likes
  async getForumLikes(postId?: string): Promise<SharedForumLike[]> {
    let query = supabase
      .from('forum_likes')
      .select('*')
      .order('created_at', { ascending: false });

    if (postId) {
      query = query.eq('post_id', postId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  }

  async createForumLike(like: Partial<SharedForumLike>): Promise<SharedForumLike> {
    const { data, error } = await supabase
      .from('forum_likes')
      .insert(like)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async deleteForumLike(id: string): Promise<void> {
    const { error } = await supabase
      .from('forum_likes')
      .delete()
      .eq('id', id);
    if (error) throw error;
  }

  // Notifications
  async createNotification(notification: any): Promise<any> {
    const { data, error } = await supabaseAdmin
      .from('notifications')
      .insert(notification)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getSystemAnalytics(): Promise<any> {
    // Get comprehensive system analytics
    const [
      totalUsers,
      activeUsers,
      totalSpots,
      totalActivities,
      recentActivities,
      popularSpots,
      userDistribution
    ] = await Promise.all([
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('is_active', true),
      supabase.from('hiking_spots').select('hiking_spot_id', { count: 'exact', head: true }),
      supabase.from('hike_records').select('id', { count: 'exact', head: true }),
      supabase.from('hike_records').select('*', { count: 'exact', head: true }).gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()),
      this.getPopularSpots(),
      supabase.from('profiles').select('hiking_experience')
    ]);

    return {
      overview: {
        totalUsers: totalUsers.count || 0,
        activeUsers: activeUsers.count || 0,
        totalSpots: totalSpots.count || 0,
        totalActivities: totalActivities.count || 0,
        recentActivities: recentActivities.count || 0
      },
      popularSpots: popularSpots.slice(0, 5),
      userDistribution: this.calculateUserDistribution(userDistribution.data || [])
    };
  }

  private calculateUserDistribution(users: any[]): any {
    const distribution = {
      beginner: 0,
      intermediate: 0,
      advanced: 0,
      expert: 0
    };

    users.forEach(user => {
      const exp = user.hiking_experience?.toLowerCase();
      if (exp === 'beginner') distribution.beginner++;
      else if (exp === 'intermediate') distribution.intermediate++;
      else if (exp === 'advanced') distribution.advanced++;
      else if (exp === 'expert') distribution.expert++;
    });

    return distribution;
  }
}

export const apiClient = new ApiClient();
