import React from 'react';

export const BrandLogoMark: React.FC<{ size?: number; className?: string }> = ({
  size = 44,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="Her Colours Logo"
  >
    {/* Colourful paint petal fan matching PDF logo */}
    <path d="M32 30 C16 26, 9 18, 12 12 C16 9, 25 14, 30 27 Z" fill="#F43F5E" />
    <path d="M32 29 C20 18, 19 8, 25 6 C30 5, 34 13, 33 27 Z" fill="#FB923C" />
    <path d="M32 28 C27 14, 31 5, 37 6 C42 7, 42 16, 35 28 Z" fill="#FACC15" />
    <path d="M33 29 C35 15, 44 8, 49 12 C53 16, 48 25, 35 30 Z" fill="#22C55E" />
    <path d="M34 31 C43 22, 53 21, 54 27 C55 32, 47 36, 35 33 Z" fill="#0EA5E9" />
    <path d="M31 31 C20 28, 11 26, 10 31 C10 35, 19 37, 30 34 Z" fill="#EC4899" />

    {/* Ferrule / brush collar */}
    <rect x="20" y="31" width="24" height="6" rx="3" fill="#4C1D95" />
    <rect x="22" y="32.5" width="20" height="2" rx="1" fill="#A78BFA" opacity="0.7" />

    {/* Brush handle */}
    <path
      d="M27 37 H37 L35.5 53 C35.2 56.5 33.8 59 32 59 C30.2 59 28.8 56.5 28.5 53 L27 37 Z"
      fill="url(#hcHandleGrad)"
    />
    <circle cx="32" cy="53" r="2" fill="#FFFFFF" opacity="0.85" />
    <defs>
      <linearGradient id="hcHandleGrad" x1="27" y1="37" x2="37" y2="59" gradientUnits="userSpaceOnUse">
        <stop stopColor="#6D28D9" />
        <stop offset="1" stopColor="#3B0764" />
      </linearGradient>
    </defs>
  </svg>
);

export const BrandWordmark: React.FC<{
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  centered?: boolean;
}> = ({ size = 'md', showTagline = true, centered = false }) => {
  const textSize =
    size === 'lg' ? 'text-4xl' : size === 'md' ? 'text-2xl' : 'text-lg';
  const taglineSize =
    size === 'lg' ? 'text-sm' : size === 'md' ? 'text-[11px]' : 'text-[10px]';

  return (
    <div className={centered ? 'text-center' : 'text-left'}>
      <div className={`font-serif-brand tracking-tight leading-none ${textSize}`}>
        <span className="text-[#DB2777]">Her</span>{' '}
        <span className="text-[#3B1E6D]">Colours</span>
      </div>
      {showTagline && (
        <p className={`mt-1 font-medium tracking-wide text-[#645E78] ${taglineSize}`}>
          Visualize. Choose. Paint.
        </p>
      )}
    </div>
  );
};

export const PaintTinGraphic: React.FC<{
  shadeHex: string;
  brand: string;
  finish?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ shadeHex, brand, finish = 'Matte', size = 'md', className = '' }) => {
  const dims =
    size === 'lg' ? 'w-32 h-36' : size === 'md' ? 'w-20 h-24' : 'w-14 h-16';
  const brandShort =
    brand === 'Asian Paints'
      ? 'ap'
      : brand === 'Berger Paints'
      ? 'BG'
      : brand === 'Nerolac'
      ? 'NL'
      : 'DL';

  return (
    <svg
      viewBox="0 0 110 126"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${dims} drop-shadow-md ${className}`}
    >
      {/* Wire handle behind */}
      <path
        d="M22 30 C22 10, 88 10, 88 30"
        stroke="#94A3B8"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      {/* Bucket body */}
      <path
        d="M18 32 H92 L87 110 C86.5 115 72 119 55 119 C38 119 23.5 115 23 110 L18 32 Z"
        fill="url(#tinBody)"
        stroke="#E2E8F0"
        strokeWidth="1.5"
      />
      {/* Painted colour wave band */}
      <path
        d="M20.5 54 Q40 46 58 55 T89.5 53 L87.2 92 C78 96 66 98 55 98 C44 98 32 96 22.8 92 L20.5 54 Z"
        fill={shadeHex}
      />
      {/* Soft specular highlight on tin */}
      <path
        d="M27 36 L30 112 C34 114 37 115 41 115 L39 36 Z"
        fill="#FFFFFF"
        opacity="0.28"
      />
      {/* Brand pill */}
      <rect x="35" y="61" width="40" height="20" rx="6" fill="#FFFFFF" opacity="0.92" />
      <text
        x="55"
        y="74.5"
        textAnchor="middle"
        fill="#3B1E6D"
        fontSize="11"
        fontWeight="800"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        {brandShort}
      </text>
      {/* Finish tag */}
      <text
        x="55"
        y="108"
        textAnchor="middle"
        fill="#64748B"
        fontSize="7.5"
        fontWeight="700"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        {finish.toUpperCase()}
      </text>
      {/* Top Rim & Lid */}
      <ellipse cx="55" cy="31" rx="39" ry="8.5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      <ellipse cx="55" cy="29.5" rx="33" ry="5.5" fill={shadeHex} opacity="0.88" />
      <ellipse cx="48" cy="28" rx="14" ry="2" fill="#FFFFFF" opacity="0.35" />

      <defs>
        <linearGradient id="tinBody" x1="18" y1="70" x2="92" y2="70" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F1F5F9" />
          <stop offset="0.3" stopColor="#FFFFFF" />
          <stop offset="0.85" stopColor="#F8FAFC" />
          <stop offset="1" stopColor="#E2E8F0" />
        </linearGradient>
      </defs>
    </svg>
  );
};

export const AnbarasanAvatar: React.FC<{ size?: number; className?: string }> = ({
  size = 44,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 80 80"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`rounded-full ${className}`}
    aria-label="Anbarasan Avatar"
  >
    <rect width="80" height="80" rx="40" fill="url(#avatarBg)" />
    {/* Soft living-room bokeh */}
    <circle cx="64" cy="18" r="14" fill="#FDE68A" opacity="0.35" />
    <circle cx="14" cy="22" r="10" fill="#C4B5FD" opacity="0.35" />
    {/* Shoulders — olive green linen shirt matching persona */}
    <path d="M12 80 C14 60, 26 54, 40 54 C54 54, 66 60, 68 80 Z" fill="#4D6B53" />
    <path d="M32 54 L40 66 L48 54" stroke="#364E3B" strokeWidth="2.5" fill="#E8F0E9" opacity="0.25" />
    {/* Neck */}
    <rect x="34" y="44" width="12" height="14" rx="5" fill="#B87D56" />
    {/* Ears */}
    <circle cx="24" cy="34" r="4" fill="#B87D56" />
    <circle cx="56" cy="34" r="4" fill="#B87D56" />
    {/* Face */}
    <rect x="25" y="18" width="30" height="33" rx="15" fill="#C68B61" />
    {/* Hair */}
    <path
      d="M24 30 C23 18, 31 12, 42 13 C52 14, 57 20, 56 30 C54 24, 48 21, 40 21 C32 21, 26 24, 24 30 Z"
      fill="#1F1A24"
    />
    {/* Groomed beard */}
    <path
      d="M26 37 C27 47, 33 51, 40 51 C47 51, 53 47, 54 37 C51 42, 46 44, 40 44 C34 44, 29 42, 26 37 Z"
      fill="#261E2B"
      opacity="0.88"
    />
    {/* Warm smile */}
    <path d="M34 41.5 Q40 45.5 46 41.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" fill="none" />
    {/* Eyes & eyebrows */}
    <circle cx="34" cy="32" r="2" fill="#1E1824" />
    <circle cx="46" cy="32" r="2" fill="#1E1824" />
    <path d="M30.5 28.5 Q34 27 37.5 28.5" stroke="#1E1824" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M42.5 28.5 Q46 27 49.5 28.5" stroke="#1E1824" strokeWidth="1.6" strokeLinecap="round" />
    <defs>
      <linearGradient id="avatarBg" x1="0" y1="0" x2="80" y2="80" gradientUnits="userSpaceOnUse">
        <stop stopColor="#EDE9FE" />
        <stop offset="1" stopColor="#FCE7F3" />
      </linearGradient>
    </defs>
  </svg>
);
