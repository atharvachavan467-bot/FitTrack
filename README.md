# FitTrack - Territory Fitness Tracker

A gamified health platform where real-world movement translates into digital territory ownership.

## Features

- **Cyber-Glass UI**: Modern dark mode with glowing accents and glassmorphism.
- **Zero Gravity Hero**: Interactive particle simulation on the landing page.
- **Live Tracking**: Real-time GPS tracking with trail rendering using Mapbox.
- **Social Sync**: Watch other players move on the map in real-time.
- **Micro-interactions**: Smooth transitions and pulsing HUD elements.

## Tech Stack

- **Frontend**: Next.js 14, Tailwind CSS, Framer Motion, Shadcn UI.
- **Mapping**: Mapbox GL JS, @turf/turf.
- **Real-time**: Socket.io.
- **Icons**: Lucide React.

## Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Environment Variables**:
   Create a `.env.local` file in the root and add:
   ```env
   NEXT_PUBLIC_MAPBOX_TOKEN=your_mapbox_token_here
   NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
   ```

3. **Run Dev Server**:
   ```bash
   npm run dev
   ```

## Key Components

- `src/components/ui/particle-effect-for-hero.tsx`: The anti-gravity particle engine.
- `src/components/map/live-map.tsx`: Core mapping loop and tracking logic.
- `src/hooks/use-location-tracker.ts`: High-accuracy geolocation hook.
- `src/components/auth/login-form.tsx`: Cyber-glass themed login interface.

## Implementation Details

### Territory Logic
Paths are rendered as GeoJSON polylines. When a session is stopped, the path is intended to be sent to a MongoDB backend (using 2dsphere indexes) to calculate territory polygons.

### Real-Time Sync
The app uses Socket.io to broadcast `location-update` events. Other clients listen for `rival-location` to render markers for active players.
