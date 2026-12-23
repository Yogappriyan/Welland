import React from 'react';

interface BrandMarkProps {
  tone?: 'light' | 'dark';
  compact?: boolean;
  className?: string;
}

/**
 * Original Welland W monogram composed of two slightly open architectural door leaves.
 */
export const WellandMonogram: React.FC<{ tone?: 'light' | 'dark'; size?: number }> = ({
  tone = 'dark',
  size = 28,
}) => {
  const frameStroke = tone === 'light' ? '#E8B48A' : '#774424';
  const centerStroke = tone === 'light' ? '#FFFFFF' : '#1A1A1A';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M5 6.5L11.5 9V25L5 26.5V6.5Z"
        stroke={frameStroke}
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M27 6.5L20.5 9V25L27 26.5V6.5Z"
        stroke={frameStroke}
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M11.5 21L16 14.5L20.5 21"
        stroke={centerStroke}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const BrandMark: React.FC<BrandMarkProps> = ({ tone = 'dark', compact = false, className = '' }) => {
  const textColor = tone === 'light' ? 'text-white' : 'text-[#1A1A1A]';
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <WellandMonogram tone={tone} size={compact ? 24 : 26} />
      <span className={`font-display font-extrabold tracking-[0.14em] text-[15px] sm:text-[16px] leading-none ${textColor}`}>
        WELLAND
      </span>
    </span>
  );
};
