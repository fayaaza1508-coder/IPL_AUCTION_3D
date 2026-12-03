import React, { useEffect, useState } from 'react';
import { PlayerRecord, FRANCHISES, getCountryFlagEmoji } from '@auction/shared';

interface PlayerPortraitProps {
  player: PlayerRecord;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showBadge?: boolean;
}

const SIZE_CLASSES = {
  sm: 'w-10 h-10 text-xs',
  md: 'w-14 h-14 text-sm',
  lg: 'w-20 h-20 text-lg',
  xl: 'w-24 h-24 text-xl',
};

export const PlayerPortrait: React.FC<PlayerPortraitProps> = ({
  player,
  size = 'md',
  className = '',
  showBadge = true,
}) => {
  const [imgStatus, setImgStatus] = useState<'loading' | 'loaded' | 'fallback'>('loading');

  useEffect(() => {
    setImgStatus('loading');
  }, [player.id]);

  const franchise = player.previousFranchise ? FRANCHISES[player.previousFranchise] : null;
  const accentColor = franchise?.primaryColor || '#0ea5e9';
  const secondaryColor = franchise?.secondaryColor || '#1e293b';

  const initials = player.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const flag = getCountryFlagEmoji(player.nationality);
  const roleShort = player.role.includes('Wicketkeeper')
    ? 'WK'
    : player.role.includes('All-Rounder')
    ? 'AR'
    : player.role.includes('Fast')
    ? 'PACE'
    : player.role.includes('Spin')
    ? 'SPIN'
    : 'BAT';

  const portraitSrc =
    player.portraitUrl && !player.portraitUrl.includes('unsplash.com')
      ? player.portraitUrl
      : `/api/portrait/${player.id}`;

  return (
    <div className={`relative inline-flex shrink-0 ${SIZE_CLASSES[size]} ${className}`}>
      {imgStatus !== 'fallback' && (
        <img
          src={portraitSrc}
          alt={player.name}
          loading="lazy"
          onLoad={() => setImgStatus('loaded')}
          onError={() => setImgStatus('fallback')}
          className={`w-full h-full rounded-xl object-cover object-top border-2 shadow-lg bg-slate-900 transition-opacity duration-200 ${
            imgStatus === 'loaded' ? 'opacity-100' : 'opacity-0 absolute inset-0'
          }`}
          style={{ borderColor: accentColor }}
        />
      )}

      {imgStatus !== 'loaded' && (
        <div
          className="w-full h-full rounded-xl border-2 shadow-lg overflow-hidden relative flex flex-col items-center justify-end"
          style={{
            borderColor: accentColor,
            background: `radial-gradient(circle at 50% 25%, ${accentColor}66, #091124 72%, ${secondaryColor}99 100%)`,
          }}
          title={`${player.name} (${player.nationality})`}
        >
          <svg viewBox="0 0 100 100" className="w-full h-full absolute inset-0 pointer-events-none" aria-hidden="true">
            <path d="M16 100 C18 75, 32 66, 50 66 C68 66, 82 75, 84 100 Z" fill={accentColor} fillOpacity="0.9" />
            <path d="M39 66 L50 77 L61 66 Z" fill="#0f172a" fillOpacity="0.9" />
            <rect x="43" y="54" width="14" height="14" rx="5" fill="#e2e8f0" fillOpacity="0.25" />
            <circle cx="50" cy="39" r="17" fill="#f8fafc" fillOpacity="0.26" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.5" />
          </svg>

          <div className="relative z-10 flex flex-col items-center justify-center w-full h-full pt-1">
            <span className="font-display font-extrabold text-white drop-shadow-md tracking-tight leading-none">
              {initials}
            </span>
            <span className="mt-0.5 text-[8px] font-extrabold px-1 py-0.2 rounded uppercase tracking-wider bg-black/80 text-white border border-white/25">
              {roleShort}
            </span>
          </div>

          <span className="absolute top-0.5 left-1 text-[10px] leading-none z-10" aria-label={player.nationality}>
            {flag}
          </span>
        </div>
      )}

      {/* Rating Badge */}
      {showBadge && (
        <span className="absolute -bottom-1.5 -right-1.5 bg-[#040814] text-[10px] text-amber-400 px-1.5 py-0.5 rounded-md border border-amber-400/70 font-extrabold shadow-md z-20 leading-none">
          {player.rating}
        </span>
      )}
    </div>
  );
};
