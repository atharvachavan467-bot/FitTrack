import fs from 'fs';
import path from 'path';

// --- HIGH-FIDELITY TACTICAL STORAGE MESH ---
// Singleton Pattern with Forced Disk Sync for Autonomous Mode.
// Optimized for Windows file-system interactions.

const DB_PATH = path.join(process.cwd(), 'fittrack-db.json');
console.log("STORAGE_MESH_ACTIVE_PATH:", DB_PATH);

interface LocalDB {
    users: any[];
    missions: any[];
}

// Memory cache to ensure process-level consistency
let internalDB: LocalDB | null = null;

function syncRead(): LocalDB {
    try {
        if (!fs.existsSync(DB_PATH)) {
            const initial = { users: [], missions: [] };
            fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2));
            return initial;
        }
        const data = fs.readFileSync(DB_PATH, 'utf-8');
        return JSON.parse(data);
    } catch (e) {
        console.error("STORAGE_MESH_READ_ERROR:", e);
        return { users: [], missions: [] };
    }
}

function syncWrite(data: LocalDB) {
    try {
        fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
    } catch (e) {
        console.error("STORAGE_MESH_WRITE_ERROR:", e);
    }
}

function getDB(): LocalDB {
    // We always read from disk in API routes to handle multi-instance Next.js behavior,
    // but we use a robust try-catch and immediate return.
    return syncRead();
}

export const storage = {
    users: {
        async findOne(query: any) {
            const db = getDB();
            const emailToMatch = query.email?.toLowerCase().trim();
            
            return db.users.find(u => {
                // If searching by email, use strictly calibrated lowercase matching
                if (query.email && u.email) {
                    if (u.email.toLowerCase().trim() === emailToMatch) {
                        return true;
                    }
                }
                // Fallback for other query parameters
                return Object.keys(query).every(k => {
                    if (k === 'email') return false; // Already handled
                    return u[k] === query[k];
                });
            });
        },
        async create(data: any) {
            const db = getDB();
            const email = data.email?.toLowerCase().trim();
            
            // Check for existence one last time to prevent duplicates in racing conditions
            if (db.users.some(u => u.email?.toLowerCase().trim() === email)) {
                throw new Error("User already exists in mesh storage.");
            }

            const newUser = { 
                _id: Date.now().toString(), 
                ...data, 
                email, // Store standardized email
                stats: { totalDistance: 0, totalPoints: 0, totalMissions: 0 }, 
                level: 1,
                bio: "Walking the edges of the digital world."
            };
            db.users.push(newUser);
            syncWrite(db);
            return newUser;
        },
        async findOneAndUpdate(query: any, update: any) {
            const db = getDB();
            const emailToMatch = query.email?.toLowerCase().trim();
            
            const index = db.users.findIndex(u => {
                if (query.email && u.email) {
                    return u.email.toLowerCase().trim() === emailToMatch;
                }
                return Object.keys(query).every(k => u[k] === query[k]);
            });

            if (index === -1) return null;
            db.users[index] = { ...db.users[index], ...update };
            syncWrite(db);
            return db.users[index];
        },
        async find(query: any = {}) {
            const db = getDB();
            return db.users.filter(u => Object.keys(query).every(k => u[k] === query[k]));
        }
    },
    missions: {
        async find(query: any) {
            const db = getDB();
            return db.missions
                .filter(m => Object.keys(query).every(k => m[k] === query[k]))
                .sort((a,b) => b.createdAt - a.createdAt);
        },
        async create(data: any) {
            const db = getDB();
            const newMission = { _id: Date.now().toString(), ...data, createdAt: new Date() };
            db.missions.push(newMission);
            
            // Sync user stats
            const user = db.users.find(u => u._id === data.userId);
            if (user) {
                user.stats.totalDistance += data.metrics.distance;
                user.stats.totalPoints += data.metrics.points;
                user.stats.totalMissions += 1;
            }

            syncWrite(db);
            return newMission;
        }
    }
};
