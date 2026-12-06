import React from 'react';
import { Route } from 'lucide-react';

interface CampusRouteMapProps {
  origin: string;
  destination: string;
  intermediateStoppages: string[];
}

interface NodeCoord {
  x: number;
  y: number;
  short: string;
}

const CHECKPOINT_COORDS: Record<string, NodeCoord> = {
  'Campus Gate 1': { x: 140, y: 150, short: 'Gate 1' },
  'Campus Gate 2': { x: 240, y: 185, short: 'Gate 2' },
  'Girls Hostel Complex': { x: 75, y: 90, short: 'Girls Hostel' },
  'Boys Hostel Hub': { x: 140, y: 55, short: 'Boys Hostel' },
  'Central Library': { x: 210, y: 100, short: 'Library' },
  'Admin Block': { x: 135, y: 105, short: 'Admin Block' },
  'Medical College': { x: 345, y: 130, short: 'Medical Chowk' },
  'Civil Lines': { x: 430, y: 75, short: 'Civil Lines' },
  'Inter-State Bus Terminal': { x: 470, y: 175, short: 'ISBT' },
  'City Railway Station': { x: 540, y: 120, short: 'Railway Stn' },
  'Airport Terminal': { x: 560, y: 45, short: 'Airport T1' },
};

function findCoord(name: string): NodeCoord {
  const lower = name.toLowerCase();
  for (const [key, coord] of Object.entries(CHECKPOINT_COORDS)) {
    if (lower.includes(key.toLowerCase())) return coord;
  }
  // Fallback deterministic position for custom checkpoints
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) % 1000;
  return {
    x: 100 + (hash % 420),
    y: 50 + ((hash >> 3) % 130),
    short: name.split('(')[0].trim().slice(0, 14),
  };
}

export const CampusRouteMap: React.FC<CampusRouteMapProps> = ({
  origin,
  destination,
  intermediateStoppages,
}) => {
  const routeNames = [origin, ...intermediateStoppages, destination].filter(Boolean);
  const routePoints = routeNames.map((name, idx) => ({
    name,
    role: idx === 0 ? 'ORIGIN' : idx === routeNames.length - 1 ? 'DESTINATION' : 'STOP',
    ...findCoord(name),
  }));


  const pathD = routePoints
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`)
    .join(' ');

  return (
    <div className="bg-slate-900 rounded-2xl p-4 text-white border border-slate-800 shadow-inner">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Route className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
            Campus Checkpoint Route Map
          </span>
        </div>
      </div>

      {/* SVG Map */}
      <div className="relative bg-slate-950/80 rounded-xl border border-slate-800 overflow-hidden">
        <svg viewBox="0 0 620 220" className="w-full h-44 sm:h-52">
          {/* Subtle Grid */}
          <defs>
            <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#1e293b" strokeWidth="0.7" />
            </pattern>
          </defs>
          <rect width="620" height="220" fill="url(#grid)" />

          {/* Campus Boundary Zone */}
          <rect
            x="30"
            y="25"
            width="245"
            height="175"
            rx="16"
            fill="#064e3b"
            fillOpacity="0.16"
            stroke="#10b981"
            strokeOpacity="0.3"
            strokeDasharray="5 4"
          />
          <text x="42" y="42" fill="#34d399" fontSize="9" fontWeight="bold" opacity="0.8">
            CAMPUS ZONE
          </text>

          {/* Inactive background checkpoints */}
          {Object.entries(CHECKPOINT_COORDS).map(([key, coord]) => (
            <g key={key} opacity="0.38">
              <circle cx={coord.x} cy={coord.y} r="3.5" fill="#64748b" />
              <text x={coord.x} y={coord.y + 12} textAnchor="middle" fill="#94a3b8" fontSize="8">
                {coord.short}
              </text>
            </g>
          ))}

          {/* Active Route Line */}
          {routePoints.length > 1 && (
            <>
              <path
                d={pathD}
                fill="none"
                stroke="#10b981"
                strokeWidth="4"
                strokeOpacity="0.28"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={pathD}
                fill="none"
                stroke="#2dd4bf"
                strokeWidth="2.5"
                strokeDasharray="6 4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}

          {/* Active Route Nodes */}
          {routePoints.map((pt, idx) => {
            const fill =
              pt.role === 'ORIGIN' ? '#10b981' : pt.role === 'DESTINATION' ? '#f59e0b' : '#38bdf8';
            return (
              <g key={`${pt.name}-${idx}`}>
                <circle cx={pt.x} cy={pt.y} r="9" fill={fill} fillOpacity="0.25" />
                <circle cx={pt.x} cy={pt.y} r="5" fill={fill} stroke="#0f172a" strokeWidth="1.5" />
                <rect
                  x={pt.x - 42}
                  y={pt.y - 22}
                  width="84"
                  height="14"
                  rx="4"
                  fill="#0f172a"
                  fillOpacity="0.9"
                  stroke={fill}
                  strokeWidth="0.7"
                />
                <text
                  x={pt.x}
                  y={pt.y - 12}
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize="8.5"
                  fontWeight="bold"
                >
                  {pt.short}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend */}
      <div className="mt-2.5 flex flex-wrap items-center gap-4 text-[11px] text-slate-300">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
          Origin: <strong className="text-white">{origin.split('(')[0].trim()}</strong>
        </span>
        {intermediateStoppages.length > 0 && (
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" />
            Stops ({intermediateStoppages.length})
          </span>
        )}
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
          Destination: <strong className="text-white">{destination.split('(')[0].trim()}</strong>
        </span>
      </div>
    </div>
  );
};
