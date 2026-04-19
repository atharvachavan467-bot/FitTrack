"use client";

import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import * as turf from '@turf/turf';
import { useLocationTracker } from '@/hooks/use-location-tracker';
import { useSocket } from '@/context/socket-context';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Play, Square, Navigation2, Users, WifiOff, Zap, ShieldAlert, Footprints, Bike, X } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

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
  const [showModeSelector, setShowModeSelector] = useState(false);
  const [activityMode, setActivityMode] = useState<'walking' | 'cycling' | null>(null);
  const [lastSession, setLastSession] = useState<any>(null);
  
  const { points, currentLocation, error, elapsedTime, steps, distanceKm, totalDistance, gpsAccuracy, setActivityMode: setTrackerMode } = useLocationTracker(isTracking);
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

    // Standard OpenStreetMap tiles — same clean, colorful look. maxZoom 19 for maximum detail.
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      maxNativeZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      crossOrigin: true,
    }).addTo(mapRef.current);

    // Zoom in close by default for walking accuracy
    L.control.zoom({ position: 'bottomleft' }).addTo(mapRef.current);
    L.control.attribution({ position: 'bottomright' }).addTo(mapRef.current);

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  // Auto-center on first location fix — zoom to street level for accuracy
  useEffect(() => {
    if (currentLocation && mapRef.current && !hasCentered) {
        mapRef.current.flyTo([currentLocation.latitude, currentLocation.longitude], 19, { duration: 1.5 });
        setHasCentered(true);
    }
  }, [currentLocation, hasCentered]);

  // Update Visuals (Trail & Territory Polygon)
  useEffect(() => {
    // Update User Marker
    if (currentLocation && mapRef.current) {
        const userLatLng: L.LatLngExpression = [currentLocation.latitude, currentLocation.longitude];
        const heading = currentLocation.heading;
        const markerHtml = `
          <div style="position:relative;width:48px;height:48px;display:flex;align-items:center;justify-content:center;">
            ${heading != null ? `
            <div style="
              position:absolute;
              width:0;height:0;
              border-left:8px solid transparent;
              border-right:8px solid transparent;
              border-bottom:20px solid #4285F4;
              top:-4px;
              transform:rotate(${heading}deg);
              transform-origin:8px 28px;
              filter:drop-shadow(0 0 4px rgba(66,133,244,0.8));
            "></div>` : ''}
            <div style="position:absolute;width:48px;height:48px;background:rgba(66,133,244,0.15);border-radius:50%;"></div>
            <div style="position:absolute;width:22px;height:22px;background:rgba(66,133,244,0.35);border-radius:50%;animation:pulse 2s infinite;"></div>
            <div style="position:relative;width:16px;height:16px;background:#4285F4;border-radius:50%;border:2.5px solid white;box-shadow:0 0 0 2px rgba(66,133,244,0.4),0 0 20px rgba(66,133,244,0.8);"></div>
          </div>`;

        if (!userMarkerRef.current) {
            userMarkerRef.current = L.marker(userLatLng, {
                icon: L.divIcon({
                    className: 'user-marker-container',
                    html: markerHtml,
                    iconSize: [48, 48],
                    iconAnchor: [24, 24]
                })
            }).addTo(mapRef.current);
        } else {
            userMarkerRef.current.setLatLng(userLatLng);
            // Update heading arrow in place
            const el = userMarkerRef.current.getElement();
            if (el) el.querySelector('.user-marker-container')?.setAttribute('data-heading', String(heading ?? ''));
            (userMarkerRef.current as any).setIcon(L.divIcon({
                className: 'user-marker-container',
                html: markerHtml,
                iconSize: [48, 48],
                iconAnchor: [24, 24]
            }));
        }

        // Update accuracy halo — matches the blue translucent circle Google Maps shows
        if (currentLocation.accuracy) {
            if (!accuracyCircleRef.current) {
                accuracyCircleRef.current = L.circle(userLatLng, {
                    radius: currentLocation.accuracy,
                    color: '#4285F4',
                    fillColor: '#4285F4',
                    fillOpacity: 0.08,
                    weight: 1.5,
                    opacity: 0.4,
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
    <div className="relative h-full w-full overflow-hidden bg-[#0a0a0a] selection:bg-none">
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
      {/* GPS Signal Indicator — overlays in top-right */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-2 px-3 py-1.5 rounded-xl glass border-white/10 pointer-events-auto shadow-xl">
         <div className={`h-2 w-2 rounded-full ${
           gpsAccuracy == null ? 'bg-white/20' :
           gpsAccuracy <= 8  ? 'bg-green-400 animate-pulse' :
           gpsAccuracy <= 20 ? 'bg-yellow-400 animate-pulse' :
           'bg-red-400 animate-pulse'
         }`} />
         <span className="text-[8px] font-black uppercase tracking-[0.2em] text-white/60">
           {gpsAccuracy != null ? `±${Math.round(gpsAccuracy)}m` : 'GPS'}
         </span>
      </div>

      {/* Top HUD */}
      <motion.div
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="absolute top-3 left-3 right-16 z-10 flex justify-start gap-3 pointer-events-none"
      >
         <div className="flex items-center gap-3 px-4 py-2 rounded-xl glass border-white/10 pointer-events-auto shadow-2xl">
            <div className="relative">
              <Zap size={16} className="text-orange-500 drop-shadow-[0_0_8px_rgba(249,115,22,0.6)] animate-pulse" />
            </div>
            <div className="flex flex-col">
                <span className="text-[8px] uppercase tracking-[0.2em] font-black text-white/60">OPENMESH ENGINE</span>
                <span className="text-[10px] font-mono font-bold text-white">OSM Active</span>
            </div>
         </div>

         {!isConnected && (
           <div className="flex items-center gap-2 px-4 py-2 rounded-xl glass border-white/10 pointer-events-auto shadow-2xl">
              <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-[8px] font-black uppercase tracking-[0.2em] text-white hidden sm:inline">DISCONNECTED</span>
           </div>
         )}
      </motion.div>

      {/* Main Controls HUD — responsive bottom bar */}
      <div className="absolute bottom-0 md:bottom-6 left-0 right-0 z-10 px-3 sm:px-6 pb-2 sm:pb-0">
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, type: "spring" }}
          className="flex flex-col gap-2 sm:gap-4"
        >
          {/* Stats row — hidden on xs, shown on sm+ */}
          <Card className="hidden sm:flex flex-row items-center justify-between gap-2 border-white/10 bg-black/80 p-4 sm:p-6 backdrop-blur-3xl text-white shadow-[0_30px_70px_rgba(0,0,0,0.7)] rounded-2xl sm:rounded-[2.5rem] relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
            
            <HUDStat label="Distance" value={distanceKm.toFixed(2)} unit="km" />
            <HUDDivider />
            <HUDStat label="Steps" value={steps} />
            
            <div className="flex items-center gap-4 px-4">
              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <Button 
                    size="icon" 
                    variant="ghost" 
                    className="h-14 w-14 rounded-full glass border-white/5 hover:bg-white/10 text-white/60 hover:text-primary hidden sm:flex"
                    onClick={handleRecenter}
                >
                    <Navigation2 className="h-6 w-6" />
                </Button>
              </motion.div>

              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button 
                    size="lg"
                    className={isTracking 
                        ? "h-16 bg-red-500 hover:bg-red-600 px-12 rounded-full font-black text-lg shadow-[0_0_30px_rgba(239,68,68,0.3)] transition-all italic tracking-tighter" 
                        : "h-16 bg-primary hover:bg-blue-600 px-12 rounded-full font-black text-lg shadow-[0_0_30px_rgba(66,133,244,0.3)] transition-all italic tracking-tighter"}
                    onClick={() => {
                        if (isTracking) {
                            const earnedPoints = Math.round(totalDistance * (activityMode === 'walking' ? 0.075 : 0.05));
                            const sessionData = {
                                metrics: {
                                    distance: parseFloat(distanceKm.toFixed(3)),
                                    steps: steps,
                                    points: earnedPoints,
                                    time: formatTime(elapsedTime),
                                },
                                path: points.map(p => ({ lat: p.latitude, lng: p.longitude, t: p.timestamp })),
                                date: new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }),
                                mode: activityMode === 'walking' ? 'WALK' : 'CYCLE'
                            };

                            setLastSession({
                                id: Date.now().toString(),
                                ...sessionData.metrics,
                                date: sessionData.date,
                                mode: sessionData.mode
                            });
                            setShowSummary(true);

                            // MISSION SYNC PROTOCOL
                            const syncMission = async () => {
                                try {
                                    const res = await fetch("/api/missions", {
                                        method: "POST",
                                        headers: { "Content-Type": "application/json" },
                                        body: JSON.stringify(sessionData)
                                    });
                                    if (res.ok) {
                                        toast({ title: "MISSION SYNC SUCCESS", description: "Telemetry secured in global mesh." });
                                    } else {
                                        // Local node persistence fallback
                                        const history = JSON.parse(localStorage.getItem('fittrack_history') || '[]');
                                        localStorage.setItem('fittrack_history', JSON.stringify([{ id: Date.now().toString(), ...sessionData.metrics, date: sessionData.date }, ...history]));
                                        toast({ title: "LOCAL SYNC ACTIVE", description: "Node data secured locally." });
                                    }
                                } catch (e) {
                                    const history = JSON.parse(localStorage.getItem('fittrack_history') || '[]');
                                    localStorage.setItem('fittrack_history', JSON.stringify([{ id: Date.now().toString(), ...sessionData.metrics, date: sessionData.date }, ...history]));
                                }
                            };
                            syncMission();

                            setIsTracking(false);
                            setActivityMode(null);
                        } else {
                            setShowModeSelector(true);
                        }
                    }}
                >
                    {isTracking ? <Square className="mr-3 h-4 w-4 fill-white text-white" /> : <Play className="mr-3 h-5 w-5 fill-current" />}
                    {isTracking ? "End Mission" : "INITIALIZE"}
                </Button>
              </motion.div>
            </div>

            <HUDDivider />
            <HUDStat label="Time" value={formatTime(elapsedTime)} />
            <HUDDivider hideMobile />
            <HUDStat label="Points" value={`+${Math.round(totalDistance * (activityMode === 'walking' ? 0.075 : 0.05))}`} color="text-primary" />
          </Card>

          {/* Mobile action row — always visible, compact */}
          <div className="sm:hidden flex items-center gap-3 px-2 pb-1">
            <div className="flex-1 flex items-center justify-around bg-black/80 backdrop-blur-xl rounded-2xl border border-white/10 px-3 py-2">
              <span className="text-[8px] font-black uppercase text-white/40">DIST</span>
              <span className="text-sm font-black text-white">{distanceKm.toFixed(2)}<span className="text-[8px] text-white/40 ml-0.5">km</span></span>
              <span className="text-white/10">|</span>
              <span className="text-[8px] font-black uppercase text-white/40">STEPS</span>
              <span className="text-sm font-black text-white">{steps}</span>
              <span className="text-white/10">|</span>
              <span className="text-[8px] font-black uppercase text-white/40">TIME</span>
              <span className="text-sm font-black text-white">{formatTime(elapsedTime)}</span>
            </div>

            <motion.div whileTap={{ scale: 0.9 }}>
              <Button
                className={isTracking
                  ? "h-12 w-12 rounded-2xl bg-red-500 hover:bg-red-600 shadow-[0_0_20px_rgba(239,68,68,0.4)] p-0"
                  : "h-12 w-12 rounded-2xl bg-primary hover:bg-blue-600 shadow-[0_0_20px_rgba(66,133,244,0.4)] p-0"}
                onClick={() => {
                  if (isTracking) {
                    const earnedPoints = Math.round(totalDistance * (activityMode === 'walking' ? 0.075 : 0.05));
                    const sessionData = {
                      metrics: { distance: parseFloat(distanceKm.toFixed(3)), steps, points: earnedPoints, time: formatTime(elapsedTime) },
                      path: points.map(p => ({ lat: p.latitude, lng: p.longitude, t: p.timestamp })),
                      date: new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }),
                      mode: activityMode === 'walking' ? 'WALK' : 'CYCLE'
                    };
                    setLastSession({ id: Date.now().toString(), ...sessionData.metrics, date: sessionData.date, mode: sessionData.mode });
                    setShowSummary(true);
                    fetch("/api/missions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(sessionData) });
                    setIsTracking(false); setActivityMode(null);
                  } else { setShowModeSelector(true); }
                }}
              >
                {isTracking ? <Square className="h-5 w-5 fill-white text-white" /> : <Play className="h-5 w-5 fill-current" />}
              </Button>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {error && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute top-28 left-1/2 -translate-x-1/2 z-20"
        >
          <Card className="border-red-500/50 bg-red-500/10 p-4 backdrop-blur-md text-red-500 font-mono text-[10px] uppercase tracking-widest shadow-[0_0_20px_rgba(239,68,68,0.2)]">
             <div className="flex items-center gap-2">
              <ShieldAlert size={14} />
              <span>TERMINAL ERROR: GPS TELEMETRY LOST - {error}</span>
             </div>
          </Card>
        </motion.div>
      )}

      {/* Side Action Bar */}
      <motion.div 
        initial={{ x: 100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="absolute top-1/2 right-8 -translate-y-1/2 z-10 flex flex-col gap-6"
      >
         <div className="p-3 rounded-[2.5rem] bg-black/80 backdrop-blur-2xl border border-white/10 flex flex-col gap-4 shadow-[0_15px_40px_rgba(0,0,0,0.4)]">
            <SideButton icon={Users} label="SQUAD" />
            <SideButton icon={Zap} label="POWER" />
            <SideButton icon={ShieldAlert} label="CLAIM" />
         </div>
      </motion.div>

      {showModeSelector && (
        <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-xl">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, rotateX: 20 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0 }}
            className="w-full max-w-md p-8 glass rounded-[3rem] border-white/10 relative"
          >
            <Button 
              variant="ghost" 
              size="icon" 
              className="absolute top-6 right-6 rounded-full hover:bg-white/10"
              onClick={() => setShowModeSelector(false)}
            >
              <X size={20} />
            </Button>

            <h2 className="text-3xl font-black text-center mb-2 italic tracking-tighter">SELECT PROTOCOL</h2>
            <p className="text-center text-white/40 text-[10px] uppercase tracking-[0.3em] mb-10">Configure tactical telemetry</p>

            <div className="grid grid-cols-2 gap-6">
              <ModeCard 
                icon={Footprints} 
                label="WALKING" 
                multiplier="1.5x XP"
                onClick={() => {
                  setActivityMode('walking');
                  setTrackerMode('walking');
                  setIsTracking(true);
                  setShowModeSelector(false);
                  toast({ title: "TRACKING INITIALIZED", description: "Walking protocol active." });
                }}
              />
              <ModeCard 
                icon={Bike} 
                label="CYCLING" 
                multiplier="1x XP"
                onClick={() => {
                  setActivityMode('cycling');
                  setTrackerMode('cycling');
                  setIsTracking(true);
                  setShowModeSelector(false);
                  toast({ title: "TRACKING INITIALIZED", description: "Cycling protocol active." });
                }}
              />
            </div>
          </motion.div>
        </div>
      )}

      {showSummary && lastSession && (
        <SessionSummary 
            {...lastSession}
            onClose={() => setShowSummary(false)}
        />
      )}

      <style jsx global>{`
        .leaflet-container {
            background: #fdfdfd !important;
            filter: contrast(1.05) brightness(1.02);
        }
        .leaflet-tile {
            /* Clean OSM look */
            filter: saturate(0.9);
        }
      `}</style>
    </div>
  );
}

function HUDStat({ label, value, unit, color = "text-white" }: { label: string, value: string | number, unit?: string, color?: string }) {
  return (
    <div className="flex flex-col items-center flex-1 px-1">
      <span className="text-[8px] text-white/40 uppercase font-black tracking-[0.4em] mb-1 drop-shadow-sm">{label}</span>
      <div className="flex items-baseline gap-0.5">
        <span className={`text-2xl font-black font-mono tracking-tighter ${color} italic drop-shadow-md`}>{value}</span>
        {unit && <span className="text-[10px] font-bold text-white/30 lowercase drop-shadow-sm">{unit}</span>}
      </div>
    </div>
  );
}

function HUDDivider({ hideMobile }: { hideMobile?: boolean }) {
  return <div className={`h-10 w-[1px] bg-white/5 mx-2 ${hideMobile ? 'hidden lg:block' : ''}`} />;
}

function SideButton({ icon: Icon, label }: { icon: any, label: string }) {
  return (
    <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="relative group">
      <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl hover:bg-primary/20 text-white/40 hover:text-primary transition-all">
          <Icon className="h-5 w-5" />
      </Button>
      <div className="absolute right-full mr-4 top-1/2 -translate-y-1/2 px-3 py-1 bg-black text-primary border border-primary/20 rounded-md text-[10px] font-black tracking-[0.2em] opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity">
        {label}
      </div>
    </motion.div>
  );
}

function ModeCard({ icon: Icon, label, multiplier, onClick }: { icon: any, label: string, multiplier: string, onClick: () => void }) {
  return (
    <motion.div 
      whileHover={{ scale: 1.05, y: -5 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="flex flex-col items-center gap-4 p-8 rounded-[2rem] border border-white/5 bg-white/[0.03] hover:bg-primary/10 hover:border-primary/20 transition-all cursor-pointer group"
    >
      <div className="p-4 rounded-2xl bg-white/5 group-hover:bg-primary/20 transition-colors">
        <Icon size={32} className="group-hover:text-primary transition-colors" />
      </div>
      <div className="text-center">
        <span className="block font-black tracking-tighter text-lg italic">{label}</span>
        <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest">{multiplier}</span>
      </div>
    </motion.div>
  );
}
