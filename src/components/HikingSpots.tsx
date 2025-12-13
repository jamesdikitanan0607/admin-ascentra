import React, { useState, useEffect } from 'react';
import { apiClient } from '../api/client';
import { SharedHikingSpot as HikingSpot, SharedTrailRoute as TrailRoute } from '../api/shared-config';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Plus, Map, Upload, Edit, Trash2, Star, MapPin, Mountain, Search, ZoomIn, ZoomOut, Maximize2, X, Info, FileDown, Activity } from 'lucide-react';
import assetsMap from '../assets-map.json';
import { GpxContainer } from './HikingGpxGallery';

export function HikingSpots() {
  const [showSpotModal, setShowSpotModal] = useState(false);
  const [showTrailEditor, setShowTrailEditor] = useState(false);
  const [showViewDetailsModal, setShowViewDetailsModal] = useState(false);
  const [selectedSpot, setSelectedSpot] = useState<HikingSpot | null>(null);
  const [selectedViewSpot, setSelectedViewSpot] = useState<HikingSpot | null>(null);
  const [editingSpot, setEditingSpot] = useState<HikingSpot | null>(null);
  const [hikingSpots, setHikingSpots] = useState<HikingSpot[]>([]);
  const [trailRoutes, setTrailRoutes] = useState<TrailRoute[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('all');
  const [sortOption, setSortOption] = useState('newest');

  useEffect(() => {
    loadHikingSpots();
    loadTrailRoutes();
  }, []);

  const loadHikingSpots = async () => {
    try {
      const spots = await apiClient.getHikingSpots();
      setHikingSpots(spots || []);
    } catch (error) {
      console.error('Error loading hiking spots:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadTrailRoutes = async () => {
    try {
      const routes = await apiClient.getTrailRoutes();
      setTrailRoutes(routes || []);
    } catch (error) {
      console.error('Error loading trail routes:', error);
    }
  };

  const handleCreateSpot = async (data: Partial<HikingSpot>) => {
    try {
      await apiClient.createHikingSpot(data);
      loadHikingSpots();
      setShowSpotModal(false);
    } catch (error) {
      console.error('Error creating hiking spot:', error);
      alert('Failed to create hiking spot. Please try again.');
    }
  };

  const handleUpdateSpot = async (id: number, data: Partial<HikingSpot>) => {
    try {
      await apiClient.updateHikingSpot(id, data);
      loadHikingSpots();
      setShowSpotModal(false);
      setEditingSpot(null);
    } catch (error) {
      console.error('Error updating hiking spot:', error);
      alert('Failed to update hiking spot. Please try again.');
    }
  };

  const handleDeleteSpot = async (spotId: string | number) => {
    if (window.confirm('Are you sure you want to delete this hiking spot? This action cannot be undone.')) {
      try {
        await apiClient.deleteHikingSpot(Number(spotId));
        loadHikingSpots();
      } catch (error) {
        console.error('Error deleting hiking spot:', error);
        alert('Failed to delete hiking spot. Please try again.');
      }
    }
  };

  const openCreateModal = () => {
    setEditingSpot(null);
    setShowSpotModal(true);
  };

  const openEditModal = (spot: HikingSpot) => {
    setEditingSpot(spot);
    setShowSpotModal(true);
  };

  const filteredSpots = hikingSpots
    .filter(spot => {
      const matchesSearch = searchQuery === '' ||
        spot.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        spot.description?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDifficulty = filterDifficulty === 'all' || spot.difficulty === filterDifficulty;
      return matchesSearch && matchesDifficulty;
    })
    .sort((a, b) => {
      if (sortOption === 'newest') return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      if (sortOption === 'oldest') return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      if (sortOption === 'name_asc') return a.name.localeCompare(b.name);
      if (sortOption === 'name_desc') return b.name.localeCompare(a.name);
      if (sortOption === 'rating') return (b.average_rating || 0) - (a.average_rating || 0);
      return 0;
    });

  const polylineColors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'];

  const getLocalAssets = (spotName: string) => {
    const normalize = (name: string) => name.toLowerCase().replace(/mt\.?\s/g, 'mount ').replace(/-/g, ' ').trim();
    const normalizedSpotName = normalize(spotName);

    const key = Object.keys(assetsMap).find(k => normalize(k) === normalizedSpotName);
    return key ? (assetsMap as any)[key] : null;
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="mb-2">Hiking Spots & Trails</h1>
        <p className="text-[#757575]">Manage hiking locations, trails, and route information</p>
      </div>

      <div className="grid grid-cols-3 gap-6 mb-6">
        <Button
          onClick={openCreateModal}
          className="bg-[#3498db] hover:bg-[#2980b9] text-white rounded-lg"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Hiking Spot
        </Button>
        <Button
          onClick={() => setShowTrailEditor(true)}
          className="bg-[#4CAF50] hover:bg-[#45a049] text-white rounded-lg"
        >
          <Map className="w-4 h-4 mr-2" />
          Trail Editor
        </Button>
        <Button className="bg-[#f39c12] hover:bg-[#e67e22] text-white rounded-lg">
          <Upload className="w-4 h-4 mr-2" />
          Upload GPX File
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-[#E0E0E0] mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#757575]" />
              <Input
                type="text"
                placeholder="Search hiking spots..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-[#E0E0E0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3498db]"
              />
            </div>
          </div>
          <select
            value={filterDifficulty}
            onChange={(e) => setFilterDifficulty(e.target.value)}
            className="px-4 py-2 border border-[#E0E0E0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3498db]"
          >
            <option value="all">All Difficulties</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
            <option value="Expert">Expert</option>
          </select>
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="px-4 py-2 border border-[#E0E0E0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3498db]"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="name_asc">Name (A-Z)</option>
            <option value="name_desc">Name (Z-A)</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-[#757575]">Loading hiking spots...</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {filteredSpots.map((spot, index) => (
            <div key={spot.hiking_spot_id} className="bg-white rounded-xl p-6 shadow-sm border border-[#E0E0E0] hover:shadow-md transition-shadow">
              <div className="flex gap-6">
                {/* Map Preview or Thumbnail */}
                <div className="w-64 h-48 bg-gradient-to-br from-[#E8F5E9] to-[#C8E6C9] rounded-lg relative overflow-hidden flex-shrink-0">
                  {getLocalAssets(spot.name)?.image ? (
                    <img
                      src={getLocalAssets(spot.name)?.image}
                      alt={spot.name}
                      className="w-full h-full object-cover"
                    />
                  ) : spot.cover_image_url ? (
                    <img
                      src={spot.cover_image_url}
                      alt={spot.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <svg className="w-full h-full" viewBox="0 0 200 150">
                      {/* Trail Path */}
                      <path
                        d="M 20 120 Q 50 80, 80 90 T 140 60 T 180 30"
                        stroke={polylineColors[index % polylineColors.length]}
                        strokeWidth="3"
                        fill="none"
                        strokeLinecap="round"
                      />
                      {/* Start Marker */}
                      <circle cx="20" cy="120" r="6" fill="#2ecc71" stroke="white" strokeWidth="2" />
                      {/* End Marker */}
                      <circle cx="180" cy="30" r="6" fill="#e74c3c" stroke="white" strokeWidth="2" />
                      {/* Topographic Lines */}
                      <path d="M 0 100 Q 100 95, 200 100" stroke="#000" strokeWidth="0.5" fill="none" opacity="0.2" />
                      <path d="M 0 70 Q 100 65, 200 70" stroke="#000" strokeWidth="0.5" fill="none" opacity="0.2" />
                      <path d="M 0 40 Q 100 35, 200 40" stroke="#000" strokeWidth="0.5" fill="none" opacity="0.2" />
                    </svg>
                  )}
                  <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded">
                    <MapPin className="w-4 h-4 text-[#3498db]" />
                  </div>
                </div>

                {/* Spot Details */}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h2 className="mb-1">{spot.name}</h2>
                      <p className="text-[#757575] flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        Lat: {spot.latitude}, Lng: {spot.longitude}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full ${spot.difficulty === 'Expert' ? 'bg-[#F44336]/10 text-[#F44336]' :
                      spot.difficulty === 'Advanced' ? 'bg-[#f39c12]/10 text-[#f39c12]' :
                        'bg-[#4CAF50]/10 text-[#4CAF50]'
                      }`}>
                      {spot.difficulty}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center gap-2 text-[#757575]">
                      <Mountain className="w-4 h-4" />
                      <span>{spot.trail_length} km</span>
                    </div>
                    <div className="flex items-center gap-2 text-[#757575]">
                      <Mountain className="w-4 h-4" />
                      <span>{spot.elevation}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[#757575]">
                      <Star className="w-4 h-4 fill-[#f39c12] text-[#f39c12]" />
                      <span>{spot.average_rating} ({spot.number_of_reviews})</span>
                    </div>
                  </div>

                  <div className="mb-4">
                    <p className="text-[#757575] mb-2">Elevation: {spot.elevation}m</p>
                    <p className="text-[#757575] mb-2">Duration: {spot.estimated_duration} min</p>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={() => openEditModal(spot)}
                      className="bg-[#3498db] hover:bg-[#2980b9] text-white rounded-lg"
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Edit Spot
                    </Button>
                    <Button
                      onClick={() => {
                        setSelectedSpot(spot);
                        setShowTrailEditor(true);
                      }}
                      className="bg-[#4CAF50] hover:bg-[#45a049] text-white rounded-lg"
                    >
                      <Map className="w-4 h-4 mr-2" />
                      Edit Trail
                    </Button>
                    <Button
                      onClick={() => {
                        setSelectedViewSpot(spot);
                        setShowViewDetailsModal(true);
                      }}
                      className="bg-white hover:bg-[#FAFAFA] text-[#757575] border border-[#E0E0E0] rounded-lg"
                    >
                      <Map className="w-4 h-4 mr-2" />
                      View Details
                    </Button>
                    {getLocalAssets(spot.name)?.gpx && (
                      <Button
                        onClick={() => window.open(getLocalAssets(spot.name)?.gpx, '_blank')}
                        className="bg-white hover:bg-[#FAFAFA] text-[#f39c12] border border-[#E0E0E0] rounded-lg"
                        title="Download GPX"
                      >
                        <FileDown className="w-4 h-4 mr-2" />
                        GPX
                      </Button>
                    )}
                    <Button
                      onClick={() => handleDeleteSpot(spot.hiking_spot_id)}
                      className="bg-white hover:bg-[#FAFAFA] text-[#F44336] border border-[#E0E0E0] rounded-lg"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showSpotModal && (
        <SpotModal
          spot={editingSpot}
          onClose={() => {
            setShowSpotModal(false);
            setEditingSpot(null);
          }}
          onSave={editingSpot ? (data) => handleUpdateSpot(Number(editingSpot.hiking_spot_id), data) : handleCreateSpot}
        />
      )}
      {showTrailEditor && <TrailEditorModal spot={selectedSpot} onClose={() => {
        setShowTrailEditor(false);
        setSelectedSpot(null);
      }} />}

      {showViewDetailsModal && selectedViewSpot && (
        <ViewDetailsModal
          spot={selectedViewSpot}
          onClose={() => {
            setShowViewDetailsModal(false);
            setSelectedViewSpot(null);
          }}
        />
      )}
    </div>
  );
}

// ... (SpotModal and TrailEditorModal remain)

function ViewDetailsModal({ spot, onClose }: { spot: HikingSpot, onClose: () => void }) {
  const [gpxFiles, setGpxFiles] = useState<string[]>([]);
  const [selectedGpx, setSelectedGpx] = useState<string | null>(null);

  useEffect(() => {
    const normalize = (name: string) => name.toLowerCase().replace(/mt\.?\s/g, 'mount ').replace(/-/g, ' ').trim();
    const normalizedSpotName = normalize(spot.name);
    const key = Object.keys(assetsMap).find(k => normalize(k) === normalizedSpotName);

    if (key) {
      const assetData = (assetsMap as any)[key];
      // Use gpxFiles array if available, otherwise fallback to single gpx or empty array
      const files = assetData.gpxFiles || (assetData.gpx ? [assetData.gpx] : []);
      setGpxFiles(files);
      if (files.length > 0) {
        setSelectedGpx(files[0]);
      }
    }
  }, [spot]);

  const getCleanName = (path: string) => {
    const filename = path.split('/').pop() || '';
    return filename.replace('.gpx', '').replace(/-/g, ' ');
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-in fade-in">
      <div className="bg-white rounded-xl max-w-6xl w-full max-h-[90vh] overflow-hidden animate-in slide-in-from-bottom-4 relative flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-[#E0E0E0] flex items-center justify-between bg-white z-10">
          <div>
            <h2 className="text-2xl font-bold text-[#2c3e50]">{spot.name}</h2>
            <p className="text-[#757575] flex items-center gap-2 text-sm mt-1">
              <MapPin className="w-4 h-4" />
              {spot.latitude}, {spot.longitude}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <span className={`px-4 py-1.5 rounded-full text-sm font-bold tracking-wide uppercase ${spot.difficulty === 'Expert' ? 'bg-[#FFEBEE] text-[#D32F2F]' :
                spot.difficulty === 'Advanced' ? 'bg-[#FFF3E0] text-[#F57C00]' :
                  spot.difficulty === 'Intermediate' ? 'bg-[#E3F2FD] text-[#1976D2]' :
                    'bg-[#E8F5E9] text-[#388E3C]'
              }`}>
              {spot.difficulty}
            </span>
            <button
              onClick={onClose}
              className="p-2 hover:bg-[#FAFAFA] rounded-full transition-colors border border-[#E0E0E0]"
            >
              <X className="w-5 h-5 text-[#757575]" />
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-auto p-6 bg-[#FAFAFA]">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">

            {/* Left Column: Map (Takes up 2/3 space on large screens) */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              {/* Map Container */}
              <div className="bg-white rounded-2xl shadow-sm border border-[#E0E0E0] overflow-hidden min-h-[500px] relative">
                {selectedGpx ? (
                  <GpxContainer key={selectedGpx} spot={spot} gpxUrl={selectedGpx} />
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-[#757575] p-12">
                    <Mountain className="w-16 h-16 text-[#E0E0E0] mb-4" />
                    <p className="text-lg font-medium">No GPX track selected</p>
                  </div>
                )}
              </div>

              {/* Description */}
              <div className="bg-white rounded-2xl shadow-sm border border-[#E0E0E0] p-6">
                <h3 className="text-lg font-bold text-[#2c3e50] mb-3">About this Trail</h3>
                <p className="text-[#757575] leading-relaxed">
                  {spot.description || "No description available for this hiking spot."}
                </p>
              </div>
            </div>

            {/* Right Column: Trail Routes List */}
            <div className="lg:col-span-1 flex flex-col gap-6">
              <div className="bg-white rounded-2xl shadow-sm border border-[#E0E0E0] p-6">
                <h3 className="text-lg font-bold text-[#2c3e50] mb-4">Trail Routes</h3>

                {gpxFiles.length > 0 ? (
                  <div className="space-y-3">
                    {gpxFiles.map((file, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedGpx(file)}
                        className={`w-full text-left p-4 rounded-xl border transition-all duration-200 group ${selectedGpx === file
                            ? 'border-[#3498db] bg-[#E3F2FD] shadow-sm'
                            : 'border-[#E0E0E0] hover:border-[#3498db] hover:bg-[#FAFAFA]'
                          }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${selectedGpx === file ? 'bg-[#3498db]' : 'bg-[#BDBDBD]'}`} />
                            <span className={`font-semibold ${selectedGpx === file ? 'text-[#1976D2]' : 'text-[#424242]'}`}>
                              Route {index + 1}
                            </span>
                          </div>
                          {selectedGpx === file && <Activity className="w-4 h-4 text-[#3498db]" />}
                        </div>
                        <p className={`text-sm capitalize line-clamp-2 ${selectedGpx === file ? 'text-[#1E88E5]' : 'text-[#757575]'}`}>
                          {getCleanName(file)}
                        </p>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-[#757575]">
                    <p>No GPX files found for this location.</p>
                  </div>
                )}
              </div>

              {/* Stats Summary (Optional, could be dynamic based on selected GPX) */}
              <div className="bg-[#3498db] rounded-2xl shadow-sm p-6 text-white">
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                  <Info className="w-5 h-5" />
                  Trail Stats
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-white/80 text-xs uppercase font-semibold">Difficulty</p>
                    <p className="font-medium text-lg">{spot.difficulty}</p>
                  </div>
                  <div>
                    <p className="text-white/80 text-xs uppercase font-semibold">Est. Time</p>
                    <p className="font-medium text-lg">{Math.floor(spot.estimated_duration / 60)}h {spot.estimated_duration % 60}m</p>
                  </div>
                  <div>
                    <p className="text-white/80 text-xs uppercase font-semibold">Elevation</p>
                    <p className="font-medium text-lg">{spot.elevation}m</p>
                  </div>
                  <div>
                    <p className="text-white/80 text-xs uppercase font-semibold">Length</p>
                    <p className="font-medium text-lg">{spot.trail_length}km</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

function SpotModal({ spot, onClose, onSave }: { spot?: HikingSpot | null, onClose: () => void, onSave: (data: any) => void }) {
  const [formData, setFormData] = useState({
    name: spot?.name || '',
    description: spot?.description || '',
    latitude: spot?.latitude?.toString() || '',
    longitude: spot?.longitude?.toString() || '',
    difficulty: spot?.difficulty || 'Beginner',
    trail_length: spot?.trail_length?.toString() || '',
    elevation: spot?.elevation?.toString() || '',
    estimated_duration: spot?.estimated_duration?.toString() || '',
    cover_image_url: spot?.cover_image_url || '',
  });

  const handleSubmit = () => {
    // Basic validation
    if (!formData.name || !formData.latitude || !formData.longitude) {
      alert('Please fill in all required fields (Name, Latitude, Longitude)');
      return;
    }

    const submissionData = {
      ...formData,
      latitude: parseFloat(formData.latitude),
      longitude: parseFloat(formData.longitude),
      trail_length: parseFloat(formData.trail_length) || 0,
      elevation: parseInt(formData.elevation) || 0,
      estimated_duration: parseFloat(formData.estimated_duration) || 0,
      // Ensure difficulty matches the enum
      difficulty: formData.difficulty as any
    };

    onSave(submissionData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-in fade-in">
      <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-auto animate-in slide-in-from-bottom-4">
        <div className="p-6 border-b border-[#E0E0E0] flex items-center justify-between">
          <h2>{spot ? 'Edit Hiking Spot' : 'Add New Hiking Spot'}</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#FAFAFA] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Spot Name *</Label>
              <Input
                id="name"
                placeholder="e.g., Mount Rainier"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="difficulty">Difficulty</Label>
              <Select value={formData.difficulty} onValueChange={(value: string) => setFormData({ ...formData, difficulty: value as any })}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select difficulty" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Beginner">Beginner</SelectItem>
                  <SelectItem value="Intermediate">Intermediate</SelectItem>
                  <SelectItem value="Advanced">Advanced</SelectItem>
                  <SelectItem value="Expert">Expert</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="latitude">Latitude *</Label>
              <Input
                id="latitude"
                type="number"
                step="any"
                placeholder="e.g., 46.8523"
                value={formData.latitude}
                onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="longitude">Longitude *</Label>
              <Input
                id="longitude"
                type="number"
                step="any"
                placeholder="e.g., -121.7603"
                value={formData.longitude}
                onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                className="mt-1"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="distance">Distance (km)</Label>
              <Input
                id="distance"
                type="number"
                step="0.1"
                placeholder="e.g., 14.5"
                value={formData.trail_length}
                onChange={(e) => setFormData({ ...formData, trail_length: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="elevation">Elevation (m)</Label>
              <Input
                id="elevation"
                type="number"
                placeholder="e.g., 4500"
                value={formData.elevation}
                onChange={(e) => setFormData({ ...formData, elevation: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="duration">Duration (hours)</Label>
              <Input
                id="duration"
                type="number"
                step="0.5"
                placeholder="e.g., 4.5"
                value={formData.estimated_duration}
                onChange={(e) => setFormData({ ...formData, estimated_duration: e.target.value })}
                className="mt-1"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="image_url">Cover Image URL</Label>
            <Input
              id="image_url"
              placeholder="https://example.com/image.jpg"
              value={formData.cover_image_url}
              onChange={(e) => setFormData({ ...formData, cover_image_url: e.target.value })}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe the hiking spot..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="mt-1 min-h-24"
            />
          </div>

          <div>
            <Label>Amenities</Label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {['Parking', 'Restrooms', 'Water', 'Camping', 'Picnic Area', 'Permits Required'].map((amenity) => (
                <label key={amenity} className="flex items-center gap-2">
                  <input type="checkbox" className="rounded border-[#E0E0E0]" />
                  <span className="text-[#757575]">{amenity}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-[#E0E0E0] flex gap-3 justify-end">
          <Button
            onClick={onClose}
            className="bg-white hover:bg-[#FAFAFA] text-[#757575] border border-[#E0E0E0] rounded-lg"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            className="bg-[#3498db] hover:bg-[#2980b9] text-white rounded-lg"
          >
            {spot ? 'Save Changes' : 'Add Hiking Spot'}
          </Button>
        </div>
      </div>
    </div>
  );
}

function TrailEditorModal({ spot, onClose }: { spot: HikingSpot | null, onClose: () => void }) {
  const polylineColors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'];
  const [loading, setLoading] = useState(false);
  const [existingRoute, setExistingRoute] = useState<TrailRoute | null>(null);
  const [formData, setFormData] = useState({
    route_name: '',
    difficulty: 'medium',
    distance_km: '',
    elevation_gain_m: '',
    estimated_duration_hr: '',
    description: '',
    trail_type: 'loop'
  });

  useEffect(() => {
    if (spot) {
      loadSpotRoutes();
    }
  }, [spot]);

  const loadSpotRoutes = async () => {
    if (!spot) return;
    setLoading(true);
    try {
      const routes = await apiClient.getTrailRoutesBySpot(Number(spot.hiking_spot_id));
      if (routes && routes.length > 0) {
        const route = routes[0]; // Edit the first route found for now
        setExistingRoute(route);
        setFormData({
          route_name: route.route_name,
          difficulty: route.difficulty,
          distance_km: route.distance_km.toString(),
          elevation_gain_m: route.elevation_gain_m.toString(),
          estimated_duration_hr: route.estimated_duration_hr.toString(),
          description: route.description,
          trail_type: route.trail_type
        });
      } else {
        // Pre-fill with spot data if no route exists
        setFormData(prev => ({
          ...prev,
          route_name: spot.name + ' Trail',
          difficulty: spot.difficulty,
          distance_km: spot.trail_length?.toString() || '',
          elevation_gain_m: spot.elevation?.toString() || '',
          estimated_duration_hr: (spot.estimated_duration / 60).toFixed(1) || '', // spot duration is in mins
          description: spot.description || ''
        }));
      }
    } catch (error) {
      console.error('Error loading routes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!spot) return;
    if (!formData.route_name) {
      alert('Please enter a trail name');
      return;
    }

    const routeData = {
      hiking_spot_id: spot.hiking_spot_id,
      route_name: formData.route_name,
      difficulty: formData.difficulty as any,
      distance_km: parseFloat(formData.distance_km) || 0,
      elevation_gain_m: parseInt(formData.elevation_gain_m) || 0,
      estimated_duration_hr: parseFloat(formData.estimated_duration_hr) || 0,
      description: formData.description,
      trail_type: formData.trail_type as any,
      is_active: true
    };

    try {
      if (existingRoute) {
        await apiClient.updateTrailRoute(Number(existingRoute.route_id), routeData);
      } else {
        await apiClient.createTrailRoute(routeData);
      }
      onClose();
    } catch (error) {
      console.error('Error saving trail route:', error);
      alert('Failed to save trail route');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-in fade-in">
      <div className="bg-white rounded-xl max-w-6xl w-full max-h-[90vh] overflow-auto animate-in slide-in-from-bottom-4">
        <div className="p-6 border-b border-[#E0E0E0] flex items-center justify-between">
          <h2>{existingRoute ? 'Edit Trail Route' : 'Create Trail Route'} {spot ? `- ${spot.name}` : ''}</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#FAFAFA] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="text-center py-12 text-[#757575]">Loading trail data...</div>
          ) : (
            <div className="grid grid-cols-2 gap-6">
              {/* Interactive Map Placeholder - In a real app this would be a map editor */}
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <h3>Interactive Trail Map</h3>
                  <div className="flex gap-2">
                    <Button className="bg-white hover:bg-[#FAFAFA] text-[#757575] border border-[#E0E0E0] rounded-lg p-2">
                      <ZoomIn className="w-4 h-4" />
                    </Button>
                    <Button className="bg-white hover:bg-[#FAFAFA] text-[#757575] border border-[#E0E0E0] rounded-lg p-2">
                      <ZoomOut className="w-4 h-4" />
                    </Button>
                    <Button className="bg-white hover:bg-[#FAFAFA] text-[#757575] border border-[#E0E0E0] rounded-lg p-2">
                      <Maximize2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-[#E8F5E9] to-[#C8E6C9] rounded-lg h-96 relative overflow-hidden flex items-center justify-center">
                  <p className="text-[#2e7d32] font-medium">Map Editor Placeholder</p>
                  {/* SVG Visualization kept for aesthetics */}
                  <svg className="absolute inset-0 w-full h-full opacity-50 pointer-events-none" viewBox="0 0 400 300">
                    <path
                      d="M 40 240 Q 100 160, 160 180 T 280 120 T 360 60"
                      stroke={polylineColors[0]}
                      strokeWidth="4"
                      fill="none"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <div className="mt-4 bg-[#FAFAFA] rounded-lg p-4 border border-[#E0E0E0]">
                  <p className="text-[#757575] mb-2">Trail Colors:</p>
                  <div className="flex gap-2">
                    {polylineColors.map((color, i) => (
                      <button
                        key={i}
                        className="w-8 h-8 rounded border-2 border-white shadow-sm hover:scale-110 transition-transform"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Trail Details Form */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="trail-name">Trail Name</Label>
                  <Input
                    id="trail-name"
                    value={formData.route_name}
                    onChange={(e) => setFormData({ ...formData, route_name: e.target.value })}
                    className="mt-1"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="trail-difficulty">Difficulty</Label>
                    <Select
                      value={formData.difficulty}
                      onValueChange={(value: string) => setFormData({ ...formData, difficulty: value as any })}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Beginner">Beginner</SelectItem>
                        <SelectItem value="Intermediate">Intermediate</SelectItem>
                        <SelectItem value="Advanced">Advanced</SelectItem>
                        <SelectItem value="Expert">Expert</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="trail-type">Trail Type</Label>
                    <Select
                      value={formData.trail_type}
                      onValueChange={(value: string) => setFormData({ ...formData, trail_type: value as any })}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="loop">Loop</SelectItem>
                        <SelectItem value="out_and_back">Out and Back</SelectItem>
                        <SelectItem value="point_to_point">Point to Point</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="distance">Distance (km)</Label>
                    <Input
                      id="distance"
                      type="number"
                      step="0.1"
                      value={formData.distance_km}
                      onChange={(e) => setFormData({ ...formData, distance_km: e.target.value })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="elevation">Elevation Gain (m)</Label>
                    <Input
                      id="elevation"
                      type="number"
                      value={formData.elevation_gain_m}
                      onChange={(e) => setFormData({ ...formData, elevation_gain_m: e.target.value })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="duration">Duration (hr)</Label>
                    <Input
                      id="duration"
                      type="number"
                      step="0.5"
                      value={formData.estimated_duration_hr}
                      onChange={(e) => setFormData({ ...formData, estimated_duration_hr: e.target.value })}
                      className="mt-1"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="trail-description">Description</Label>
                  <Textarea
                    id="trail-description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe the trail route, highlights, and important notes..."
                    className="mt-1 min-h-32"
                  />
                </div>

                <div className="bg-[#2196F3]/10 border border-[#2196F3]/20 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <Info className="w-5 h-5 text-[#2196F3] mt-0.5" />
                    <div>
                      <p className="text-[#2196F3]">Trail Editing Tips</p>
                      <p className="text-[#757575] mt-1">Click on the map to add waypoints. Drag markers to adjust the trail route. Use the color palette to change trail appearance.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-[#E0E0E0] flex gap-3 justify-end">
          <Button
            onClick={onClose}
            className="bg-white hover:bg-[#FAFAFA] text-[#757575] border border-[#E0E0E0] rounded-lg"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            className="bg-[#3498db] hover:bg-[#2980b9] text-white rounded-lg"
          >
            Save Trail
          </Button>
        </div>
      </div>
    </div>
  );
}

