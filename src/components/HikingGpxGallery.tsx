import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Button } from './ui/button';
import { Maximize2, Minus, Plus, MapPin, Mountain, Clock, TrendingUp, ChevronLeft, ChevronRight, Activity } from 'lucide-react';


import { SharedHikingSpot } from '../api/shared-config';

// Fix for default marker icons in Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface GpxContainerProps {
    spot: SharedHikingSpot;
    gpxUrl: string;
}

export function GpxContainer({ spot, gpxUrl }: GpxContainerProps) {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<L.Map | null>(null);
    const [elevationInfo, setElevationInfo] = useState<{ max: number; min: number; gain: number; loss: number } | null>(null);
    const [distance, setDistance] = useState<number>(0);

    useEffect(() => {
        if (!mapRef.current || !gpxUrl) return;

        const initMap = async () => {
            // @ts-ignore
            if (typeof window !== 'undefined') {
                (window as any).L = L;
            }
            await import('leaflet-gpx');

            // Initialize map if not already done
            if (!mapInstanceRef.current) {
                mapInstanceRef.current = L.map(mapRef.current!, {
                    zoomControl: false, // We'll add custom controls
                    scrollWheelZoom: false,
                });

                L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                }).addTo(mapInstanceRef.current);
            }

            const map = mapInstanceRef.current;

            // Load GPX
            // @ts-ignore - leaflet-gpx types might be missing or incomplete
            new L.GPX(gpxUrl, {
                async: true,
                marker_options: {
                    startIconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet-gpx/1.7.0/pin-icon-start.png',
                    endIconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet-gpx/1.7.0/pin-icon-end.png',
                    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet-gpx/1.7.0/pin-shadow.png',
                },
                polyline_options: {
                    color: '#f39c12',
                    opacity: 0.8,
                    weight: 5,
                    lineCap: 'round'
                }
            }).on('loaded', function (e: any) {
                const gpx = e.target;
                map.fitBounds(gpx.getBounds());

                setDistance(gpx.get_distance() / 1000); // Convert to km
                setElevationInfo({
                    max: gpx.get_elevation_max(),
                    min: gpx.get_elevation_min(),
                    gain: gpx.get_elevation_gain(),
                    loss: gpx.get_elevation_loss()
                });
            }).addTo(map);
        };

        initMap();

        return () => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
            }
        };
    }, [gpxUrl]);

    const handleZoomIn = () => mapInstanceRef.current?.zoomIn();
    const handleZoomOut = () => mapInstanceRef.current?.zoomOut();
    const handleFullscreen = () => {
        if (mapRef.current?.requestFullscreen) {
            mapRef.current.requestFullscreen();
        }
    };

    return (
        <div className="mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Map Container */}
            <div className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0] overflow-hidden relative h-[400px] mb-6 group">
                <div ref={mapRef} className="w-full h-full z-0" />

                {/* Custom Controls */}
                <div className="absolute top-4 left-4 z-[400] flex flex-col gap-2">
                    <div className="bg-white rounded-lg shadow-md border border-[#E0E0E0] overflow-hidden">
                        <button onClick={handleZoomIn} className="p-2 hover:bg-[#FAFAFA] border-b border-[#E0E0E0] flex items-center justify-center w-10 h-10 transition-colors">
                            <Plus className="w-5 h-5 text-[#757575]" />
                        </button>
                        <button onClick={handleZoomOut} className="p-2 hover:bg-[#FAFAFA] flex items-center justify-center w-10 h-10 transition-colors">
                            <Minus className="w-5 h-5 text-[#757575]" />
                        </button>
                    </div>
                </div>

                <div className="absolute top-4 right-4 z-[400]">
                    <button onClick={handleFullscreen} className="bg-white p-2 rounded-lg shadow-md border border-[#E0E0E0] hover:bg-[#FAFAFA] transition-colors w-10 h-10 flex items-center justify-center">
                        <Maximize2 className="w-5 h-5 text-[#757575]" />
                    </button>
                </div>

                {/* Start/End Indicators (Visual only, map has markers) */}
                <div className="absolute bottom-4 right-4 z-[400] flex flex-col gap-2">
                    {/* Can add legend here if needed */}
                </div>
            </div>

            {/* Trail Routes Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-[#E0E0E0] p-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-2 h-full bg-[#3498db]" />

                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">

                    {/* Left: Title and Icon */}
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-[#FFF8E1] flex items-center justify-center flex-shrink-0 border-2 border-[#FFE082]">
                            {/* Sun/Weather Icon placeholder */}
                            <div className="w-8 h-8 rounded-full bg-[#FFC107]" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-[#2c3e50] mb-1">{spot.name}</h3>
                            <p className="text-[#757575] flex items-center gap-2 text-sm">
                                <MapPin className="w-4 h-4" />
                                {spot.latitude.toFixed(4)}, {spot.longitude.toFixed(4)}
                            </p>
                        </div>
                    </div>

                    {/* Middle: Difficulty Badge */}
                    <div className="flex-shrink-0">
                        <span className={`px-4 py-1.5 rounded-full text-sm font-bold tracking-wide uppercase ${spot.difficulty === 'Expert' ? 'bg-[#FFEBEE] text-[#D32F2F]' :
                            spot.difficulty === 'Advanced' ? 'bg-[#FFF3E0] text-[#F57C00]' :
                                spot.difficulty === 'Intermediate' ? 'bg-[#E3F2FD] text-[#1976D2]' :
                                    'bg-[#E8F5E9] text-[#388E3C]'
                            }`}>
                            {spot.difficulty}
                        </span>
                    </div>

                    {/* Right: Stats & Slider */}
                    <div className="flex items-center gap-6 flex-1 justify-end">
                        <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" className="rounded-full hover:bg-[#F5F5F5]">
                                <ChevronLeft className="w-6 h-6 text-[#BDBDBD]" />
                            </Button>
                            <div className="text-right min-w-[100px]">
                                <div className="text-2xl font-bold text-[#2c3e50]">{(distance || spot.trail_length).toFixed(1)} <span className="text-sm font-normal text-[#757575]">km</span></div>
                            </div>
                            <Button variant="ghost" size="icon" className="rounded-full hover:bg-[#F5F5F5]">
                                <ChevronRight className="w-6 h-6 text-[#BDBDBD]" />
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Bottom Stats Row */}
                <div className="mt-6 pt-6 border-t border-[#F5F5F5] grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#FAFAFA] -mx-6 -mb-6 px-6 py-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-white rounded-lg shadow-sm">
                            <TrendingUp className="w-5 h-5 text-[#757575]" />
                        </div>
                        <div>
                            <p className="text-xs text-[#9E9E9E] uppercase font-semibold">Elevation Gain</p>
                            <p className="font-medium text-[#424242]">{elevationInfo ? Math.round(elevationInfo.gain) : spot.elevation} m</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-white rounded-lg shadow-sm">
                            <Clock className="w-5 h-5 text-[#757575]" />
                        </div>
                        <div>
                            <p className="text-xs text-[#9E9E9E] uppercase font-semibold">Est. Duration</p>
                            <p className="font-medium text-[#424242]">{Math.floor(spot.estimated_duration / 60)}h {spot.estimated_duration % 60}m</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-white rounded-lg shadow-sm">
                            <Activity className="w-5 h-5 text-[#757575]" />
                        </div>
                        <div>
                            <p className="text-xs text-[#9E9E9E] uppercase font-semibold">Route Type</p>
                            <p className="font-medium text-[#424242]">Loop</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

