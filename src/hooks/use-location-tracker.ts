"use client";

import { useState, useEffect, useRef } from 'react';

export interface LocationPoint {
  latitude: number;
  longitude: number;
  timestamp: number;
  accuracy?: number;
  speed?: number;    // m/s (native from GPS)
  heading?: number;  // degrees 0-359 (native from GPS)
}

// ─────────────────────────────────────────────────────────
//  HAVERSINE — precise distance between two coords (metres)
// ─────────────────────────────────────────────────────────
export function haversineDistance(a: LocationPoint, b: LocationPoint): number {
  const R = 6371000;
  const dLat = (b.latitude - a.latitude) * Math.PI / 180;
  const dLon = (b.longitude - a.longitude) * Math.PI / 180;
  const lat1 = a.latitude * Math.PI / 180;
  const lat2 = b.latitude * Math.PI / 180;
  const x = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

// ─────────────────────────────────────────────────────────
//  2-D CONSTANT-VELOCITY KALMAN FILTER
//  State vector: [lat, lng, vLat, vLng]
//  This is what Google Maps uses internally for the blue dot.
//  - Predicts the next position using current velocity estimate
//  - Updates the estimate when a new GPS measurement arrives
//  - Weights the GPS reading by its reported accuracy
// ─────────────────────────────────────────────────────────
class KalmanGPS {
  // State: [lat, lng, vLat, vLng]
  private x: number[];
  // Covariance matrix (4×4 stored as flat array, row-major)
  private P: number[];
  private initialized = false;

  // Tuning constants (degrees)
  // Process noise — how much we trust the constant-velocity model
  private readonly Q_POS = 1e-10;   // positional drift per second²
  private readonly Q_VEL = 1e-8;    // velocity drift per second²
  // Base measurement noise (degrees²); overridden per fix by GPS accuracy
  private readonly R_BASE = 1e-8;

  constructor() {
    this.x = [0, 0, 0, 0];
    // Initial large uncertainty — will shrink quickly after first fixes
    this.P = [
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1,
    ];
  }

  reset() {
    this.initialized = false;
    this.x = [0, 0, 0, 0];
    this.P = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  }

  /** Feed a new GPS reading. Returns the smoothed [lat, lng]. */
  update(lat: number, lng: number, accuracyMeters: number, dtSeconds: number): [number, number] {
    // Bootstrap on first measurement
    if (!this.initialized) {
      this.x = [lat, lng, 0, 0];
      const initUnc = (accuracyMeters / 111320) ** 2;
      this.P = [initUnc, 0, 0, 0, 0, initUnc, 0, 0, 0, 0, 1e-6, 0, 0, 0, 0, 1e-6];
      this.initialized = true;
      return [lat, lng];
    }

    const dt = Math.min(dtSeconds, 10); // cap at 10s to avoid wild extrapolation

    // ── PREDICT ──────────────────────────────────────────
    // F = [1,0,dt,0 | 0,1,0,dt | 0,0,1,0 | 0,0,0,1]
    // x_pred = F * x
    const [pLat, pLng, pVLat, pVLng] = this.x;
    const xp = [
      pLat + pVLat * dt,
      pLng + pVLng * dt,
      pVLat,
      pVLng,
    ];

    // P_pred = F * P * F^T + Q
    // For the constant-velocity model with our specific F:
    const P = this.P;
    const qp = this.Q_POS * dt * dt;
    const qv = this.Q_VEL * dt;

    // Propagate covariance using F analytically (avoids generic matrix multiply)
    const Pp: number[] = [
      P[0] + dt * (P[2] + P[8]) + dt * dt * P[10] + qp,  // (0,0)
      P[1] + dt * (P[3] + P[9]) + dt * dt * P[11],          // (0,1)
      P[2] + dt * P[10],                                     // (0,2)
      P[3] + dt * P[11],                                     // (0,3)
      P[4] + dt * (P[6] + P[12]) + dt * dt * P[14],         // (1,0)
      P[5] + dt * (P[7] + P[13]) + dt * dt * P[15] + qp,  // (1,1)
      P[6] + dt * P[14],                                     // (1,2)
      P[7] + dt * P[15],                                     // (1,3)
      P[8] + dt * P[10],                                     // (2,0)
      P[9] + dt * P[11],                                     // (2,1)
      P[10] + qv,                                            // (2,2)
      P[11],                                                  // (2,3)
      P[12] + dt * P[14],                                    // (3,0)
      P[13] + dt * P[15],                                    // (3,1)
      P[14],                                                  // (3,2)
      P[15] + qv,                                            // (3,3)
    ];

    // ── UPDATE ───────────────────────────────────────────
    // Convert GPS accuracy (metres) → degrees² for lat/lng
    // 1° lat ≈ 111320 m;  1° lng ≈ 111320 × cos(lat) m
    const metersPerDegLat = 111320;
    const metersPerDegLng = 111320 * Math.cos(lat * Math.PI / 180);
    const rLat = Math.max(this.R_BASE, (accuracyMeters / metersPerDegLat) ** 2);
    const rLng = Math.max(this.R_BASE, (accuracyMeters / metersPerDegLng) ** 2);

    // H = [[1,0,0,0],[0,1,0,0]]
    // S = H*Pp*H^T + R  →  2×2 diagonal
    const S00 = Pp[0] + rLat;
    const S11 = Pp[5] + rLng;

    // K = Pp * H^T * S^-1
    // Since S is diagonal: K[:,0] = Pp[:,0]/S00, K[:,1] = Pp[:,1]/S11
    const K = [
      Pp[0] / S00, Pp[1] / S11,
      Pp[4] / S00, Pp[5] / S11,
      Pp[8] / S00, Pp[9] / S11,
      Pp[12] / S00, Pp[13] / S11,
    ];

    // Innovation
    const yLat = lat - xp[0];
    const yLng = lng - xp[1];

    // x_est = x_pred + K * y
    const xNew = [
      xp[0] + K[0] * yLat + K[1] * yLng,
      xp[1] + K[2] * yLat + K[3] * yLng,
      xp[2] + K[4] * yLat + K[5] * yLng,
      xp[3] + K[6] * yLat + K[7] * yLng,
    ];

    // P_est = (I - K*H) * Pp  (Joseph form for stability)
    // Since H only picks first two rows, this simplifies nicely
    const I_KH = [
      1 - K[0], -K[1], 0, 0,
      -K[2], 1 - K[3], 0, 0,
      -K[4], -K[5], 1, 0,
      -K[6], -K[7], 0, 1,
    ];
    // Multiply I_KH (4×4) × Pp (4×4)
    const pNew: number[] = new Array(16).fill(0);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        for (let k = 0; k < 4; k++) {
          pNew[r * 4 + c] += I_KH[r * 4 + k] * Pp[k * 4 + c];
        }
      }
    }

    this.x = xNew;
    this.P = pNew;

    return [xNew[0], xNew[1]];
  }

  /** Estimated current velocity magnitude (m/s) */
  get speedMs(): number {
    const vLatMs = this.x[2] * 111320;
    const vLngMs = this.x[3] * 111320;
    return Math.sqrt(vLatMs ** 2 + vLngMs ** 2);
  }
}

// ─────────────────────────────────────────────────────────
//  CONSTANTS
// ─────────────────────────────────────────────────────────

// Reject any GPS reading worse than this (metres)
const MAX_ACCURACY = 25;

// Stationary detection: if GPS speed (or Kalman-estimated speed) < this, don't record
// Google Maps threshold is ~0.5 m/s.  We use 0.4 to be slightly more lenient.
const MIN_SPEED_MS = 0.4;

// Hard minimum displacement gate (metres between accepted points)
const MIN_DISPLACEMENT = 3;

// Max speed (m/s) — any segment faster than this is physically impossible
// 45 km/h for cycling, 25 km/h for walking (reject teleportation / cars)
const MAX_SPEED_WALKING_MS = 7;
const MAX_SPEED_CYCLING_MS = 15;

// Stride lengths (metres)
const STRIDE_WALK = 0.78;
const STRIDE_CYCLE = 2.8;

// ─────────────────────────────────────────────────────────
//  HOOK
// ─────────────────────────────────────────────────────────
export function useLocationTracker(isActive: boolean) {
  const [points, setPoints] = useState<LocationPoint[]>([]);
  const [currentLocation, setCurrentLocation] = useState<LocationPoint | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [steps, setSteps] = useState(0);
  const [totalDistance, setTotalDistance] = useState(0);
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);

  const kalman = useRef(new KalmanGPS());
  const lastAccepted = useRef<LocationPoint | null>(null);
  const lastTimestamp = useRef<number | null>(null);
  const accumulated = useRef(0);
  const activityModeRef = useRef<'walking' | 'cycling'>('walking');

  // ── Session timer & reset ────────────────────────────────
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (isActive) {
      setPoints([]);
      setElapsedTime(0);
      setSteps(0);
      setTotalDistance(0);
      accumulated.current = 0;
      lastAccepted.current = null;
      lastTimestamp.current = null;
      kalman.current.reset();

      interval = setInterval(() => setElapsedTime(p => p + 1), 1000);
    }
    return () => { if (interval) clearInterval(interval); };
  }, [isActive]);

  // ── GPS watch ────────────────────────────────────────────
  useEffect(() => {
    if (!navigator?.geolocation) {
      setError("Geolocation not supported.");
      return;
    }

    // Warm-up: fast, low-accuracy fix so the map shows immediately
    navigator.geolocation.getCurrentPosition(
      pos => setCurrentLocation({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        timestamp: pos.timestamp,
        accuracy: pos.coords.accuracy,
      }),
      null,
      { enableHighAccuracy: false, timeout: 4000, maximumAge: 15000 }
    );

    // High-accuracy continuous watch
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude, accuracy, speed, heading } = position.coords;
        const ts = position.timestamp;

        setGpsAccuracy(accuracy);

        // ─── Gate 1: Accuracy ───────────────────────────
        if (accuracy > MAX_ACCURACY) return;

        // ─── Kalman smooth ──────────────────────────────
        const dt = lastTimestamp.current ? (ts - lastTimestamp.current) / 1000 : 1;
        lastTimestamp.current = ts;
        const [sLat, sLng] = kalman.current.update(latitude, longitude, accuracy, dt);

        const smoothed: LocationPoint = {
          latitude: sLat,
          longitude: sLng,
          timestamp: ts,
          accuracy,
          speed: speed ?? kalman.current.speedMs,
          heading: heading ?? undefined,
        };

        // Always update the live blue dot with the smoothed position
        setCurrentLocation(smoothed);
        setError(null);

        if (!isActive) return;

        // ─── Gate 2: Speed ──────────────────────────────
        // Use native GPS speed when available (most accurate);
        // fall back to Kalman-estimated velocity.
        const currentSpeed = speed !== null && speed !== undefined && speed >= 0
          ? speed
          : kalman.current.speedMs;

        if (currentSpeed < MIN_SPEED_MS) {
          // User is stationary — don't accumulate distance
          return;
        }

        // ─── Gate 3: Displacement ───────────────────────
        const prev = lastAccepted.current;
        if (prev) {
          const d = haversineDistance(prev, smoothed);

          if (d < MIN_DISPLACEMENT) return;

          // ─── Gate 4: Plausibility (anti-teleport) ───
          const maxSpeed = activityModeRef.current === 'cycling'
            ? MAX_SPEED_CYCLING_MS
            : MAX_SPEED_WALKING_MS;

          const impliedSpeed = dt > 0 ? d / dt : 999;
          if (impliedSpeed > maxSpeed) {
            console.warn(`KVP: Teleport rejected — implied speed ${impliedSpeed.toFixed(1)} m/s`);
            return;
          }

          accumulated.current += d;
        }

        lastAccepted.current = smoothed;
        const distM = accumulated.current;
        const stride = activityModeRef.current === 'cycling' ? STRIDE_CYCLE : STRIDE_WALK;

        setPoints(prev => [...prev, smoothed]);
        setTotalDistance(distM);
        setSteps(Math.floor(distM / stride));
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED)
          setError("Location access denied. Enable GPS permissions.");
        else if (err.code !== err.TIMEOUT)
          setError(err.message);
      },
      {
        enableHighAccuracy: true,
        timeout: 30000,
        maximumAge: 0,         // Never serve cached GPS data
      }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [isActive]);

  const distanceKm = totalDistance / 1000;

  return {
    points,
    currentLocation,
    error,
    elapsedTime,
    steps,
    totalDistance,
    distanceKm,
    gpsAccuracy,
    setActivityMode: (m: 'walking' | 'cycling') => { activityModeRef.current = m; },
  };
}
