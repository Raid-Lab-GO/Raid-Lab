// Hand-drawn SVG icons for game concepts: shadow aura, Mega, Party Power, weather, friendship, raid eggs and more.
import React from 'react';

interface IconProps {
  size?: number;
  className?: string;
}

export const ShadowAuraIcon: React.FC<IconProps> = ({ size = 18, className = '' }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill="none" aria-hidden="true">
    <path
      d="M12.7 3.2c.6 2.8-1.7 4.4-1.7 6.3 0 1.2.9 2 2 2 1.5 0 2.5-1.5 2.5-3.2 2.4 1.6 3.5 3.9 3.5 6.4 0 3.7-3.1 6.5-7 6.5s-7-2.8-7-6.5c0-3.6 2.3-6.7 4.9-9.1.9-.9 2-1.7 2.8-2.4z"
      fill="url(#shadowFlameGrad)"
    />
    <path
      d="M12 11.4c1.3 1.4 2.5 2.9 2.5 4.7a2.6 2.6 0 1 1-5.2 0c0-1.8 1.4-3.3 2.7-4.7z"
      fill="#F5D0FE"
      fillOpacity="0.88"
    />
    <defs>
      <linearGradient id="shadowFlameGrad" x1="12" y1="3" x2="12" y2="21.2" gradientUnits="userSpaceOnUse">
        <stop stopColor="#C084FC" />
        <stop offset="1" stopColor="#6B21A8" />
      </linearGradient>
    </defs>
  </svg>
);

export const MegaHelixIcon: React.FC<IconProps> = ({ size = 18, className = '' }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9.5" fill="url(#megaOrbGrad)" />
    <path
      d="M8.6 7.4c2.3 1.6 4.5 2.8 6.8 4.6-2.3 1.8-4.5 3-6.8 4.6M15.4 7.4c-2.3 1.6-4.5 2.8-6.8 4.6 2.3 1.8 4.5 3 6.8 4.6"
      stroke="#FFFFFF"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <defs>
      <linearGradient id="megaOrbGrad" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
        <stop stopColor="#38BDF8" />
        <stop offset="0.5" stopColor="#A855F7" />
        <stop offset="1" stopColor="#FB7185" />
      </linearGradient>
    </defs>
  </svg>
);

export const PartyPowerIcon: React.FC<IconProps> = ({ size = 18, className = '' }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9.5" fill="url(#partyPowerGrad)" />
    <path d="M13.4 6.2L8.2 13h3.6l-.8 4.8L16.2 11h-3.6l.8-4.8z" fill="#FFFFFF" />
    <defs>
      <linearGradient id="partyPowerGrad" x1="3" y1="4" x2="21" y2="20" gradientUnits="userSpaceOnUse">
        <stop stopColor="#0EA5E9" />
        <stop offset="1" stopColor="#2563EB" />
      </linearGradient>
    </defs>
  </svg>
);

export const WeatherBoostIcon: React.FC<IconProps> = ({ size = 18, className = '' }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="4.2" fill="#F59E0B" />
    <path
      d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4L18 18M18 6l-1.6 1.6M7.6 16.4L6 18"
      stroke="#F59E0B"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

export const FriendshipHeartIcon: React.FC<IconProps & { filled?: boolean }> = ({
  size = 16,
  className = '',
  filled = true,
}) => (
  <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill="none" aria-hidden="true">
    <path
      d="M12 20.2s-7.4-4.7-9.1-8.9C1.7 8.4 3.6 5.2 6.8 5.2c1.9 0 3.4 1 4.2 2.4.8-1.4 2.3-2.4 4.2-2.4 3.2 0 5.1 3.2 3.9 6.1-1.7 4.2-9.1 8.9-9.1 8.9z"
      fill={filled ? '#F43F5E' : 'none'}
      stroke="#F43F5E"
      strokeWidth="1.9"
      strokeLinejoin="round"
    />
  </svg>
);

export const RaidEggIcon: React.FC<IconProps & { tier: string }> = ({ size = 18, tier, className = '' }) => {
  const palette: Record<string, [string, string]> = {
    '1': ['#F472B6', '#FB7185'],
    '3': ['#FACC15', '#F97316'],
    '4': ['#C084FC', '#7C3AED'],
    '5': ['#38BDF8', '#1D4ED8'],
    '6': ['#A855F7', '#EC4899'],
    '7': ['#F59E0B', '#DC2626'],
    custom: ['#64748B', '#334155'],
  };
  const [c1, c2] = palette[tier] || palette['5'];
  const gradId = `raidEggGrad_${tier}`;

  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill="none" aria-hidden="true">
      <path
        d="M12 3.2c-4.2 0-7.2 5.2-7.2 10.2 0 4.3 3.1 7.4 7.2 7.4s7.2-3.1 7.2-7.4c0-5-3-10.2-7.2-10.2z"
        fill={`url(#${gradId})`}
      />
      <circle cx="9.8" cy="11.4" r="1.4" fill="#FFFFFF" fillOpacity="0.65" />
      <circle cx="14.5" cy="14.8" r="1.9" fill="#FFFFFF" fillOpacity="0.45" />
      <defs>
        <linearGradient id={gradId} x1="6" y1="4" x2="18" y2="20" gradientUnits="userSpaceOnUse">
          <stop stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </linearGradient>
      </defs>
    </svg>
  );
};

export const BestBuddyRibbonIcon: React.FC<IconProps> = ({ size = 16, className = '' }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill="none" aria-hidden="true">
    <path d="M8.5 14.5L6.5 21l5.5-2.4L17.5 21l-2-6.5" fill="#F97316" />
    <circle cx="12" cy="10" r="6" fill="#FB923C" stroke="#FFF7ED" strokeWidth="1.6" />
    <path d="M12 7.4l.8 1.6 1.8.3-1.3 1.3.3 1.8-1.6-.9-1.6.9.3-1.8-1.3-1.3 1.8-.3.8-1.6z" fill="#FFFFFF" />
  </svg>
);

export const BrandPokeballIcon: React.FC<IconProps> = ({ size = 28, className = '' }) => (
  <svg viewBox="0 0 32 32" width={size} height={size} className={className} fill="none" aria-hidden="true">
    <rect width="32" height="32" rx="10" fill="url(#brandBallBg)" />
    <path d="M7.5 15.2a8.5 8.5 0 0 1 17 0h-5.1a3.4 3.4 0 0 0-6.8 0H7.5z" fill="#FFFFFF" fillOpacity="0.96" />
    <path d="M24.5 16.8a8.5 8.5 0 0 1-17 0h5.1a3.4 3.4 0 0 0 6.8 0h5.1z" fill="#FFFFFF" fillOpacity="0.48" />
    <circle cx="16" cy="16" r="2.2" fill="#FFFFFF" />
    <defs>
      <linearGradient id="brandBallBg" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
        <stop stopColor="#0EA5E9" />
        <stop offset="1" stopColor="#2563EB" />
      </linearGradient>
    </defs>
  </svg>
);

export const AdventureEffectIcon: React.FC<IconProps> = ({ size = 16, className = '' }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill="none" aria-hidden="true">
    <path d="M12 2.8l2.2 6.3 6.5 2.1-6.5 2.1L12 19.6l-2.2-6.3-6.5-2.1 6.5-2.1L12 2.8z" fill="url(#advEffectGrad)" />
    <defs>
      <linearGradient id="advEffectGrad" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
        <stop stopColor="#38BDF8" />
        <stop offset="0.55" stopColor="#6366F1" />
        <stop offset="1" stopColor="#EC4899" />
      </linearGradient>
    </defs>
  </svg>
);
