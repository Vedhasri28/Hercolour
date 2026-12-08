import React from 'react';
import { FinishType, RoomType } from '../types';

interface RoomVisualizerCanvasProps {
  room: RoomType;
  wallHex: string;
  finish: FinishType;
  lighting: 'Daylight' | 'Warm Sunset' | 'Evening Lamp';
  splitPercent?: number; // 0 to 100 — portion painted with new colour (left side = new, right side = original)
  uploadedImageUrl?: string | null;
  liveCameraStream?: MediaStream | null;
  compact?: boolean;
}

export const RoomVisualizerCanvas: React.FC<RoomVisualizerCanvasProps> = ({
  room,
  wallHex,
  finish,
  lighting,
  splitPercent = 100,
  uploadedImageUrl = null,
  liveCameraStream = null,
  compact = false,
}) => {
  const videoRef = React.useRef<HTMLVideoElement | null>(null);

  React.useEffect(() => {
    if (videoRef.current && liveCameraStream) {
      videoRef.current.srcObject = liveCameraStream;
    }
  }, [liveCameraStream]);

  // Lighting overlay parameters
  const lightingOverlay =
    lighting === 'Warm Sunset'
      ? 'rgba(255, 173, 96, 0.20)'
      : lighting === 'Evening Lamp'
      ? 'rgba(26, 20, 48, 0.26)'
      : 'rgba(255, 255, 255, 0.04)';

  // Live camera AR mode
  if (liveCameraStream) {
    return (
      <div className="relative w-full h-full overflow-hidden bg-slate-900 select-none">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
        />
        {/* Realistic wall tint layer */}
        <div
          className="absolute inset-0 pointer-events-none transition-colors duration-300"
          style={{
            backgroundColor: wallHex,
            mixBlendMode: 'multiply',
            opacity: 0.62,
            clipPath: `inset(0 ${100 - splitPercent}% 0 0)`,
          }}
        />
        {/* AR wall detection reticle */}
        <div className="absolute inset-6 border border-white/40 rounded-2xl pointer-events-none">
          <div className="absolute -top-0.5 -left-0.5 w-5 h-5 border-t-2 border-l-2 border-white rounded-tl-md" />
          <div className="absolute -top-0.5 -right-0.5 w-5 h-5 border-t-2 border-r-2 border-white rounded-tr-md" />
          <div className="absolute -bottom-0.5 -left-0.5 w-5 h-5 border-b-2 border-l-2 border-white rounded-bl-md" />
          <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 border-b-2 border-r-2 border-white rounded-br-md" />
        </div>
        <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md text-white text-[10px] font-semibold flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          LIVE AR WALL DETECTION
        </div>
      </div>
    );
  }

  // User uploaded photo mode
  if (uploadedImageUrl) {
    return (
      <div className="relative w-full h-full overflow-hidden bg-slate-900 select-none">
        <img
          src={uploadedImageUrl}
          alt="Uploaded room wall"
          className="w-full h-full object-cover"
        />
        <div
          className="absolute inset-0 pointer-events-none transition-colors duration-300"
          style={{
            backgroundColor: wallHex,
            mixBlendMode: 'multiply',
            opacity: 0.65,
            clipPath: `inset(0 ${100 - splitPercent}% 0 0)`,
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ backgroundColor: lightingOverlay }}
        />
        {splitPercent < 100 && splitPercent > 0 && (
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_10px_rgba(0,0,0,0.45)] pointer-events-none"
            style={{ left: `${splitPercent}%` }}
          />
        )}
      </div>
    );
  }

  // Architectural 3D-style SVG Room Studio with pixel-perfect wall masking
  const renderRoomSVG = (activeHex: string) => (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-full block"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Subtle plaster texture for Textured finish */}
        <filter id={`plaster-${room}`} x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" result="noise" />
          <feColorMatrix type="saturate" values="0" in="noise" result="grayNoise" />
          <feBlend mode="multiply" in="SourceGraphic" in2="grayNoise" />
        </filter>
        {/* Wall ambient occlusion gradient */}
        <linearGradient id="wallAO" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.16" />
          <stop offset="16%" stopColor="#000000" stopOpacity="0.02" />
          <stop offset="80%" stopColor="#000000" stopOpacity="0.03" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.18" />
        </linearGradient>
        {/* Left side wall perspective shading */}
        <linearGradient id="sideWallShade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.07" />
        </linearGradient>
        {/* Sheen highlight for Satin / Gloss */}
        <linearGradient id="sheenDiag" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="38%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="48%" stopColor="#FFFFFF" stopOpacity={finish === 'Gloss' ? 0.34 : 0.14} />
          <stop offset="56%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        {/* Sunbeam gradient */}
        <linearGradient id="sunBeam" x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0%" stopColor="#FFF7ED" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#FFF7ED" stopOpacity="0" />
        </linearGradient>
        {/* Evening lamp glow */}
        <radialGradient id="lampGlow" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.55" />
          <stop offset="60%" stopColor="#F59E0B" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        {/* Oak wood floor */}
        <linearGradient id="woodFloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#C8A986" />
          <stop offset="100%" stopColor="#9E7C58" />
        </linearGradient>
      </defs>

      {/* Ceiling */}
      <polygon points="0,0 400,0 356,34 44,34" fill="#F8F7F4" />

      {/* LEFT SIDE WALL (Perspective) */}
      <polygon points="0,0 44,34 44,220 0,255" fill={activeHex} />
      <polygon points="0,0 44,34 44,220 0,255" fill="url(#sideWallShade)" />

      {/* RIGHT SIDE WALL (Perspective) */}
      <polygon points="400,0 356,34 356,220 400,255" fill={activeHex} />
      <polygon points="400,0 356,34 356,220 400,255" fill="#000000" opacity="0.11" />

      {/* MAIN BACK WALL (Hero Paint Surface) */}
      <rect
        x="44"
        y="34"
        width="312"
        height="186"
        fill={activeHex}
        filter={finish === 'Textured' ? `url(#plaster-${room})` : undefined}
      />
      {/* Realistic ambient occlusion on back wall */}
      <rect x="44" y="34" width="312" height="186" fill="url(#wallAO)" />

      {/* Finish sheen layer */}
      {(finish === 'Satin' || finish === 'Gloss') && (
        <rect x="44" y="34" width="312" height="186" fill="url(#sheenDiag)" />
      )}

      {/* Crown molding & White Baseboards */}
      <rect x="44" y="32" width="312" height="4" fill="#FFFFFF" opacity="0.92" />
      <rect x="44" y="212" width="312" height="9" fill="#FAF8F5" />
      <polygon points="0,247 44,212 44,221 0,256" fill="#EBE7DF" />
      <polygon points="400,247 356,212 356,221 400,256" fill="#E6E1D8" />

      {/* Floor */}
      <polygon points="0,255 44,220 356,220 400,255 400,300 0,300" fill="url(#woodFloor)" />
      {/* Subtle floor plank lines */}
      <g stroke="#8A6947" strokeOpacity="0.22" strokeWidth="1">
        <line x1="22" y1="238" x2="378" y2="238" />
        <line x1="6" y1="258" x2="394" y2="258" />
        <line x1="0" y1="280" x2="400" y2="280" />
        <line x1="120" y1="220" x2="95" y2="300" />
        <line x1="200" y1="220" x2="200" y2="300" />
        <line x1="280" y1="220" x2="305" y2="300" />
      </g>

      {/* ROOM-SPECIFIC FURNITURE LAYERS */}
      {room === 'Living Room' && (
        <g>
          {/* Sunlight window on left wall */}
          <polygon points="8,44 36,60 36,170 8,186" fill="#E0F2FE" stroke="#FFFFFF" strokeWidth="3" />
          <polygon points="36,60 190,115 170,218 36,170" fill="url(#sunBeam)" />

          {/* Framed Gallery Art Trio */}
          <g filter="drop-shadow(0px 3px 4px rgba(0,0,0,0.16))">
            <rect x="132" y="66" width="42" height="54" rx="2" fill="#FFFFFF" stroke="#2D2638" strokeWidth="2.5" />
            <circle cx="153" cy="89" r="11" fill="#F4A261" opacity="0.85" />
            <path d="M140 110 Q153 95 166 110 Z" fill="#2A9D8F" opacity="0.7" />

            <rect x="182" y="60" width="46" height="60" rx="2" fill="#FAF8F5" stroke="#2D2638" strokeWidth="2.5" />
            <path d="M192 108 C194 82 216 74 220 108 Z" fill="#4C1D95" opacity="0.72" />
            <circle cx="204" cy="76" r="6" fill="#EC4899" opacity="0.75" />

            <rect x="236" y="66" width="42" height="54" rx="2" fill="#FFFFFF" stroke="#2D2638" strokeWidth="2.5" />
            <rect x="245" y="76" width="24" height="34" rx="12" fill="#E9C46A" opacity="0.78" />
          </g>

          {/* Warm area rug */}
          <polygon points="86,232 314,232 346,282 54,282" fill="#F4EFE6" stroke="#E5DDD0" strokeWidth="1.5" />
          <polygon points="98,238 302,238 326,274 74,274" fill="none" stroke="#D5C8B8" strokeWidth="1" strokeDasharray="4 4" />

          {/* Designer Cream Linen Sofa */}
          <g filter="drop-shadow(0px 6px 8px rgba(0,0,0,0.18))">
            {/* Sofa wooden legs */}
            <rect x="116" y="220" width="6" height="14" rx="2" fill="#6F4E37" />
            <rect x="278" y="220" width="6" height="14" rx="2" fill="#6F4E37" />
            {/* Sofa backrest */}
            <rect x="112" y="152" width="176" height="44" rx="12" fill="#EFECE6" />
            {/* Cushions */}
            <rect x="122" y="158" width="50" height="36" rx="8" fill="#FAF8F5" stroke="#E2DDD5" strokeWidth="1" />
            <rect x="175" y="158" width="50" height="36" rx="8" fill="#FAF8F5" stroke="#E2DDD5" strokeWidth="1" />
            <rect x="228" y="158" width="50" height="36" rx="8" fill="#FAF8F5" stroke="#E2DDD5" strokeWidth="1" />
            {/* Accent throw pillows */}
            <rect x="124" y="168" width="24" height="22" rx="6" transform="rotate(-7 136 179)" fill="#DB2777" opacity="0.85" />
            <rect x="252" y="168" width="24" height="22" rx="6" transform="rotate(6 264 179)" fill="#D97706" opacity="0.85" />
            {/* Seat base & armrests */}
            <rect x="108" y="190" width="184" height="30" rx="8" fill="#E8E3DA" />
            <rect x="102" y="172" width="18" height="48" rx="7" fill="#F2EFEA" />
            <rect x="280" y="172" width="18" height="48" rx="7" fill="#F2EFEA" />
          </g>

          {/* Oak Coffee Table */}
          <g filter="drop-shadow(0px 5px 6px rgba(0,0,0,0.15))">
            <rect x="158" y="242" width="5" height="20" rx="2" fill="#7C5638" />
            <rect x="237" y="242" width="5" height="20" rx="2" fill="#7C5638" />
            <rect x="148" y="234" width="104" height="10" rx="5" fill="#B68A62" />
            {/* Ceramic bowl & book */}
            <rect x="164" y="229" width="26" height="5" rx="1.5" fill="#4C1D95" />
            <path d="M214 234 C214 226 232 226 232 234 Z" fill="#FFFFFF" />
          </g>

          {/* Lush Indoor Plant (Left) */}
          <g>
            <path d="M72 224 L82 224 L85 202 L69 202 Z" fill="#D97757" />
            <ellipse cx="77" cy="202" rx="8.5" ry="2.5" fill="#9A4E34" />
            <path d="M77 202 C75 180 65 170 60 156" stroke="#2D6A4F" strokeWidth="2.5" fill="none" />
            <path d="M77 202 C80 176 92 168 95 152" stroke="#2D6A4F" strokeWidth="2.5" fill="none" />
            <ellipse cx="62" cy="160" rx="11" ry="6" transform="rotate(-35 62 160)" fill="#40916C" />
            <ellipse cx="92" cy="156" rx="12" ry="6" transform="rotate(28 92 156)" fill="#52B788" />
            <ellipse cx="78" cy="170" rx="11" ry="6" transform="rotate(-10 78 170)" fill="#2D6A4F" />
            <ellipse cx="69" cy="182" rx="9" ry="5" transform="rotate(-22 69 182)" fill="#52B788" />
          </g>

          {/* Modern Floor Lamp (Right) */}
          <g>
            <ellipse cx="326" cy="228" rx="14" ry="4" fill="#334155" />
            <rect x="324.5" y="132" width="3" height="96" fill="#475569" />
            <polygon points="310,136 342,136 336,110 316,110" fill="#FEF3C7" stroke="#D97706" strokeWidth="1" />
            {lighting === 'Evening Lamp' && (
              <circle cx="326" cy="128" r="95" fill="url(#lampGlow)" />
            )}
          </g>
        </g>
      )}

      {room === 'Bedroom' && (
        <g>
          {/* Pendant lights */}
          <line x1="112" y1="34" x2="112" y2="116" stroke="#334155" strokeWidth="1.5" />
          <path d="M102 126 C102 114 122 114 122 126 Z" fill="#FDE68A" />
          <line x1="288" y1="34" x2="288" y2="116" stroke="#334155" strokeWidth="1.5" />
          <path d="M278 126 C278 114 298 114 298 126 Z" fill="#FDE68A" />

          {/* Nightstands */}
          <rect x="86" y="182" width="42" height="44" rx="4" fill="#9E7652" />
          <rect x="92" y="190" width="30" height="12" rx="2" fill="#B68B64" />
          <rect x="272" y="182" width="42" height="44" rx="4" fill="#9E7652" />
          <rect x="278" y="190" width="30" height="12" rx="2" fill="#B68B64" />

          {/* Upholstered Bed */}
          <g filter="drop-shadow(0px 6px 8px rgba(0,0,0,0.18))">
            <rect x="134" y="130" width="132" height="72" rx="10" fill="#E5DFD7" />
            {/* Pillows */}
            <rect x="146" y="156" width="48" height="24" rx="8" fill="#FFFFFF" />
            <rect x="206" y="156" width="48" height="24" rx="8" fill="#FFFFFF" />
            <rect x="176" y="164" width="48" height="18" rx="6" fill="#DB2777" opacity="0.72" />
            {/* Mattress & duvet */}
            <polygon points="134,182 266,182 288,258 112,258" fill="#F8F6F2" />
            <polygon points="122,218 278,218 288,258 112,258" fill="#6D28D9" opacity="0.24" />
            <rect x="112" y="256" width="176" height="14" rx="4" fill="#DDD6CE" />
          </g>
          {lighting === 'Evening Lamp' && (
            <>
              <circle cx="112" cy="128" r="70" fill="url(#lampGlow)" />
              <circle cx="288" cy="128" r="70" fill="url(#lampGlow)" />
            </>
          )}
        </g>
      )}

      {room === 'Kitchen' && (
        <g>
          {/* Upper floating cabinets */}
          <rect x="64" y="54" width="96" height="64" rx="3" fill="#FAF8F5" stroke="#E2DDD5" strokeWidth="1.5" />
          <line x1="112" y1="54" x2="112" y2="118" stroke="#E2DDD5" strokeWidth="1.5" />
          {/* Open Oak Shelves on right */}
          <rect x="242" y="78" width="94" height="6" rx="2" fill="#B0825B" />
          <rect x="242" y="108" width="94" height="6" rx="2" fill="#B0825B" />
          {/* Ceramic jars on shelf */}
          <rect x="256" y="62" width="14" height="16" rx="3" fill="#FFFFFF" />
          <rect x="276" y="66" width="12" height="12" rx="3" fill="#F4A261" />
          <circle cx="312" cy="100" r="8" fill="#52B788" />
          {/* Window center */}
          <rect x="172" y="56" width="58" height="72" rx="3" fill="#E0F2FE" stroke="#FFFFFF" strokeWidth="3.5" />
          <line x1="201" y1="56" x2="201" y2="128" stroke="#FFFFFF" strokeWidth="2.5" />

          {/* Marble Countertop & Lower Cabinets */}
          <rect x="54" y="160" width="292" height="8" rx="2" fill="#FFFFFF" />
          <rect x="58" y="168" width="284" height="62" fill="#F3EFE8" stroke="#DED8CE" strokeWidth="1" />
          <line x1="128" y1="168" x2="128" y2="230" stroke="#DED8CE" strokeWidth="1.5" />
          <line x1="200" y1="168" x2="200" y2="230" stroke="#DED8CE" strokeWidth="1.5" />
          <line x1="272" y1="168" x2="272" y2="230" stroke="#DED8CE" strokeWidth="1.5" />
          {/* Brass handles */}
          <rect x="116" y="180" width="4" height="18" rx="2" fill="#D97706" />
          <rect x="136" y="180" width="4" height="18" rx="2" fill="#D97706" />
          <rect x="260" y="180" width="4" height="18" rx="2" fill="#D97706" />
        </g>
      )}

      {room === 'Office' && (
        <g>
          {/* Floating Bookshelf */}
          <rect x="104" y="84" width="192" height="7" rx="2" fill="#7C5638" />
          <rect x="118" y="60" width="10" height="24" rx="1" fill="#4C1D95" />
          <rect x="130" y="64" width="8" height="20" rx="1" fill="#EC4899" />
          <rect x="140" y="58" width="11" height="26" rx="1" fill="#0EA5E9" />
          <circle cx="272" cy="75" r="9" fill="#40916C" />

          {/* Walnut Studio Desk */}
          <g filter="drop-shadow(0px 6px 8px rgba(0,0,0,0.16))">
            <rect x="108" y="176" width="184" height="10" rx="3" fill="#8C6239" />
            <rect x="118" y="186" width="8" height="46" fill="#5C3D22" />
            <rect x="274" y="186" width="8" height="46" fill="#5C3D22" />
            {/* Sleek Monitor */}
            <rect x="166" y="122" width="68" height="44" rx="4" fill="#1E293B" stroke="#475569" strokeWidth="2" />
            <rect x="171" y="127" width="58" height="34" rx="2" fill="#38BDF8" opacity="0.22" />
            <rect x="195" y="166" width="10" height="10" fill="#64748B" />
            <rect x="184" y="174" width="32" height="3" rx="1.5" fill="#94A3B8" />
            {/* Desk Lamp */}
            <path d="M126 176 L134 146 L150 142" stroke="#334155" strokeWidth="3" fill="none" strokeLinecap="round" />
            <circle cx="152" cy="142" r="6" fill="#FDE68A" />
          </g>
          {/* Ergonomic Chair silhouette */}
          <rect x="178" y="188" width="44" height="40" rx="10" fill="#334155" />
          <rect x="197" y="228" width="6" height="18" fill="#64748B" />
          <path d="M178 248 H222" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          {lighting === 'Evening Lamp' && (
            <circle cx="152" cy="142" r="85" fill="url(#lampGlow)" />
          )}
        </g>
      )}

      {/* Lighting mood tint */}
      <rect x="0" y="0" width="400" height="300" fill={lightingOverlay} pointerEvents="none" />
    </svg>
  );

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-100 select-none">
      {/* Base unpainted original plaster wall (Before) */}
      <div className="absolute inset-0">{renderRoomSVG('#ECEAE4')}</div>

      {/* Painted wall layer clipped by splitPercent (After) */}
      <div
        className="absolute inset-0 transition-[clip-path] duration-75"
        style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
      >
        {renderRoomSVG(wallHex)}
      </div>

      {/* Split comparison divider */}
      {splitPercent > 2 && splitPercent < 98 && (
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_12px_rgba(0,0,0,0.45)] pointer-events-none"
          style={{ left: `${splitPercent}%` }}
        >
          {!compact && (
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-white shadow-lg border border-purple-200 flex items-center justify-center text-[10px] font-bold text-[#4C1D95]">
              ↔
            </div>
          )}
        </div>
      )}
    </div>
  );
};
