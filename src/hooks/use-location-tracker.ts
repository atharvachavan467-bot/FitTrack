"use client";

import { useState, useEffect, useCallback, useRef } from 'react';

export interface LocationPoint {
  latitude: number;
  longitude: number;
  timestamp: number;
  accuracy?: number;
}

export function useLocationTracker(isActive: boolean) {
  const [points, setPoints] = useState<LocationPoint[]>([]);
  const [currentLocation, setCurrentLocation] = useState<LocationPoint | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0); // in seconds
  const [steps, setSteps] = useState(0);
  const watchIdRef = useRef<number | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Helper to calculate total distance
  const calculateDistance = (pts: LocationPoint[]) => {
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
        const R = 6371e3; // metres
        const φ1 = pts[i-1].latitude * Math.PI/180;
        const φ2 = pts[i].latitude * Math.PI/180;
        const Δφ = (pts[i].latitude-pts[i-1].latitude) * Math.PI/180;
        const Δλ = (pts[i].longitude-pts[i-1].longitude) * Math.PI/180;

        const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
                Math.cos(φ1) * Math.cos(φ2) *
                Math.sin(Δλ/2) * Math.sin(Δλ/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        total += R * c;
    }
    return total;
  };

  const startTracking = useCallback(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported");
      return;
    }

    // Start Timer
    timerRef.current = setInterval(() => {
        setElapsedTime(prev => prev + 1);
    }, 1000);

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const newPoint: LocationPoint = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          timestamp: position.timestamp,
          accuracy: position.coords.accuracy,
        };

        setCurrentLocation(newPoint);
        setPoints((prev) => {
            const next = [...prev, newPoint];
            // Estimate steps: distance / 0.76 (avg stride length in meters)
            const dist = calculateDistance(next);
            setSteps(Math.floor(dist / 0.76));
            return next;
        });
        setError(null);
      },
      (err) => {
        // Only set error if it's persistent or not a temporary timeout
        if (err.code !== err.TIMEOUT) {
            setError(err.message);
        } else {
            console.warn("GPS Timeout - still retrying...");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000, // Increased to 15s to avoid expired errors on slow fixes
        maximumAge: 5000, // Allow 5s old data
      }
    );
  }, []);

  const stopTracking = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    // Get initial position once immediately
    navigator.geolocation.getCurrentPosition(
        (pos) => {
            const initial = {
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude,
                timestamp: pos.timestamp,
                accuracy: pos.coords.accuracy,
            };
            setCurrentLocation(initial);
        },
        null,
        { enableHighAccuracy: true, timeout: 20000 }
    );
  }, []);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported");
      return;
    }

    // Always watch location for the pointer
    const id = navigator.geolocation.watchPosition(
      (position) => {
        const newPoint: LocationPoint = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          timestamp: position.timestamp,
          accuracy: position.coords.accuracy,
        };

        setCurrentLocation(newPoint);
        setError(null);

        // Record for activity only if active
        if (isActive) {
            setPoints((prev) => {
                const next = [...prev, newPoint];
                const dist = calculateDistance(next);
                setSteps(Math.floor(dist / 0.76));
                return next;
            });
        }
      },
      (err) => {
        if (err.code !== err.TIMEOUT) {
            setError(err.message);
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 5000,
      }
    );

    return () => navigator.geolocation.clearWatch(id);
  }, [isActive]);

  // Activity Timer
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive) {
        setPoints([]);
        setElapsedTime(0);
        setSteps(0);
        interval = setInterval(() => {
            setElapsedTime(prev => prev + 1);
        }, 1000);
    }
    return () => {
        if (interval) clearInterval(interval);
    };
  }, [isActive]);

  return { points, currentLocation, error, elapsedTime, steps };
}
