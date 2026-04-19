"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

export type TacticalTheme = "blue" | "pink" | "purple" | "green";

const THEME_COLORS: Record<TacticalTheme, { primary: string; secondary: string; hex: string; hex2: string }> = {
  blue:   { primary: "66,133,244",  secondary: "26,86,219",   hex: "#4285F4", hex2: "#1a56db" },
  pink:   { primary: "236,72,153",  secondary: "147,51,234",  hex: "#ec4899", hex2: "#9333ea" },
  purple: { primary: "139,92,246",  secondary: "66,133,244",  hex: "#8b5cf6", hex2: "#4285F4" },
  green:  { primary: "16,185,129",  secondary: "66,133,244",  hex: "#10b981", hex2: "#4285F4" },
};

// ─── Canvas-based animated 3D mesh ─────────────────────────────────────────
function TacticalCanvas({ theme }: { theme: TacticalTheme }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const colors = THEME_COLORS[theme];
  const animRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // ── Ring objects ─────────────────────────────────────────────────────────
    interface Ring {
      x: number; y: number; rx: number; ry: number;
      angle: number; speed: number; tilt: number; tiltSpeed: number;
      size: number; alpha: number; color: string; strokeW: number;
    }

    const rings: Ring[] = Array.from({ length: 12 }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      rx: 40 + Math.random() * 160,
      ry: 40 + Math.random() * 160,
      angle: Math.random() * Math.PI * 2,
      speed: (0.3 + Math.random() * 0.5) * (Math.random() > 0.5 ? 1 : -1),
      tilt: Math.random() * Math.PI,
      tiltSpeed: (0.1 + Math.random() * 0.3) * (Math.random() > 0.5 ? 1 : -1),
      size: 60 + Math.random() * 200,
      alpha: 0.25 + Math.random() * 0.4,
      color: i % 3 === 0 ? colors.secondary : colors.primary,
      strokeW: 1 + Math.random() * 1.5,
    }));

    // ── 3D box wireframes ────────────────────────────────────────────────────
    interface Box {
      cx: number; cy: number; cz: number;
      size: number;
      rx: number; ry: number; rz: number;
      spdX: number; spdY: number; spdZ: number;
      alpha: number; color: string;
    }

    const project = (
      x: number, y: number, z: number,
      focalLen: number, ox: number, oy: number
    ) => {
      const scale = focalLen / (focalLen + z);
      return { x: ox + x * scale, y: oy + y * scale, scale };
    };

    const boxes: Box[] = Array.from({ length: 8 }, (_, i) => ({
      cx: (Math.random() - 0.5) * canvas.width,
      cy: (Math.random() - 0.5) * canvas.height,
      cz: Math.random() * 400,
      size: 30 + Math.random() * 80,
      rx: Math.random() * Math.PI * 2,
      ry: Math.random() * Math.PI * 2,
      rz: Math.random() * Math.PI * 2,
      spdX: (0.2 + Math.random() * 0.5) * (Math.random() > 0.5 ? 1 : -1),
      spdY: (0.2 + Math.random() * 0.5) * (Math.random() > 0.5 ? 1 : -1),
      spdZ: (0.1 + Math.random() * 0.3) * (Math.random() > 0.5 ? 1 : -1),
      alpha: 0.3 + Math.random() * 0.4,
      color: i % 2 === 0 ? colors.hex : colors.hex2,
    }));

    // ── Particle streaks ─────────────────────────────────────────────────────
    interface Streak { x: number; y: number; vx: number; len: number; alpha: number; color: string; }
    const streaks: Streak[] = Array.from({ length: 15 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: 1.5 + Math.random() * 3,
      len: 40 + Math.random() * 120,
      alpha: 0.3 + Math.random() * 0.5,
      color: Math.random() > 0.5 ? colors.hex : colors.hex2,
    }));

    // ── Grid dots ────────────────────────────────────────────────────────────
    const gridSpacing = 60;
    const dots: { x: number; y: number; a: number; phase: number }[] = [];
    for (let gx = 0; gx < canvas.width + gridSpacing; gx += gridSpacing) {
      for (let gy = 0; gy < canvas.height + gridSpacing; gy += gridSpacing) {
        dots.push({ x: gx, y: gy, a: 0.05 + Math.random() * 0.1, phase: Math.random() * Math.PI * 2 });
      }
    }

    let t = 0;

    const drawBox = (box: Box, ox: number, oy: number) => {
      const { cx, cy, cz, size: s, rx, ry, rz, alpha, color } = box;
      const h = s / 2;

      // 8 corners of a cube
      const corners: [number, number, number][] = [
        [-h,-h,-h], [h,-h,-h], [h,h,-h], [-h,h,-h],
        [-h,-h,h],  [h,-h,h],  [h,h,h],  [-h,h,h],
      ];

      // Rotate around all three axes
      const rotated = corners.map(([x, y, z]) => {
        // Rotate X
        let y1 = y * Math.cos(rx) - z * Math.sin(rx);
        let z1 = y * Math.sin(rx) + z * Math.cos(rx);
        // Rotate Y
        let x2 = x * Math.cos(ry) + z1 * Math.sin(ry);
        let z2 = -x * Math.sin(ry) + z1 * Math.cos(ry);
        // Rotate Z
        let x3 = x2 * Math.cos(rz) - y1 * Math.sin(rz);
        let y3 = x2 * Math.sin(rz) + y1 * Math.cos(rz);
        return [x3 + cx, y3 + cy, z2 + cz] as [number, number, number];
      });

      const projected = rotated.map(([x, y, z]) => project(x, y, z, 600, ox, oy));

      // 12 edges of a cube: [from, to] index pairs
      const edges: [number, number][] = [
        [0,1],[1,2],[2,3],[3,0], // back face
        [4,5],[5,6],[6,7],[7,4], // front face
        [0,4],[1,5],[2,6],[3,7], // connecting edges
      ];

      ctx.strokeStyle = color;
      ctx.lineWidth = 1.2;
      edges.forEach(([a, b]) => {
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.moveTo(projected[a].x, projected[a].y);
        ctx.lineTo(projected[b].x, projected[b].y);
        ctx.stroke();
      });
    };

    const drawRing = (ring: Ring, t: number) => {
      const { x, y, alpha, color, strokeW } = ring;
      // Ellipse simulates a 3D ring tilted in space
      const rx = ring.size;
      const ry = ring.size * Math.abs(Math.sin(ring.tilt + t * ring.tiltSpeed * 0.01));
      const clampedRy = Math.max(4, ry);

      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = strokeW;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, clampedRy, ring.angle + t * ring.speed * 0.01, 0, Math.PI * 2);
      ctx.stroke();

      // Inner ring
      ctx.globalAlpha = alpha * 0.4;
      ctx.lineWidth = strokeW * 0.5;
      ctx.beginPath();
      ctx.ellipse(x, y, rx * 0.5, clampedRy * 0.5, ring.angle + t * ring.speed * 0.01, 0, Math.PI * 2);
      ctx.stroke();
    };

    const draw = () => {
      t++;
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // ── Nebula glows ──────────────────────────────────────────────────────
      const addNebula = (px: number, py: number, radius: number, col: string, a: number) => {
        const grad = ctx.createRadialGradient(px, py, 0, px, py, radius);
        const pulse = 0.7 + 0.3 * Math.sin(t * 0.008);
        grad.addColorStop(0, `rgba(${col},${(a * pulse).toFixed(2)})`);
        grad.addColorStop(0.4, `rgba(${col},${(a * 0.4 * pulse).toFixed(2)})`);
        grad.addColorStop(1, `rgba(${col},0)`);
        ctx.globalAlpha = 1;
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
      };

      addNebula(W * 0.15, H * 0.25, W * 0.45, colors.primary, 0.18);
      addNebula(W * 0.80, H * 0.65, W * 0.40, colors.secondary, 0.14);
      addNebula(W * 0.50, H * 0.85, W * 0.35, colors.primary, 0.10);

      // ── Animated grid dots ────────────────────────────────────────────────
      dots.forEach(d => {
        const a = d.a * (0.5 + 0.5 * Math.sin(t * 0.02 + d.phase));
        ctx.globalAlpha = a;
        ctx.fillStyle = colors.hex;
        ctx.beginPath();
        ctx.arc(d.x, d.y, 1, 0, Math.PI * 2);
        ctx.fill();
      });

      // ── Wireframe Rings ───────────────────────────────────────────────────
      rings.forEach(ring => drawRing(ring, t));

      // ── Wireframe Boxes ───────────────────────────────────────────────────
      const ox = W / 2;
      const oy = H / 2;
      boxes.forEach(box => {
        box.rx += box.spdX * 0.012;
        box.ry += box.spdY * 0.012;
        box.rz += box.spdZ * 0.008;
        drawBox(box, ox, oy);
      });

      // ── Particle streaks ──────────────────────────────────────────────────
      streaks.forEach(s => {
        s.x += s.vx;
        if (s.x > W + s.len) s.x = -s.len;
        const grad = ctx.createLinearGradient(s.x - s.len, s.y, s.x, s.y);
        grad.addColorStop(0, `${s.color}00`);
        grad.addColorStop(0.5, `${s.color}cc`);
        grad.addColorStop(1, `${s.color}00`);
        ctx.globalAlpha = s.alpha;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(s.x - s.len, s.y);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
      });

      // ── Scan line ─────────────────────────────────────────────────────────
      const scanY = (t * 1.5) % (H + 20) - 10;
      const scanGrad = ctx.createLinearGradient(0, scanY - 2, 0, scanY + 2);
      scanGrad.addColorStop(0, `rgba(${colors.primary},0)`);
      scanGrad.addColorStop(0.5, `rgba(${colors.primary},0.4)`);
      scanGrad.addColorStop(1, `rgba(${colors.primary},0)`);
      ctx.globalAlpha = 1;
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, scanY - 2, W, 4);

      ctx.globalAlpha = 1;
      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ opacity: 1 }}
    />
  );
}

// ─── Corner HUD brackets ──────────────────────────────────────────────────────
function CornerBrackets({ color }: { color: string }) {
  return (
    <>
      {[
        "top-4 left-4 border-t-2 border-l-2",
        "top-4 right-4 border-t-2 border-r-2",
        "bottom-4 left-4 border-b-2 border-l-2",
        "bottom-4 right-4 border-b-2 border-r-2",
      ].map((cls, i) => (
        <motion.div
          key={i}
          className={`absolute w-8 h-8 pointer-events-none ${cls}`}
          style={{ borderColor: `${color}60` }}
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 3, delay: i * 0.5, repeat: Infinity }}
        />
      ))}
    </>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────
interface TacticalBackground3DProps {
  theme?: TacticalTheme;
  intensity?: "low" | "medium" | "high";
}

export function TacticalBackground3D({
  theme = "blue",
  intensity = "medium",
}: TacticalBackground3DProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const colors = THEME_COLORS[theme];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
      {/* Solid dark base */}
      <div className="absolute inset-0 bg-[#020202]" />

      {/* Canvas: renders everything — rings, boxes, nebulae, streaks, scan line */}
      <AnimatePresence>
        {mounted && (
          <motion.div
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
          >
            <TacticalCanvas theme={theme} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edge glow lines */}
      <div
        className="absolute top-0 left-0 right-0 h-[2px]"
        style={{
          background: `linear-gradient(to right, transparent, ${colors.hex}80, transparent)`,
          boxShadow: `0 0 20px ${colors.hex}40`,
        }}
      />
      <div
        className="absolute bottom-0 left-0 right-0 h-[2px]"
        style={{
          background: `linear-gradient(to right, transparent, ${colors.hex}40, transparent)`,
        }}
      />

      {/* Corner HUD brackets */}
      {mounted && <CornerBrackets color={colors.hex} />}

      {/* Subtle dark vignette to keep text readable */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 50%, rgba(2,2,2,0.7) 100%)",
        }}
      />
    </div>
  );
}
