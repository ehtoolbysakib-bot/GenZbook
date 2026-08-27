import React from 'react';

interface GenZbookLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  variant?: 'full' | 'icon-only';
  inverted?: boolean; // When rendered on blue or dark background
  className?: string;
}

export const GenZbookIcon: React.FC<{ size?: number; className?: string; inverted?: boolean }> = ({ 
  size = 32, 
  className = '',
  inverted = false
}) => {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 360 360" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 drop-shadow-xs transition-transform duration-200 hover:scale-105 select-none ${className}`}
      style={{ width: size, height: size }}
    >
      <defs>
        <linearGradient id={`gzIconBg-${size}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1877F2" />
          <stop offset="50%" stopColor="#4F46E5" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
        <linearGradient id={`gzZNeon-${size}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF0080" />
          <stop offset="50%" stopColor="#7928CA" />
          <stop offset="100%" stopColor="#00F0FF" />
        </linearGradient>
        <linearGradient id={`gzSheen-${size}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.15" />
        </linearGradient>
      </defs>

      {/* Squircle Badge */}
      <rect x="18" y="18" width="324" height="324" rx="88" fill={`url(#gzIconBg-${size})`} />
      <rect 
        x="22" 
        y="22" 
        width="316" 
        height="316" 
        rx="84" 
        stroke={`url(#gzSheen-${size})`} 
        strokeWidth="6" 
        fill="none" 
        opacity={inverted ? 0.7 : 0.5} 
      />

      <g transform="translate(180, 180) scale(1.05)">
        {/* Stylized 'G' */}
        <path 
          d="M 25 -75 
             C -45 -75 -85 -35 -85 10 
             C -85 58 -45 92 18 92 
             C 65 92 88 62 88 18 
             L 10 18 
             L 10 -8 
             L 116 -8 
             C 116 58 75 120 12 120 
             C -68 120 -115 65 -115 5 
             C -115 -60 -55 -105 32 -105 
             C 68 -105 95 -90 112 -72 
             L 82 -42 
             C 68 -58 52 -75 25 -75 Z" 
          fill="#FFFFFF" 
        />

        {/* 'Z' Lightning Monogram */}
        <path 
          d="M 32 -42 
             L 76 -42 
             L 36 6 
             L 74 6 
             L 64 35 
             L 15 35 
             L 55 -12 
             L 20 -12 Z" 
          fill={`url(#gzZNeon-${size})`} 
        />

        {/* Orbit Dots */}
        <circle cx="92" cy="-92" r="15" fill="#00F0FF" />
        <circle cx="92" cy="-92" r="6.5" fill="#FFFFFF" />
      </g>
    </svg>
  );
};

export const GenZbookLogo: React.FC<GenZbookLogoProps> = ({
  size = 'md',
  variant = 'full',
  inverted = false,
  className = ''
}) => {
  const config = {
    xs: { iconSize: 22, textClass: 'text-[15px]', gap: 'gap-1.5' },
    sm: { iconSize: 28, textClass: 'text-[18px] sm:text-[19px]', gap: 'gap-2' },
    md: { iconSize: 34, textClass: 'text-[22px] sm:text-[24px]', gap: 'gap-2.5' },
    lg: { iconSize: 42, textClass: 'text-[28px] sm:text-[30px]', gap: 'gap-3' },
    xl: { iconSize: 52, textClass: 'text-[36px] sm:text-[40px]', gap: 'gap-3.5' },
    '2xl': { iconSize: 68, textClass: 'text-[48px] sm:text-[54px]', gap: 'gap-4' },
  }[size] || { iconSize: 34, textClass: 'text-[22px]', gap: 'gap-2.5' };

  if (variant === 'icon-only') {
    return (
      <GenZbookIcon 
        size={config.iconSize} 
        inverted={inverted} 
        className={className} 
      />
    );
  }

  return (
    <div className={`inline-flex items-center select-none font-sans font-black tracking-tight leading-none ${config.gap} ${className}`}>
      <GenZbookIcon 
        size={config.iconSize} 
        inverted={inverted} 
      />

      <div className={`flex items-baseline font-black tracking-[-0.03em] ${config.textClass}`}>
        <span className={inverted ? 'text-white' : 'text-slate-900 dark:text-white'}>
          Gen
        </span>
        <span className="bg-gradient-to-tr from-[#FF0080] via-[#A855F7] to-[#00F0FF] bg-clip-text text-transparent px-[0.5px] scale-105 inline-block">
          Z
        </span>
        <span className={inverted ? 'text-white' : 'text-[#1877F2] dark:text-blue-400'}>
          book
        </span>
      </div>
    </div>
  );
};

export default GenZbookLogo;
