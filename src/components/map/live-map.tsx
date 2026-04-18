"use client";

import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import * as turf from '@turf/turf';
import { useLocationTracker } from '@/hooks/use-location-tracker';
import { useSocket } from '@/context/socket-context';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Play, Square, Navigation2, Users, WifiOff, Zap, ShieldAlert } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

import { SessionSummary } from './session-summary';

export function LiveMap() {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const accuracyCircleRef = useRef<L.Circle | null>(null);
  const trailRef = useRef<L.Polyline | null>(null);
  const territoryRef = useRef<L.Polygon | null>(null);
  const rivalMarkersRef = useRef<{ [id: string]: L.CircleMarker }>({});

  const [isTracking, setIsTracking] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [hasCentered, setHasCentered] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [lastSession, setLastSession] = useState<any>(null);
  
  const { points, currentLocation, error, elapsedTime, steps } = useLocationTracker(isTracking);
  const { socket, isConnected } = useSocket();
  const { toast } = useToast();

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Monitor connectivity
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    mapRef.current = L.map(mapContainerRef.current, {
      center: [40, -74.5],
      zoom: 15,
      zoomControl: false,
      attributionControl: false
    });

    // Use High-Detail OSM Standard tiles for maximum tactical data
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(mapRef.current);

    // Add Attribution manually at bottom right
    L.control.attribution({ position: 'bottomright' }).addTo(mapRef.current);

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  // Auto-center on first location fix
  useEffect(() => {
    if (currentLocation && mapRef.current && !hasCentered) {
        mapRef.current.flyTo([currentLocation.latitude, currentLocation.longitude], 17);
        setHasCentered(true);
    }
  }, [currentLocation, hasCentered]);

  // Update Visuals (Trail & Territory Polygon)
  useEffect(() => {
    // Update User Marker
    if (currentLocation && mapRef.current) {
        const userLatLng: L.LatLngExpression = [currentLocation.latitude, currentLocation.longitude];
        if (!userMarkerRef.current) {
            userMarkerRef.current = L.marker(userLatLng, {
                icon: L.divIcon({
                    className: 'user-marker-container',
                    html: `
                        <div class="relative flex items-center justify-center">
                            <div class="absolute w-10 h-10 bg-[#4285F4] rounded-full opacity-20 animate-ping"></div>
                            <div class="absolute w-6 h-6 bg-[#4285F4] rounded-full opacity-40 animate-pulse"></div>
                            <div class="relative w-4 h-4 bg-[#4285F4] rounded-full border-2 border-white shadow-[0_0_15px_rgba(66,133,244,0.8)]"></div>
                        </div>
                    `,
                    iconSize: [40, 40],
                    iconAnchor: [20, 20]
                })
            }).addTo(mapRef.current);
        } else {
            userMarkerRef.current.setLatLng(userLatLng);
        }

        // Update Accuracy Circle
        if (currentLocation.accuracy) {
            if (!accuracyCircleRef.current) {
                accuracyCircleRef.current = L.circle(userLatLng, {
                    radius: currentLocation.accuracy,
                    color: '#4285F4',
                    fillColor: '#4285F4',
                    fillOpacity: 0.1,
                    weight: 1,
                    dashArray: '5, 5'
                }).addTo(mapRef.current);
            } else {
                accuracyCircleRef.current.setLatLng(userLatLng);
                accuracyCircleRef.current.setRadius(currentLocation.accuracy);
            }
        }
    }

    if (!mapRef.current || !points.length) return;

    const latlngs = points.map(p => [p.latitude, p.longitude] as L.LatLngExpression);
    
    // Update Line (Trail)
    if (!trailRef.current) {
        trailRef.current = L.polyline(latlngs, {
            color: '#4285F4',
            weight: 4,
            opacity: 0.8,
            lineCap: 'round'
        }).addTo(mapRef.current);
    } else {
        trailRef.current.setLatLngs(latlngs);
    }

    // Update Polygon (Territory)
    if (points.length >= 3) {
      try {
        const coords = points.map(p => [p.longitude, p.latitude]);
        const line = turf.lineString(coords);
        const bbox = turf.bbox(line);
        const polyCoords = turf.bboxPolygon(bbox).geometry.coordinates[0];
        
        const leafletPolyCoords = polyCoords.map(c => [c[1], c[0]] as L.LatLngExpression);

        if (!territoryRef.current) {
            territoryRef.current = L.polygon(leafletPolyCoords, {
                color: '#4285F4',
                fillColor: '#4285F4',
                fillOpacity: 0.2,
                weight: 1
            }).addTo(mapRef.current);
        } else {
            territoryRef.current.setLatLngs(leafletPolyCoords);
        }
      } catch (e) {
        console.error("Geometry error", e);
      }
    }

    // Broadcast
    if (socket && currentLocation && isTracking) {
      socket.emit('location-update', { id: socket.id, ...currentLocation });
    }
  }, [points, socket, currentLocation, isTracking]);

  // Handle Rival Intersections & Markers
  useEffect(() => {
    if (!socket || !mapRef.current) return;
    
    socket.on('rival-location', (data: { id: string, latitude: number, longitude: number }) => {
      const rivalLatLng: L.LatLngExpression = [data.latitude, data.longitude];
      
      // Update/Create Rival Marker
      if (!rivalMarkersRef.current[data.id]) {
          rivalMarkersRef.current[data.id] = L.circleMarker(rivalLatLng, {
              radius: 8,
              fillColor: '#ec4899',
              color: '#fff',
              weight: 2,
              fillOpacity: 0.8
          }).addTo(mapRef.current!);
      } else {
          rivalMarkersRef.current[data.id].setLatLng(rivalLatLng);
      }

      // Check distance for proximity alert
      if (currentLocation) {
        const from = turf.point([currentLocation.longitude, currentLocation.latitude]);
        const to = turf.point([data.longitude, data.latitude]);
        const distance = turf.distance(from, to, { units: 'meters' });
        
        if (distance < 50) {
          toast({
            title: "Rival Nearby!",
            description: "A rival explorer is within detection range.",
            variant: "destructive",
          });
        }
      }
    });

    return () => { socket.off('rival-location'); };
  }, [socket, currentLocation, toast]);

  // Recenter Logic
  const handleRecenter = () => {
    if (currentLocation && mapRef.current) {
        mapRef.current.flyTo([currentLocation.latitude, currentLocation.longitude], 17);
    }
  };

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#0a0a0a] selection:bg-none">
      <div ref={mapContainerRef} className="h-full w-full z-0" />
      
      <style jsx global>{`
        .leaflet-container {
            background: #0a0a0a !important;
            border: none;
        }
        .leaflet-tile {
            /* Clean, high-visibility state */
        }
        .user-marker-container {
            background: none !important;
            border: none !important;
        }
      `}</style>
      
      {/* Offline Mode Overlay */}
      {!isOnline && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
           <Card className="max-w-xs border-orange-500/50 bg-black/80 p-8 text-center text-white">
              <WifiOff className="mx-auto mb-4 h-12 w-12 text-orange-500" />
              <h2 className="mb-2 text-xl font-bold">Offline Mode</h2>
              <p className="text-sm text-white/60">Using cached maps. Global sync paused.</p>
           </Card>
        </div>
      )}

      {/* Top HUD */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 z-10 w-full max-w-lg px-4 flex justify-between gap-4 pointer-events-none">
         <div className="flex-1 flex items-center gap-3 px-4 py-2 rounded-full border border-white/10 bg-black/40 backdrop-blur-md pointer-events-auto">
            <Zap size={16} className="text-yellow-500" />
            <div className="flex flex-col">
                <span className="text-[10px] uppercase tracking-widest text-white/40">OpenMesh Engine</span>
                <span className="text-xs font-mono text-white/80">OSM Active</span>
            </div>
         </div>

         <div className="flex items-center gap-2 px-3 py-1 rounded-full border border-white/20 bg-black/40 backdrop-blur-md pointer-events-auto">
            <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
            <span className="text-[10px] uppercase tracking-widest text-white/70">
                {isConnected ? 'LIVE' : 'DISCONNECTED'}
            </span>
         </div>
      </div>

      {/* Main Controls HUD */}
      <div className="absolute bottom-10 left-1/2 z-10 -translate-x-1/2 w-full max-w-2xl px-6">
        <Card className="flex flex-row items-center justify-between gap-4 border-white/20 bg-black/80 p-4 backdrop-blur-2xl text-white shadow-2xl">
          <div className="flex flex-col items-center px-2">
            <span className="text-[10px] text-white/40 uppercase tracking-[0.2em]">Distance</span>
            <span className="text-xl font-bold font-mono tracking-tighter">{(points.length * 0.01).toFixed(2)}<span className="text-xs ml-1 text-white/40">km</span></span>
          </div>
          
          <div className="h-8 w-[1px] bg-white/10" />

          <div className="flex flex-col items-center px-2">
            <span className="text-[10px] text-white/40 uppercase tracking-[0.2em]">Steps</span>
            <span className="text-xl font-bold font-mono tracking-tighter">{steps}</span>
          </div>

          <div className="h-8 w-[1px] bg-white/10 md:hidden block" />
          
          <div className="flex items-center gap-2">
            <Button 
                size="icon" 
                variant="outline" 
                className="rounded-full border-white/10 bg-white/5 hover:bg-white/10 hidden sm:flex"
                onClick={handleRecenter}
            >
                <Navigation2 className="h-4 w-4" />
            </Button>

            <Button 
                size="lg"
                className={isTracking 
                    ? "bg-red-500 hover:bg-red-600 px-6 sm:px-10 rounded-full font-bold shadow-[0_0_20px_rgba(239,68,68,0.4)] transition-all" 
                    : "bg-[#4285F4] hover:bg-[#3367D6] px-6 sm:px-10 rounded-full font-bold shadow-[0_0_20px_rgba(66,133,244,0.4)] transition-all"}
                onClick={() => {
                    if (isTracking) {
                        // Ending session
                        const sessionData = {
                            id: Date.now().toString(),
                            distance: (points.length * 0.01).toFixed(2),
                            steps: steps,
                            time: formatTime(elapsedTime),
                            points: points.length * 5,
                            date: new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })
                        };
                        
                        setLastSession(sessionData);
                        setShowSummary(true);
                        
                        // Save to localStorage history
                        const history = JSON.parse(localStorage.getItem('fittrack_history') || '[]');
                        localStorage.setItem('fittrack_history', JSON.stringify([sessionData, ...history]));
                        
                        toast({ title: "Session Summarized", description: `You claimed Sector 7G today.` });
                    } else {
                        // Starting session
                        toast({ title: "Track Active", description: "Every step is now a digital claim." });
                    }
                    setIsTracking(!isTracking);
                }}
            >
                {isTracking ? <Square className="mr-2 h-4 w-4 fill-current" /> : <Play className="mr-2 h-4 w-4 fill-current" />}
                {isTracking ? "End Mission" : "Start Track"}
            </Button>
          </div>

          <div className="h-8 w-[1px] bg-white/10" />

          <div className="flex flex-col items-center px-2">
            <span className="text-[10px] text-white/40 uppercase tracking-[0.2em]">Time</span>
            <span className="text-xl font-bold font-mono tracking-tighter">{formatTime(elapsedTime)}</span>
          </div>

          <div className="h-8 w-[1px] bg-white/10 hide-sm" />

          <div className="flex flex-col items-center px-2">
            <span className="text-[10px] text-white/40 uppercase tracking-[0.2em]">Points</span>
            <span className="text-xl font-bold font-mono text-[#4285F4]">+{points.length * 5}</span>
          </div>
        </Card>
      </div>

      {error && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-20">
          <Card className="border-red-500/50 bg-red-500/10 p-4 backdrop-blur-md text-red-500 font-mono text-xs">
             [ERR] GPS_UNAVAILABLE: {error}
          </Card>
        </div>
      )}

      {/* Floating Action Buttons */}
      <div className="absolute top-1/2 right-6 -translate-y-1/2 z-10 flex flex-col gap-4">
         <div className="p-1 rounded-full bg-white/5 border border-white/10 backdrop-blur-md flex flex-col gap-2">
            <Button variant="ghost" size="icon" className="rounded-full hover:bg-white/10 text-white/60 hover:text-[#4285F4]">
                <Users className="h-4 w-4" />
            </Button>
         </div>
      </div>

      {showSummary && lastSession && (
        <SessionSummary 
            {...lastSession}
            onClose={() => setShowSummary(false)}
        />
      )}
    </div>
  );
}
