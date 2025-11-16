import React, { useState, useEffect } from 'react';
import { apiClient } from '../api/client';
import { SharedHikingSpot as HikingSpot, SharedTrailRoute as TrailRoute } from '../api/shared-config';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Plus, Map, Upload, Edit, Trash2, Star, MapPin, Mountain, Search, ZoomIn, ZoomOut, Maximize2, X, Info } from 'lucide-react';

export function HikingSpots() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showTrailEditor, setShowTrailEditor] = useState(false);
  const [selectedSpot, setSelectedSpot] = useState<HikingSpot | null>(null);
  const [hikingSpots, setHikingSpots] = useState<HikingSpot[]>([]);
  const [trailRoutes, setTrailRoutes] = useState<TrailRoute[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('all');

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

  const handleDeleteSpot = async (spotId: string | number) => {
    if (window.confirm('Are you sure you want to delete this hiking spot?')) {
      try {
        await apiClient.deleteHikingSpot(spotId);
        loadHikingSpots();
      } catch (error) {
        console.error('Error deleting hiking spot:', error);
      }
    }
  };

  const filteredSpots = hikingSpots.filter(spot => {
    const matchesSearch = searchQuery === '' || 
      spot.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      spot.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDifficulty = filterDifficulty === 'all' || spot.difficulty === filterDifficulty;
    return matchesSearch && matchesDifficulty;
  });

  const polylineColors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="mb-2">Hiking Spots & Trails</h1>
        <p className="text-[#757575]">Manage hiking locations, trails, and route information</p>
      </div>

      <div className="grid grid-cols-3 gap-6 mb-6">
        <Button
          onClick={() => setShowAddModal(true)}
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
              {/* Map Preview */}
              <div className="w-64 h-48 bg-gradient-to-br from-[#E8F5E9] to-[#C8E6C9] rounded-lg relative overflow-hidden flex-shrink-0">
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
                  <span className={`px-3 py-1 rounded-full ${
                    spot.difficulty === 'Expert' ? 'bg-[#F44336]/10 text-[#F44336]' :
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
                    onClick={() => {
                      setSelectedSpot(spot);
                      setShowTrailEditor(true);
                    }}
                    className="bg-[#3498db] hover:bg-[#2980b9] text-white rounded-lg"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Trail
                  </Button>
                  <Button className="bg-white hover:bg-[#FAFAFA] text-[#757575] border border-[#E0E0E0] rounded-lg">
                    <Map className="w-4 h-4 mr-2" />
                    View Details
                  </Button>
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

      {showAddModal && <AddSpotModal onClose={() => setShowAddModal(false)} />}
      {showTrailEditor && <TrailEditorModal spot={selectedSpot} onClose={() => {
        setShowTrailEditor(false);
        setSelectedSpot(null);
      }} />}
    </div>
  );
}

function AddSpotModal({ onClose }: any) {
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    difficulty: '',
    distance: '',
    elevation: '',
    description: '',
  });

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-in fade-in">
      <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-auto animate-in slide-in-from-bottom-4">
        <div className="p-6 border-b border-[#E0E0E0] flex items-center justify-between">
          <h2>Add New Hiking Spot</h2>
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
              <Label htmlFor="name">Trail Name</Label>
              <Input
                id="name"
                placeholder="e.g., Mount Rainier Summit Trail"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                placeholder="e.g., Washington"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="mt-1"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="difficulty">Difficulty</Label>
              <Select value={formData.difficulty} onValueChange={(value: string) => setFormData({ ...formData, difficulty: value })}>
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
            <div>
              <Label htmlFor="distance">Distance</Label>
              <Input
                id="distance"
                placeholder="e.g., 14.5 mi"
                value={formData.distance}
                onChange={(e) => setFormData({ ...formData, distance: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="elevation">Elevation Gain</Label>
              <Input
                id="elevation"
                placeholder="e.g., 4,500 ft"
                value={formData.elevation}
                onChange={(e) => setFormData({ ...formData, elevation: e.target.value })}
                className="mt-1"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe the trail..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="mt-1 min-h-24"
            />
          </div>

          <div>
            <Label htmlFor="gpx">GPX File (optional)</Label>
            <div className="mt-1 border-2 border-dashed border-[#E0E0E0] rounded-lg p-8 text-center hover:border-[#3498db] transition-colors cursor-pointer">
              <Upload className="w-12 h-12 text-[#757575] mx-auto mb-2" />
              <p className="text-[#757575]">Click to upload or drag and drop</p>
              <p className="text-[#757575]">GPX files only</p>
            </div>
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
          <Button className="bg-[#3498db] hover:bg-[#2980b9] text-white rounded-lg">
            Add Hiking Spot
          </Button>
        </div>
      </div>
    </div>
  );
}

function TrailEditorModal({ spot, onClose }: any) {
  const polylineColors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-in fade-in">
      <div className="bg-white rounded-xl max-w-6xl w-full max-h-[90vh] overflow-auto animate-in slide-in-from-bottom-4">
        <div className="p-6 border-b border-[#E0E0E0] flex items-center justify-between">
          <h2>Trail Editor {spot ? `- ${spot.name}` : ''}</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#FAFAFA] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-2 gap-6">
            {/* Interactive Map */}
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
              <div className="bg-gradient-to-br from-[#E8F5E9] to-[#C8E6C9] rounded-lg h-96 relative overflow-hidden">
                <svg className="w-full h-full" viewBox="0 0 400 300">
                  {/* Trail Path with multiple segments */}
                  <path
                    d="M 40 240 Q 100 160, 160 180 T 280 120 T 360 60"
                    stroke={polylineColors[0]}
                    strokeWidth="4"
                    fill="none"
                    strokeLinecap="round"
                  />
                  {/* Start Marker */}
                  <circle cx="40" cy="240" r="8" fill="#2ecc71" stroke="white" strokeWidth="3" />
                  <text x="40" y="260" textAnchor="middle" className="fill-[#2ecc71]">Start</text>
                  {/* End Marker */}
                  <circle cx="360" cy="60" r="8" fill="#e74c3c" stroke="white" strokeWidth="3" />
                  <text x="360" y="50" textAnchor="middle" className="fill-[#e74c3c]">End</text>
                  {/* Waypoints */}
                  <circle cx="160" cy="180" r="5" fill="#3498db" stroke="white" strokeWidth="2" />
                  <circle cx="280" cy="120" r="5" fill="#3498db" stroke="white" strokeWidth="2" />
                  {/* Topographic Lines */}
                  <path d="M 0 200 Q 200 190, 400 200" stroke="#000" strokeWidth="0.5" fill="none" opacity="0.2" />
                  <path d="M 0 140 Q 200 130, 400 140" stroke="#000" strokeWidth="0.5" fill="none" opacity="0.2" />
                  <path d="M 0 80 Q 200 70, 400 80" stroke="#000" strokeWidth="0.5" fill="none" opacity="0.2" />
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
                  defaultValue={spot?.name || ''}
                  className="mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="trail-difficulty">Difficulty</Label>
                  <Select defaultValue={spot?.difficulty || ''}>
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
                  <Label htmlFor="duration">Duration</Label>
                  <Input
                    id="duration"
                    placeholder="e.g., 6-8 hours"
                    className="mt-1"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="trail-description">Description</Label>
                <Textarea
                  id="trail-description"
                  placeholder="Describe the trail route, highlights, and important notes..."
                  className="mt-1 min-h-32"
                />
              </div>

              <div>
                <Label>Trail Statistics</Label>
                <div className="mt-2 space-y-2">
                  <div className="flex items-center justify-between p-3 bg-[#FAFAFA] rounded-lg">
                    <span className="text-[#757575]">Total Distance:</span>
                    <span>{spot?.distance || 'N/A'}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-[#FAFAFA] rounded-lg">
                    <span className="text-[#757575]">Elevation Gain:</span>
                    <span>{spot?.elevation || 'N/A'}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-[#FAFAFA] rounded-lg">
                    <span className="text-[#757575]">Waypoints:</span>
                    <span>2</span>
                  </div>
                </div>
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
        </div>

        <div className="p-6 border-t border-[#E0E0E0] flex gap-3 justify-end">
          <Button
            onClick={onClose}
            className="bg-white hover:bg-[#FAFAFA] text-[#757575] border border-[#E0E0E0] rounded-lg"
          >
            Cancel
          </Button>
          <Button className="bg-[#3498db] hover:bg-[#2980b9] text-white rounded-lg">
            Save Trail
          </Button>
        </div>
      </div>
    </div>
  );
}

