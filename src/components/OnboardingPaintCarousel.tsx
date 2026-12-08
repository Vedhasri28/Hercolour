import React from 'react';

export interface PaintBoxSlideTheme {
  id: string;
  shadeCode: string;
  shadeName: string;
  title: string;
  subtitle: string;
  // Reference-inspired duotone palette: soft pastel backdrop + rich deep organic paint blob
  canvasBg: string;
  blobColor: string;
  accentColor: string;
  paintFill: string;
  paintSwirlLight: string;
  paintSwirlDark: string;
  dropletColors: [string, string, string];
  badgeLabel: string;
}

export const ONBOARDING_PAINT_THEMES: PaintBoxSlideTheme[] = [
  {
    id: 'berry',
    shadeCode: 'HC-412',
    shadeName: 'Blossom Berry',
    title: 'Preview your walls before you paint',
    subtitle:
      'Spin through curated paint boxes and visualize rich shades on your actual walls in real time — zero guesswork.',
    canvasBg: '#CFA6B8',
    blobColor: '#7A1F46',
    accentColor: '#DB2777',
    paintFill: '#E55B84',
    paintSwirlLight: '#FBC2D4',
    paintSwirlDark: '#9D174D',
    dropletColors: ['#BE123C', '#F43F5E', '#FDA4AF'],
    badgeLabel: 'AR Wall Studio',
  },
  {
    id: 'sky',
    shadeCode: 'HC-514',
    shadeName: 'Coastal Azure',
    title: 'Calculate exact paint litres required',
    subtitle:
      'Enter room dimensions, doors & windows to know exact buckets before checkout — stop overspending on extra paint.',
    canvasBg: '#B4D1E4',
    blobColor: '#1B557E',
    accentColor: '#0284C7',
    paintFill: '#4DA1D6',
    paintSwirlLight: '#CBE9FA',
    paintSwirlDark: '#164E75',
    dropletColors: ['#0369A1', '#38BDF8', '#BAE6FD'],
    badgeLabel: 'Smart Estimator',
  },
  {
    id: 'saffron',
    shadeCode: 'HC-604',
    shadeName: 'Saffron Honey',
    title: 'AI-curated palettes for every room',
    subtitle:
      'Pick your room type and interior style to unlock designer-matched colour harmonies in seconds.',
    canvasBg: '#E6CAA5',
    blobColor: '#9A4A12',
    accentColor: '#D97706',
    paintFill: '#E89B3C',
    paintSwirlLight: '#FDE3B8',
    paintSwirlDark: '#92400E',
    dropletColors: ['#B45309', '#F59E0B', '#FDE68A'],
    badgeLabel: 'AI Colour Finder',
  },
  {
    id: 'sage',
    shadeCode: 'HC-208',
    shadeName: 'Eucalyptus Sage',
    title: 'Compare brands & order effortlessly',
    subtitle:
      'Compare finishes, washability & prices side-by-side across Asian Paints, Berger & Dulux with live delivery tracking.',
    canvasBg: '#B9D6C6',
    blobColor: '#1E5641',
    accentColor: '#059669',
    paintFill: '#5B9A7D',
    paintSwirlLight: '#CDE9DA',
    paintSwirlDark: '#1B4D3B',
    dropletColors: ['#047857', '#34D399', '#A7F3D0'],
    badgeLabel: 'Easy Checkout',
  },
];

/**
 * Photorealistic Top-Down Open Paint Box / Tin Graphic
 * Looks like a lush open paint tin viewed from above (matching the circular smoothie-bowl silhouette!)
 */
export const TopDownPaintBoxSVG: React.FC<{
  theme: PaintBoxSlideTheme;
  size?: number;
  mini?: boolean;
}> = ({ theme, size = 196, mini = false }) => {
  const uid = `${theme.id}-${mini ? 'm' : 'lg'}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 220 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="select-none"
    >
      <defs>
        {/* Outer metallic paint-box rim gradient */}
        <linearGradient id={`rim-${uid}`} x1="20" y1="20" x2="200" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="30%" stopColor="#D6DCE5" />
          <stop offset="60%" stopColor="#94A3B8" />
          <stop offset="85%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>

        {/* Inner recessed tin lip */}
        <linearGradient id={`lip-${uid}`} x1="180" y1="40" x2="40" y2="180" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#64748B" />
          <stop offset="50%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>

        {/* Rich glossy liquid paint base */}
        <radialGradient id={`paint-${uid}`} cx="38%" cy="35%" r="68%">
          <stop offset="0%" stopColor={theme.paintSwirlLight} />
          <stop offset="42%" stopColor={theme.paintFill} />
          <stop offset="100%" stopColor={theme.paintSwirlDark} />
        </radialGradient>

        {/* Soft specular sheen */}
        <radialGradient id={`gloss-${uid}`} cx="32%" cy="26%" r="48%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.62" />
          <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Outer paint-box body shadow rim */}
      <circle cx="110" cy="110" r="102" fill={`url(#rim-${uid})`} />
      {/* Subtle dark metallic groove */}
      <circle cx="110" cy="110" r="95" fill={`url(#lip-${uid})`} />
      <circle cx="110" cy="110" r="89" fill="#CBD5E1" />

      {/* Paint box side ear tabs (bucket handle mounts) */}
      <rect x="3" y="102" width="11" height="16" rx="4" fill="#94A3B8" stroke="#E2E8F0" strokeWidth="1.5" />
      <rect x="206" y="102" width="11" height="16" rx="4" fill="#94A3B8" stroke="#E2E8F0" strokeWidth="1.5" />

      {/* Glossy wet paint pool inside box */}
      <circle cx="110" cy="110" r="84" fill={`url(#paint-${uid})`} />

      {/* Creamy liquid pigment swirl waves inside the paint box */}
      <path
        d="M52 118 C58 74, 108 56, 144 74 C174 88, 178 134, 146 158 C118 178, 76 168, 66 138 C60 116, 84 96, 112 96 C134 96, 146 114, 134 130 C124 142, 102 140, 98 126"
        stroke={theme.paintSwirlLight}
        strokeWidth={mini ? '11' : '9.5'}
        strokeLinecap="round"
        opacity="0.62"
        fill="none"
      />
      <path
        d="M68 82 C96 54, 152 62, 168 104 C178 132, 158 168, 122 174"
        stroke={theme.paintSwirlDark}
        strokeWidth={mini ? '8' : '7'}
        strokeLinecap="round"
        opacity="0.32"
        fill="none"
      />

      {/* Glossy wet paint specular reflection */}
      <circle cx="110" cy="110" r="84" fill={`url(#gloss-${uid})`} />

      {/* Curved liquid light highlight arcs */}
      <path
        d="M58 84 C70 58, 98 44, 126 46"
        stroke="#FFFFFF"
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.6"
      />
      <circle cx="144" cy="52" r="3.5" fill="#FFFFFF" opacity="0.65" />

      {/* Wooden Paint Stirrer / Brush tip resting artfully on the rim (full size only) */}
      {!mini && (
        <g transform="rotate(-32 110 110)">
          {/* Drip on metallic rim */}
          <path
            d="M150 24 C156 26, 162 32, 157 38 C153 42, 144 38, 144 32 Z"
            fill={theme.paintFill}
          />
          {/* Paint brush handle resting across rim */}
          <rect x="138" y="8" width="16" height="62" rx="7" fill="#5D3A22" />
          <rect x="141" y="12" width="4" height="44" rx="2" fill="#8C5D3C" opacity="0.55" />
          {/* Metal ferrule */}
          <rect x="137" y="64" width="18" height="12" rx="2" fill="#CBD5E1" />
          <rect x="137" y="68" width="18" height="2" fill="#64748B" opacity="0.5" />
          {/* Paint-dipped bristles */}
          <path
            d="M137 76 H155 L153 96 C152 101 140 101 139 96 Z"
            fill={theme.paintSwirlDark}
          />
          <path
            d="M139 86 H153 L152 96 C151 100 141 100 140 96 Z"
            fill={theme.paintSwirlLight}
            opacity="0.85"
          />
        </g>
      )}
    </svg>
  );
};

interface OnboardingPaintCarouselProps {
  activeIndex: number;
  cumulativeAngle: number;
  onSelectIndex: (nextIndex: number) => void;
}

export const OnboardingPaintCarousel: React.FC<OnboardingPaintCarouselProps> = ({
  activeIndex,
  cumulativeAngle,
  onSelectIndex,
}) => {
  const activeTheme = ONBOARDING_PAINT_THEMES[activeIndex];
  const nextIndex = (activeIndex + 1) % ONBOARDING_PAINT_THEMES.length;

  // Dynamic paint splash droplets bursting around the active paint box (upper-left & top of active tin)
  const splashes = [
    { x: '34%', y: '18%', size: 15, tx: '-22px', ty: '-22px', rot: '-25deg', delay: '0ms', cIdx: 0 },
    { x: '43%', y: '13%', size: 11, tx: '-4px', ty: '-26px', rot: '18deg', delay: '45ms', cIdx: 1 },
    { x: '52%', y: '17%', size: 16, tx: '16px', ty: '-20px', rot: '32deg', delay: '75ms', cIdx: 2 },
    { x: '24%', y: '30%', size: 12, tx: '-28px', ty: '-8px', rot: '-40deg', delay: '90ms', cIdx: 1 },
    { x: '58%', y: '25%', size: 10, tx: '24px', ty: '-12px', rot: '22deg', delay: '110ms', cIdx: 0 },
    { x: '38%', y: '24%', size: 8, tx: '-12px', ty: '-16px', rot: '12deg', delay: '60ms', cIdx: 2 },
    { x: '18%', y: '42%', size: 13, tx: '-24px', ty: '6px', rot: '-18deg', delay: '125ms', cIdx: 0 },
  ];

  // Exact polar-arc rotary wheel geometry matching the reference:
  // Pivot sits at (cx=305, cy=255), radius R=176px ->
  // Active box (-160deg) rests boldly at center-lower-left (x≈140, y≈195),
  // Next box (-70deg, +90deg clockwise) peeks cleanly from the upper-right edge (x≈365, y≈90),
  // and advancing rotates the whole wheel counter-clockwise so the peeking box swoops into hero center!
  const wheelRadius = 176;
  const baseAnglesDeg = [-160, -70, 20, 110];

  return (
    <div className="relative w-full h-[290px] overflow-hidden select-none">
      {/* Flying Paint Droplet / Splash Burst around active paint box (re-triggers on slide change) */}
      <div key={`splash-${activeIndex}`} className="absolute inset-0 pointer-events-none z-20">
        {splashes.map((sp, i) => (
          <svg
            key={i}
            viewBox="0 0 24 24"
            width={sp.size}
            height={sp.size}
            className="absolute animate-paint-splash drop-shadow-sm"
            style={
              {
                left: sp.x,
                top: sp.y,
                animationDelay: sp.delay,
                '--tx': sp.tx,
                '--ty': sp.ty,
                '--rot': sp.rot,
              } as React.CSSProperties
            }
          >
            {/* Organic paint droplet shape */}
            <path
              d="M12 2 C15 7, 21 11, 20 16.5 C19 21, 14 23, 9.5 21.5 C5 20, 3.5 15, 6 10.5 C8 7, 10.5 4.5, 12 2 Z"
              fill={activeTheme.dropletColors[sp.cIdx]}
            />
            <circle cx="9.5" cy="13.5" r="2" fill="#FFFFFF" opacity="0.55" />
          </svg>
        ))}
      </div>

      {/* Deep organic paint-puddle shadow under hero paint box */}
      <div
        className="absolute left-[145px] top-[200px] -translate-x-1/2 -translate-y-1/2 w-52 h-52 rounded-full blur-2xl opacity-40 transition-colors duration-700 pointer-events-none"
        style={{ backgroundColor: activeTheme.blobColor }}
      />

      {/* GIANT ROTATING ORBITAL DISC OF 4 PAINT BOXES */}
      <div
        className="absolute left-[305px] top-[255px] w-0 h-0 will-change-transform"
        style={{
          transform: `rotate(${cumulativeAngle}deg)`,
          transition: 'transform 820ms cubic-bezier(0.22, 1.12, 0.36, 1)',
        }}
      >
        {ONBOARDING_PAINT_THEMES.map((theme, idx) => {
          const isActive = idx === activeIndex;
          const isNext = idx === nextIndex;
          const rad = (baseAnglesDeg[idx] * Math.PI) / 180;
          const bx = Math.round(Math.cos(rad) * wheelRadius);
          const by = Math.round(Math.sin(rad) * wheelRadius);

          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => onSelectIndex(idx)}
              aria-label={`Preview ${theme.shadeName} paint box`}
              className="absolute focus:outline-none group cursor-pointer"
              style={{
                left: `${bx}px`,
                top: `${by}px`,
                transform: `translate(-50%, -50%) rotate(${-cumulativeAngle}deg) scale(${
                  isActive ? 1.04 : isNext ? 0.84 : 0.72
                })`,
                transition: 'transform 820ms cubic-bezier(0.22, 1.12, 0.36, 1), opacity 450ms ease',
                opacity: isActive ? 1 : isNext ? 0.96 : 0.35,
                zIndex: isActive ? 20 : isNext ? 15 : 5,
              }}
            >
              <div
                className={`rounded-full transition-shadow duration-700 ${
                  isActive
                    ? 'shadow-[0_22px_40px_rgba(24,10,36,0.42)]'
                    : 'shadow-[0_12px_24px_rgba(24,10,36,0.24)] group-hover:scale-105'
                }`}
              >
                <TopDownPaintBoxSVG theme={theme} size={188} />
              </div>
            </button>
          );
        })}
      </div>

      {/* Floating Active Shade Pill Tag */}
      <div
        key={`tag-${activeIndex}`}
        className="absolute bottom-3 left-5 z-30 px-3 py-1.5 rounded-full bg-white/92 backdrop-blur-md shadow-md flex items-center gap-2 animate-text-rise"
      >
        <span
          className="w-3.5 h-3.5 rounded-full ring-2 ring-white shadow-inner"
          style={{ backgroundColor: activeTheme.paintFill }}
        />
        <span className="text-[11px] font-extrabold text-[#181426]">
          {activeTheme.shadeName}
        </span>
        <span className="text-[10px] font-bold text-[#645E78]">
          {activeTheme.shadeCode}
        </span>
      </div>

      {/* Subtle clickable hint near right peeking box */}
      <button
        type="button"
        onClick={() => onSelectIndex(nextIndex)}
        className="absolute bottom-3 right-5 z-30 px-2.5 py-1 rounded-full bg-black/30 hover:bg-black/45 backdrop-blur-md text-white text-[10px] font-bold transition"
      >
        Spin next ↻
      </button>
    </div>
  );
};
