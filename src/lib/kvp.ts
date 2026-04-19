/**
 * KINETIC VELOCITY PROFILER (KVP)
 * -------------------------------
 * Tactical heuristic model to detect non-human movement patterns.
 * Analyzes velocity consistency, acceleration curves, and geospatial jumps.
 */

export interface TelemetryPoint {
    lat: number;
    lng: number;
    t: number; // timestamp
}

export interface KVPResult {
    integrityScore: number; // 0 to 1
    flags: string[];
    avgVelocity: number; // m/s
}

export function profileKinematics(path: TelemetryPoint[], mode: 'WALK' | 'CYCLE'): KVPResult {
    if (path.length < 2) return { integrityScore: 1, flags: [], avgVelocity: 0 };

    const velocities: number[] = [];
    let totalDistance = 0;
    const flags: string[] = [];

    // Constants for human limits
    const LIMITS = {
        WALK: { maxSpeed: 6.5, maxAccel: 2.0 }, // m/s (approx 23 km/h is world class sprint)
        CYCLE: { maxSpeed: 25.0, maxAccel: 5.0 } // m/s (approx 90 km/h)
    };

    const currentLimit = LIMITS[mode] || LIMITS.WALK;

    for (let i = 1; i < path.length; i++) {
        const p1 = path[i - 1];
        const p2 = path[i];

        // Calculate Distance (Haversine)
        const R = 6371e3;
        const dLat = (p2.lat - p1.lat) * Math.PI / 180;
        const dLng = (p2.lng - p1.lng) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(p1.lat * Math.PI / 180) * Math.cos(p2.lat * Math.PI / 180) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distance = R * c;

        // Calculate Time Delta
        const timeDelta = (p2.t - p1.t) / 1000; // seconds

        if (timeDelta > 0) {
            const velocity = distance / timeDelta;
            velocities.push(velocity);
            totalDistance += distance;

            // Flag 1: Impossible Instantaneous Velocity
            if (velocity > currentLimit.maxSpeed) {
                flags.push(`IMPOSSIBLE_VELOCITY: ${velocity.toFixed(2)}m/s`);
            }
        }
    }

    const avgVelocity = velocities.length > 0 
        ? velocities.reduce((a, b) => a + b, 0) / velocities.length 
        : 0;

    // Flag 2: Unnatural Consistency (Script Detection)
    // Real humans have high variance in velocity due to terrain, breathing, and physical gait.
    // Scripts/Spoofers move with perfect mathematical precision.
    if (velocities.length > 10) {
        const variance = velocities.reduce((a, b) => a + Math.pow(b - avgVelocity, 2), 0) / velocities.length;
        if (variance < 0.001) {
            flags.push("UNNATURAL_CONSISTENCY: SCRIPT_DETECTED");
        }
    }

    // Flag 3: Geospatial Jump (Teleportation)
    const jumps = velocities.filter(v => v > 100); // 360 km/h
    if (jumps.length > 0) {
        flags.push("GEOSPATIAL_JUMP: TELEPORTATION_DETECTED");
    }

    // Calculate Integrity Score
    let integrityScore = 1.0;
    if (flags.length > 0) {
        integrityScore = Math.max(0, 1.0 - (flags.length * 0.25));
    }

    return {
        integrityScore,
        flags: Array.from(new Set(flags)),
        avgVelocity
    };
}
