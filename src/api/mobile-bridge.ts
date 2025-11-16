// Mobile App Bridge - Functions to help integrate admin dashboard with mobile app
// This provides utilities for data synchronization and compatibility

import { 
  SharedHikingSpot, 
  SharedTrailRoute, 
  transformDifficulty, 
  transformTrailType,
  validateHikingSpot,
  validateTrailRoute
} from './shared-config';

// Mobile App Data Transformation
export class MobileDataBridge {
  
  // Transform Admin HikingSpot to Mobile App format
  static transformHikingSpotForMobile(adminSpot: SharedHikingSpot): any {
    if (!validateHikingSpot(adminSpot)) {
      throw new Error('Invalid hiking spot data');
    }

    return {
      id: adminSpot.hiking_spot_id,
      hiking_spot_id: adminSpot.hiking_spot_id,
      name: adminSpot.name,
      description: adminSpot.description,
      latitude: adminSpot.latitude,
      longitude: adminSpot.longitude,
      elevation: adminSpot.elevation,
      difficulty: this.normalizeDifficultyForMobile(adminSpot.difficulty),
      trail_length: adminSpot.trail_length,
      estimated_duration: adminSpot.estimated_duration,
      cover_image_url: adminSpot.cover_image_url,
      average_rating: adminSpot.average_rating,
      number_of_reviews: adminSpot.number_of_reviews,
      is_verified: adminSpot.is_verified,
      is_active: adminSpot.is_active,
      created_by: adminSpot.created_by,
      created_at: adminSpot.created_at,
      updated_at: adminSpot.updated_at
    };
  }

  // Transform Admin TrailRoute to Mobile App format
  static transformTrailRouteForMobile(adminRoute: SharedTrailRoute): any {
    if (!validateTrailRoute(adminRoute)) {
      throw new Error('Invalid trail route data');
    }

    return {
      id: adminRoute.route_id,
      route_id: adminRoute.route_id,
      hiking_spot_id: adminRoute.hiking_spot_id,
      name: adminRoute.route_name,
      route_name: adminRoute.route_name,
      description: adminRoute.description,
      difficulty: this.normalizeDifficultyForMobile(adminRoute.difficulty),
      length: adminRoute.distance_km,
      distance_km: adminRoute.distance_km,
      elevation_gain: adminRoute.elevation_gain_m,
      elevation_gain_m: adminRoute.elevation_gain_m,
      estimated_time: adminRoute.estimated_duration_hr * 60, // Convert hours to minutes
      estimated_duration_hr: adminRoute.estimated_duration_hr,
      trail_type: this.normalizeTrailTypeForMobile(adminRoute.trail_type),
      waypoints: adminRoute.waypoints || '[]',
      gpx_data: adminRoute.gpx_data,
      highlights: adminRoute.highlights,
      route_color: adminRoute.route_color,
      route_coordinates: adminRoute.route_coordinates || [],
      start_coordinates: adminRoute.start_coordinates,
      end_coordinates: adminRoute.end_coordinates,
      geojson_path: adminRoute.geojson_path,
      created_at: adminRoute.created_at,
      updated_at: adminRoute.updated_at
    };
  }

  // Transform Mobile App data back to Admin format
  static transformMobileToAdminHikingSpot(mobileSpot: any): SharedHikingSpot {
    return {
      hiking_spot_id: mobileSpot.hiking_spot_id || mobileSpot.id,
      name: mobileSpot.name,
      description: mobileSpot.description || '',
      latitude: parseFloat(mobileSpot.latitude),
      longitude: parseFloat(mobileSpot.longitude),
      elevation: parseInt(mobileSpot.elevation) || 0,
      difficulty: transformDifficulty(mobileSpot.difficulty || 'medium'),
      trail_length: parseFloat(mobileSpot.trail_length) || 0,
      estimated_duration: parseFloat(mobileSpot.estimated_duration) || 0,
      cover_image_url: mobileSpot.cover_image_url || null,
      average_rating: parseFloat(mobileSpot.average_rating) || null,
      number_of_reviews: parseInt(mobileSpot.number_of_reviews) || null,
      is_verified: Boolean(mobileSpot.is_verified),
      is_active: Boolean(mobileSpot.is_active),
      created_by: mobileSpot.created_by || 'admin',
      created_at: mobileSpot.created_at || new Date().toISOString(),
      updated_at: mobileSpot.updated_at || new Date().toISOString()
    };
  }

  // Transform Mobile App trail data back to Admin format
  static transformMobileToAdminTrailRoute(mobileRoute: any): SharedTrailRoute {
    return {
      route_id: mobileRoute.route_id || mobileRoute.id,
      hiking_spot_id: mobileRoute.hiking_spot_id,
      route_name: mobileRoute.route_name || mobileRoute.name,
      description: mobileRoute.description || '',
      difficulty: transformDifficulty(mobileRoute.difficulty || 'medium'),
      distance_km: parseFloat(mobileRoute.distance_km || mobileRoute.length) || 0,
      elevation_gain_m: parseInt(mobileRoute.elevation_gain_m || mobileRoute.elevation_gain) || 0,
      estimated_duration_hr: parseFloat(mobileRoute.estimated_duration_hr || (mobileRoute.estimated_time / 60)) || 0,
      trail_type: transformTrailType(mobileRoute.trail_type || 'loop'),
      highlights: Array.isArray(mobileRoute.highlights) ? mobileRoute.highlights : [],
      route_color: mobileRoute.route_color || '#FF0000',
      waypoints: mobileRoute.waypoints || '[]',
      route_coordinates: mobileRoute.route_coordinates || [],
      start_coordinates: mobileRoute.start_coordinates,
      end_coordinates: mobileRoute.end_coordinates,
      geojson_path: mobileRoute.geojson_path,
      gpx_data: mobileRoute.gpx_data,
      is_active: Boolean(mobileRoute.is_active),
      created_at: mobileRoute.created_at || new Date().toISOString(),
      updated_at: mobileRoute.updated_at || new Date().toISOString()
    };
  }

  // Normalize difficulty values for mobile app compatibility
  private static normalizeDifficultyForMobile(difficulty: string): 'Easy' | 'Moderate' | 'Hard' | 'Advanced' {
    const normalized = difficulty.toLowerCase();
    if (normalized === 'easy' || normalized === 'beginner') return 'Easy';
    if (normalized === 'medium' || normalized === 'intermediate') return 'Moderate';
    if (normalized === 'hard' || normalized === 'advanced') return 'Advanced';
    return 'Moderate'; // default
  }

  // Normalize trail type for mobile app compatibility
  private static normalizeTrailTypeForMobile(trailType: string): 'Loop' | 'Out and Back' | 'Point to Point' {
    const normalized = trailType.toLowerCase().replace(/\s+/g, '_');
    if (normalized === 'loop') return 'Loop';
    if (normalized === 'out_and_back' || normalized === 'out-and-back') return 'Out and Back';
    if (normalized === 'point_to_point' || normalized === 'point-to-point') return 'Point to Point';
    return 'Loop'; // default
  }

  // Validate and sanitize coordinates
  static validateCoordinates(latitude: any, longitude: any): { latitude: number; longitude: number } | null {
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    
    if (isNaN(lat) || isNaN(lng)) return null;
    if (lat < -90 || lat > 90) return null;
    if (lng < -180 || lng > 180) return null;
    
    return { latitude: lat, longitude: lng };
  }

  // Batch transform hiking spots for mobile sync
  static batchTransformHikingSpotsForMobile(adminSpots: SharedHikingSpot[]): any[] {
    return adminSpots
      .filter(validateHikingSpot)
      .map(spot => this.transformHikingSpotForMobile(spot))
      .filter(Boolean);
  }

  // Batch transform trail routes for mobile sync
  static batchTransformTrailRoutesForMobile(adminRoutes: SharedTrailRoute[]): any[] {
    return adminRoutes
      .filter(validateTrailRoute)
      .map(route => this.transformTrailRouteForMobile(route))
      .filter(Boolean);
  }
}

// Sync Status Tracking
export interface SyncStatus {
  lastSync: string;
  hikingSpotsSynced: number;
  trailRoutesSynced: number;
  errors: string[];
}

// Data Synchronization Utilities
export class DataSyncUtils {
  
  // Check if data needs synchronization
  static needsSync(lastSyncTime: string, dataTimestamp: string): boolean {
    return new Date(dataTimestamp) > new Date(lastSyncTime);
  }

  // Generate sync report
  static generateSyncReport(
    hikingSpots: SharedHikingSpot[],
    trailRoutes: SharedTrailRoute[],
    errors: string[] = []
  ): SyncStatus {
    return {
      lastSync: new Date().toISOString(),
      hikingSpotsSynced: hikingSpots.length,
      trailRoutesSynced: trailRoutes.length,
      errors
    };
  }

  // Validate data integrity before sync
  static validateDataIntegrity(
    hikingSpots: any[],
    trailRoutes: any[]
  ): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    hikingSpots.forEach((spot, index) => {
      if (!validateHikingSpot(spot)) {
        errors.push(`Invalid hiking spot at index ${index}: ${spot.name || 'Unknown'}`);
      }
      
      const coords = MobileDataBridge.validateCoordinates(spot.latitude, spot.longitude);
      if (!coords) {
        errors.push(`Invalid coordinates for hiking spot: ${spot.name || 'Unknown'}`);
      }
    });
    
    trailRoutes.forEach((route, index) => {
      if (!validateTrailRoute(route)) {
        errors.push(`Invalid trail route at index ${index}: ${route.route_name || 'Unknown'}`);
      }
    });
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }
}
