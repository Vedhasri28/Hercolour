import React, { useEffect, useRef, useState } from 'react';

interface SwatchBlade {
  code: string;
  hex: string;
  deg: number;
  delay: string;
}

const FAN_DECK_SWATCHES: SwatchBlade[] = [
  { code: 'HC-109', hex: '#F43F5E', deg: -60, delay: '220ms' },
  { code: 'HC-114', hex: '#FB923C', deg: -40, delay: '260ms' },
  { code: 'HC-604', hex: '#FACC15', deg: -20, delay: '300ms' },
  { code: 'HC-208', hex: '#34D399', deg: 0, delay: '340ms' },
  { code: 'HC-514', hex: '#38BDF8', deg: 20, delay: '380ms' },
  { code: 'HC-412', hex: '#A855F7', deg: 40, delay: '420ms' },
  { code: 'HC-428', hex: '#DB2777', deg: 60, delay: '460ms' },
];

/**
 * Hero 3D Metallic Cylindrical Paint Bucket with ONLY "Her Colours" text
 */
const HeroStudioPaintTinSVG: React.FC = () => (
  <svg
    width="156"
    height="182"
    viewBox="0 0 184 218"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="drop-shadow-[0_22px_34px_rgba(45,18,88,0.28)] select-none"
  >
    <defs>
      <linearGradient id="studioMetalTin" x1="20" y1="110" x2="164" y2="110" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#B8C4D4" />
        <stop offset="20%" stopColor="#F8FAFC" />
        <stop offset="46%" stopColor="#FFFFFF" />
        <stop offset="78%" stopColor="#E2E8F0" />
        <stop offset="100%" stopColor="#94A3B8" />
      </linearGradient>

      <linearGradient id="studioMetalRim" x1="16" y1="44" x2="168" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#94A3B8" />
        <stop offset="30%" stopColor="#FFFFFF" />
        <stop offset="68%" stopColor="#CBD5E1" />
        <stop offset="100%" stopColor="#64748B" />
      </linearGradient>

      {/* Rich prismatic Her Colours signature wrap */}
      <linearGradient id="studioWrap" x1="22" y1="74" x2="162" y2="188" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#4C1D95" />
        <stop offset="52%" stopColor="#7C3AED" />
        <stop offset="100%" stopColor="#DB2777" />
      </linearGradient>

      <radialGradient id="studioWetTop" cx="38%" cy="35%" r="68%">
        <stop offset="0%" stopColor="#F9A8D4" />
        <stop offset="48%" stopColor="#EC4899" />
        <stop offset="100%" stopColor="#6D28D9" />
      </radialGradient>
    </defs>

    {/* Arched Metal Bail Handle */}
    <path
      d="M22 52 C22 4, 162 4, 162 52"
      stroke="#94A3B8"
      strokeWidth="4.5"
      strokeLinecap="round"
      fill="none"
    />
    <path
      d="M25 50 C25 9, 159 9, 159 50"
      stroke="#FFFFFF"
      strokeWidth="1.6"
      strokeLinecap="round"
      opacity="0.88"
      fill="none"
    />
    <rect x="74" y="10" width="36" height="9" rx="4.5" fill="#4C1D95" />
    <rect x="78" y="12" width="28" height="2.5" rx="1.2" fill="#FFFFFF" opacity="0.45" />

    {/* Cylindrical Paint Can Body */}
    <path
      d="M22 48 H162 V190 C162 201 130.7 209 92 209 C53.3 209 22 201 22 190 V48 Z"
      fill="url(#studioMetalTin)"
    />
    <path
      d="M22 186 C22 197 53.3 205 92 205 C130.7 205 162 197 162 186 V191 C162 202 130.7 210 92 210 C53.3 210 22 202 22 191 Z"
      fill="url(#studioMetalRim)"
    />

    {/* Signature Paint Wrap */}
    <path
      d="M22 72 C22 81 53.3 88 92 88 C130.7 88 162 81 162 72 V176 C162 185 130.7 192 92 192 C53.3 192 22 185 22 176 V72 Z"
      fill="url(#studioWrap)"
    />

    {/* Crisp White Center Band with ONLY "Her Colours" */}
    <path
      d="M22 114 C22 122 53.3 128 92 128 C130.7 128 162 122 162 114 V156 C162 164 130.7 170 92 170 C53.3 170 22 164 22 156 V114 Z"
      fill="#FFFFFF"
      opacity="0.96"
    />

    {/* Glossy cylindrical highlight streak */}
    <path
      d="M35 58 H52 V198 C45 197 39 195 35 193 V58 Z"
      fill="#FFFFFF"
      opacity="0.3"
    />

    {/* ONLY "Her Colours" text inside paint box */}
    <text
      x="92"
      y="151"
      textAnchor="middle"
      fill="#3B1E6D"
      fontSize="23"
      fontWeight="700"
      fontStyle="italic"
      fontFamily="DM Serif Display, Georgia, serif"
    >
      Her Colours
    </text>

    {/* Top Silver Rim + Wet Paint Pool */}
    <ellipse cx="92" cy="48" rx="73" ry="15" fill="url(#studioMetalRim)" />
    <ellipse cx="92" cy="46.5" rx="64" ry="11.5" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="1.2" />
    <ellipse cx="92" cy="46.5" rx="58" ry="9.5" fill="url(#studioWetTop)" />
    <ellipse cx="78" cy="44.5" rx="22" ry="3.2" fill="#FFFFFF" opacity="0.48" />

    {/* Wet Paint Drips over silver rim */}
    <path
      d="M44 59 C44 68, 48 81, 52 81 C56 81, 59 69, 60 61 C65 62, 70 62, 74 62 C75 74, 79 93, 84 93 C89 93, 93 74, 95 63 C108 63, 120 62, 128 60 C130 69, 134 79, 138 79 C142 79, 144 67, 145 58 C130 62, 112 63, 92 63 C72 63, 56 61, 44 59 Z"
      fill="#EC4899"
    />
    <circle cx="51" cy="75" r="1.8" fill="#FFFFFF" opacity="0.72" />
    <circle cx="83" cy="86" r="2.2" fill="#FFFFFF" opacity="0.75" />
    <circle cx="137" cy="73" r="1.7" fill="#FFFFFF" opacity="0.68" />

    {/* Metal Handle Ear Lugs */}
    <rect x="14" y="45" width="10" height="14" rx="3" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.4" />
    <circle cx="19" cy="52" r="2.2" fill="#475569" />
    <rect x="160" y="45" width="10" height="14" rx="3" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.4" />
    <circle cx="165" cy="52" r="2.2" fill="#475569" />
  </svg>
);

interface SplashPaintShowcaseProps {
  onGetStarted: () => void;
  onSkipToApp: () => void;
}

export const SplashPaintShowcase: React.FC<SplashPaintShowcaseProps> = ({
  onGetStarted,
}) => {
  const [exiting, setExiting] = useState(false);
  const onGetStartedRef = useRef(onGetStarted);
  onGetStartedRef.current = onGetStarted;

  // Crisp 5-second kinetic showcase -> smooth exit -> automatically opens Onboarding!
  useEffect(() => {
    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, 4740);

    const navTimer = window.setTimeout(() => {
      onGetStartedRef.current();
    }, 5000);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(navTimer);
    };
  }, []);

  return (
    <div
      onClick={onGetStarted}
      className={`relative h-full min-h-[760px] w-full flex flex-col items-center justify-between px-6 py-10 overflow-hidden select-none cursor-pointer ${
        exiting ? 'animate-splash-exit' : ''
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 38%, #FFFFFF 0%, #FAF5FF 48%, #F3E8FF 84%, #FCE7F3 100%)',
      }}
    >
      {/* =================================================
          1. OPENING PAINT DROP IMPACT + CONCENTRIC COLOUR RIPPLE RINGS
         ================================================= */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Three expanding liquid colour ripples radiating from the center impact */}
        <div
          className="absolute left-1/2 top-[40%] w-48 h-48 rounded-full border-[5px] border-[#DB2777]/65 animate-colour-ripple"
          style={{ animationDelay: '220ms' }}
        />
        <div
          className="absolute left-1/2 top-[40%] w-48 h-48 rounded-full border-[4px] border-[#F59E0B]/60 animate-colour-ripple"
          style={{ animationDelay: '340ms' }}
        />
        <div
          className="absolute left-1/2 top-[40%] w-48 h-48 rounded-full border-[4px] border-[#6D28D9]/55 animate-colour-ripple"
          style={{ animationDelay: '460ms' }}
        />

        {/* Falling glossy opening paint drop plunging into the center */}
        <svg
          viewBox="0 0 36 48"
          width="30"
          height="40"
          className="absolute left-1/2 -ml-[15px] top-[36%] animate-drop-plunge"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="plungeDrop" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F43F5E" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
          </defs>
          <path
            d="M18 2 C25 14, 33 22, 32 33 C31 42, 24 46, 17 45 C9 44, 4 36, 6 25 C8 16, 13 9, 18 2 Z"
            fill="url(#plungeDrop)"
          />
          <ellipse cx="14" cy="28" rx="3" ry="6" transform="rotate(-15 14 28)" fill="#FFFFFF" opacity="0.65" />
        </svg>
      </div>

      {/* Top minimal studio badge */}
      <div className="relative z-20 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 backdrop-blur-md border border-purple-100 shadow-2xs animate-text-rise">
        <span className="w-2 h-2 rounded-full bg-[#DB2777]" />
        <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#4C1D95]">
          Colour Studio
        </span>
      </div>

      {/* =================================================
          2. CENTER STAGE: UNFOLDING DESIGNER PAINT SWATCH FAN DECK + 3D PAINT BUCKET
         ================================================= */}
      <div className="relative z-20 flex flex-col items-center justify-center my-auto w-full">
        {/* Unfolding Paint Swatch Fan Deck + Hero Paint Tin */}
        <div className="relative w-full h-[270px] flex items-end justify-center pb-3">
          {/* 7 Real Paint Swatch Blades Fanning Out Mechanically Behind the Tin */}
          <div className="absolute left-1/2 bottom-[42px] -translate-x-1/2 w-[66px] h-[190px]">
            {FAN_DECK_SWATCHES.map((sw) => (
              <div
                key={sw.code}
                className="absolute inset-0 rounded-2xl bg-white p-1.5 shadow-[0_10px_24px_rgba(45,18,88,0.16)] border border-white/90 animate-fan-open"
                style={
                  {
                    animationDelay: sw.delay,
                    '--fan-deg': `${sw.deg}deg`,
                  } as React.CSSProperties
                }
              >
                <div
                  className="w-full h-[76%] rounded-xl shadow-inner"
                  style={{ backgroundColor: sw.hex }}
                />
                <div className="mt-1.5 text-center">
                  <div className="text-[7px] font-extrabold text-[#3B1E6D] tracking-tight">
                    {sw.code}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Center 3D Metallic Paint Bucket launching cleanly over the unfolded fan deck */}
          <div
            className="relative z-30 animate-tin-launch"
            style={{ animationDelay: '360ms' }}
          >
            <div className="animate-float-slow">
              <HeroStudioPaintTinSVG />
            </div>
          </div>
        </div>

        {/* =================================================
            3. MASKED KINETIC TYPOGRAPHY + LIVE BRUSHSTROKE UNDERLINE
           ================================================= */}
        <div className="mt-4 flex flex-col items-center text-center">
          {/* Masked Rise-In Editorial Brand Wordmark */}
          <div className="overflow-hidden px-2 py-1">
            <h1
              className="font-serif-brand italic text-[48px] leading-none tracking-tight animate-mask-up"
              style={{ animationDelay: '500ms' }}
            >
              <span className="text-[#DB2777]">Her</span>{' '}
              <span className="text-[#2E1065]">Colours</span>
            </h1>
          </div>

          {/* Live Hand-Painted SVG Brushstroke Drawing Across Underneath */}
          <svg
            width="210"
            height="16"
            viewBox="0 0 220 18"
            fill="none"
            className="-mt-0.5"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="brushStrokeGrad" x1="0" y1="9" x2="220" y2="9" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F43F5E" />
                <stop offset="50%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#7C3AED" />
              </linearGradient>
            </defs>
            <path
              d="M8 12 C56 4, 152 3, 212 11"
              stroke="url(#brushStrokeGrad)"
              strokeWidth="5.5"
              strokeLinecap="round"
              className="animate-brush-draw"
              style={{ animationDelay: '660ms' }}
            />
          </svg>

          {/* Tracking-In Tagline */}
          <p
            className="mt-2.5 text-[11px] font-extrabold uppercase text-[#4C1D95] animate-track-in"
            style={{ animationDelay: '780ms' }}
          >
            Visualize · Choose · Paint
          </p>

          <p
            className="mt-1.5 text-xs font-medium text-[#645E78] animate-text-rise"
            style={{ animationDelay: '920ms' }}
          >
            Find Your Perfect Paint Colour
          </p>
        </div>
      </div>

      {/* Bottom sleek 5-second auto-advance indicator */}
      <div className="relative z-20 w-full max-w-[240px] space-y-2 text-center">
        <div className="h-1.5 w-full rounded-full bg-purple-200/70 overflow-hidden">
          <div className="h-full w-full rounded-full bg-gradient-to-r from-[#F43F5E] via-[#F59E0B] to-[#6D28D9] animate-splash-progress-5s" />
        </div>
        <p className="text-[10px] font-bold text-[#847C99]">
          Opening Her Colours Studio...
        </p>
      </div>
    </div>
  );
};
