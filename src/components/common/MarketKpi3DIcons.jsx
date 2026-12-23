// ==========================================================================
// SAQYA — Professional 3D Tactile KPI Icons
// Crafted vector 3D isometric assets with rich lighting, glossy reflections,
// and soft ambient ground shadows for the Store KPI Dashboard.
// ==========================================================================

import React from 'react';

/**
 * 1. 3D Total Revenue / Growth Icon (Emerald & Gold 3D Coin/Bar Chart)
 */
export function Kpi3DRevenue({ size = 42, className = '' }) {
  const id = React.useId().replace(/:/g, '_');

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`kpi-3d-icon ${className}`}
      style={{ filter: 'drop-shadow(0 6px 12px rgba(16, 185, 129, 0.28))', flexShrink: 0 }}
      role="img"
      aria-label="Revenue"
    >
      <defs>
        <radialGradient id={`revShadow_${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#047857" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#047857" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={`revBarFront_${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="60%" stopColor="#059669" />
          <stop offset="100%" stopColor="#065F46" />
        </linearGradient>

        <linearGradient id={`revBarTop_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>

        <linearGradient id={`revCoinGold_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="40%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>

        <linearGradient id={`revArrowGlow_${id}`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#A7F3D0" />
        </linearGradient>
      </defs>

      {/* Ground Shadow */}
      <ellipse cx="28" cy="50" rx="18" ry="3.5" fill={`url(#revShadow_${id})`} />

      {/* 3D Isometric Bar 1 (Left) */}
      <path d="M12 36 L20 31 L20 45 L12 48 Z" fill="#047857" />
      <path d="M20 31 L28 36 L28 48 L20 45 Z" fill={`url(#revBarFront_${id})`} />
      <path d="M12 36 L20 31 L28 36 L20 40 Z" fill={`url(#revBarTop_${id})`} opacity="0.9" />

      {/* 3D Isometric Bar 2 (Right/Taller) */}
      <path d="M28 24 L36 19 L36 43 L28 47 Z" fill="#065F46" />
      <path d="M36 19 L44 24 L44 47 L36 43 Z" fill={`url(#revBarFront_${id})`} />
      <path d="M28 24 L36 19 L44 24 L36 29 Z" fill={`url(#revBarTop_${id})`} />

      {/* Floating 3D Gold Coin with Growth Arrow */}
      <g transform="translate(18, 6)">
        {/* Coin Back Rim */}
        <ellipse cx="14" cy="14" rx="11" ry="6" fill="#B45309" />
        {/* Coin Cylinder Depth */}
        <path d="M3 14 L3 17 C3 20 25 20 25 17 L25 14 Z" fill="#D97706" />
        {/* Coin Top Face */}
        <ellipse cx="14" cy="13" rx="10" ry="5.5" fill={`url(#revCoinGold_${id})`} stroke="#FDE68A" strokeWidth="0.75" />
        {/* Dynamic 3D Green Arrow Out of Coin */}
        <path
          d="M10 16 L18 8 M18 8 H13 M18 8 V13"
          stroke="#065F46"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M10 16 L18 8 M18 8 H13 M18 8 V13"
          stroke={`url(#revArrowGlow_${id})`}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

/**
 * 2. 3D Total Orders Icon (Royal Blue Isometric Parcel / Shipping Package)
 */
export function Kpi3DOrders({ size = 42, className = '' }) {
  const id = React.useId().replace(/:/g, '_');

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`kpi-3d-icon ${className}`}
      style={{ filter: 'drop-shadow(0 6px 12px rgba(37, 99, 235, 0.28))', flexShrink: 0 }}
      role="img"
      aria-label="Orders"
    >
      <defs>
        <radialGradient id={`ordShadow_${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1E3A8A" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#1E3A8A" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={`boxTop_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>

        <linearGradient id={`boxLeft_${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>

        <linearGradient id={`boxRight_${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1D4ED8" />
          <stop offset="100%" stopColor="#172554" />
        </linearGradient>

        <linearGradient id={`boxTape_${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>

      {/* Ground Shadow */}
      <ellipse cx="28" cy="50" rx="19" ry="3.5" fill={`url(#ordShadow_${id})`} />

      {/* 3D Isometric Box Left Face */}
      <path d="M10 24 L28 34 L28 48 L10 38 Z" fill={`url(#boxLeft_${id})`} />

      {/* 3D Isometric Box Right Face */}
      <path d="M28 34 L46 24 L46 38 L28 48 Z" fill={`url(#boxRight_${id})`} />

      {/* 3D Isometric Box Top Face */}
      <path d="M28 12 L46 24 L28 34 L10 24 Z" fill={`url(#boxTop_${id})`} stroke="#BFDBFE" strokeWidth="0.8" />

      {/* Packaging Tape Center Strip */}
      <path d="M24 14.5 L32 19 L32 46 L24 41.5 Z" fill={`url(#boxTape_${id})`} opacity="0.9" />
      <path d="M22 21 L34 27.5 L34 30 L22 23.5 Z" fill="#FDE68A" opacity="0.6" />

      {/* Verified Delivery Stamp Badge on Front Flap */}
      <circle cx="21" cy="33" r="3.5" fill="#FFFFFF" opacity="0.85" />
      <path d="M19.5 33 L20.5 34.2 L22.5 32" stroke="#2563EB" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * 3. 3D Pending Orders Icon (Amber Gold Isometric Smart Stopwatch / Hourglass)
 */
export function Kpi3DPending({ size = 42, className = '' }) {
  const id = React.useId().replace(/:/g, '_');

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`kpi-3d-icon ${className}`}
      style={{ filter: 'drop-shadow(0 6px 12px rgba(245, 158, 11, 0.32))', flexShrink: 0 }}
      role="img"
      aria-label="Pending Orders"
    >
      <defs>
        <radialGradient id={`penShadow_${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#78350F" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#78350F" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={`penBezel_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="40%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>

        <radialGradient id={`penDial_${id}`} cx="45%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="80%" stopColor="#FEF3C7" />
          <stop offset="100%" stopColor="#FDE68A" />
        </radialGradient>

        <linearGradient id={`penButton_${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
      </defs>

      {/* Ground Shadow */}
      <ellipse cx="28" cy="50" rx="17" ry="3.5" fill={`url(#penShadow_${id})`} />

      {/* Top Stopwatch Push Button */}
      <rect x="25" y="6" width="6" height="5" rx="1.5" fill={`url(#penButton_${id})`} />
      <rect x="23" y="10" width="10" height="2" rx="1" fill="#D97706" />

      {/* 3D Clock Body Rim Extrusion (Side Depth) */}
      <circle cx="28" cy="30" r="18" fill="#78350F" />
      <circle cx="28" cy="28.5" r="18" fill="#92400E" />
      <circle cx="28" cy="27" r="18" fill={`url(#penBezel_${id})`} stroke="#FDE68A" strokeWidth="0.8" />

      {/* Inner Metallic Bevel */}
      <circle cx="28" cy="27" r="14.5" fill="#B45309" />

      {/* Clock Dial Face */}
      <circle cx="28" cy="26" r="13" fill={`url(#penDial_${id})`} />

      {/* Hour Markers */}
      <circle cx="28" cy="16" r="1" fill="#B45309" />
      <circle cx="38" cy="26" r="1" fill="#B45309" />
      <circle cx="28" cy="36" r="1" fill="#B45309" />
      <circle cx="18" cy="26" r="1" fill="#B45309" />

      {/* Clock Hands pointing at 10:10 */}
      <path d="M28 26 L23 21" stroke="#B45309" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M28 26 L34 23" stroke="#DC2626" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="28" cy="26" r="2.2" fill="#78350F" />
      <circle cx="28" cy="26" r="1" fill="#FEF08A" />
    </svg>
  );
}

/**
 * 4. 3D Listed Products Icon (Violet Purple Isometric Multi-Layer Stack / Catalog)
 */
export function Kpi3DProducts({ size = 42, className = '' }) {
  const id = React.useId().replace(/:/g, '_');

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`kpi-3d-icon ${className}`}
      style={{ filter: 'drop-shadow(0 6px 12px rgba(139, 92, 246, 0.28))', flexShrink: 0 }}
      role="img"
      aria-label="Listed Products"
    >
      <defs>
        <radialGradient id={`prodShadow_${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#4C1D95" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#4C1D95" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={`prodTop3_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#C4B5FD" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>

        <linearGradient id={`prodLeft_${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#5B21B6" />
        </linearGradient>

        <linearGradient id={`prodRight_${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6D28D9" />
          <stop offset="100%" stopColor="#4C1D95" />
        </linearGradient>
      </defs>

      {/* Ground Shadow */}
      <ellipse cx="28" cy="50" rx="18" ry="3.5" fill={`url(#prodShadow_${id})`} />

      {/* Bottom Layer 1 */}
      <path d="M12 36 L28 44 L44 36 L28 28 Z" fill="#6D28D9" />
      <path d="M12 36 L28 44 L28 47 L12 39 Z" fill={`url(#prodLeft_${id})`} />
      <path d="M28 44 L44 36 L44 39 L28 47 Z" fill={`url(#prodRight_${id})`} />

      {/* Middle Layer 2 */}
      <path d="M12 28 L28 36 L44 28 L28 20 Z" fill="#7C3AED" />
      <path d="M12 28 L28 36 L28 31 L12 23 Z" fill={`url(#prodLeft_${id})`} />
      <path d="M28 36 L44 28 L44 31 L28 39 Z" fill={`url(#prodRight_${id})`} />

      {/* Top Layer 3 (Highest Gloss & Detail) */}
      <path d="M12 18 L28 26 L28 30 L12 22 Z" fill={`url(#prodLeft_${id})`} />
      <path d="M28 26 L44 18 L44 22 L28 30 Z" fill={`url(#prodRight_${id})`} />
      <path d="M28 10 L44 18 L28 26 L12 18 Z" fill={`url(#prodTop3_${id})`} stroke="#DDD6FE" strokeWidth="0.8" />

      {/* Top Gloss Highlights */}
      <path d="M28 12 L38 17 L28 22 L18 17 Z" fill="#EDE9FE" opacity="0.45" />
      <circle cx="28" cy="18" r="2.5" fill="#FFFFFF" opacity="0.8" />
    </svg>
  );
}

/**
 * 5. 3D Megaphone Icon (for Billboard Carousel Ads Switcher)
 */
export function Kpi3DMegaphone({ size = 26, className = '' }) {
  const id = React.useId().replace(/:/g, '_');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`kpi-3d-icon ${className}`}
      style={{ filter: 'drop-shadow(0 4px 8px rgba(16, 185, 129, 0.35))', flexShrink: 0 }}
      role="img"
      aria-label="3D Megaphone"
    >
      <defs>
        <linearGradient id={`megaBody_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="40%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
        <linearGradient id={`megaBell_${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <linearGradient id={`megaAccent_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>
      {/* Soft Ground Shadow */}
      <ellipse cx="24" cy="42" rx="14" ry="3" fill="#064E3B" opacity="0.25" />
      {/* Handle */}
      <path d="M16 28 L14 38 C14 39 15 40 16 40 L19 40 C20 40 21 39 21 38 L20 28 Z" fill="#065F46" />
      {/* Cone Body */}
      <path d="M12 20 L26 13 L26 31 L12 24 Z" fill={`url(#megaBody_${id})`} />
      {/* Bell Lip */}
      <path d="M26 13 C26 13 36 7 38 7 C40 7 41 9 41 12 L41 32 C41 35 40 37 38 37 C36 37 26 31 26 31 Z" fill={`url(#megaBell_${id})`} />
      {/* Oval Front Opening */}
      <ellipse cx="40" cy="22" rx="3" ry="12" fill="#047857" stroke="#A7F3D0" strokeWidth="1" />
      {/* Metallic Back Cap */}
      <ellipse cx="12" cy="22" rx="3.5" ry="4" fill={`url(#megaAccent_${id})`} />
      {/* Sound Waves */}
      <path d="M43 16 C45 18 46 20 46 22 C46 24 45 26 43 28" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * 6. 3D Product Packs Box Icon (for Product Listing Packs Switcher)
 */
export function Kpi3DBoxPacks({ size = 26, className = '' }) {
  const id = React.useId().replace(/:/g, '_');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`kpi-3d-icon ${className}`}
      style={{ filter: 'drop-shadow(0 4px 8px rgba(59, 130, 246, 0.35))', flexShrink: 0 }}
      role="img"
      aria-label="3D Packs"
    >
      <defs>
        <linearGradient id={`packTop_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
        <linearGradient id={`packLeft_${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1E40AF" />
        </linearGradient>
        <linearGradient id={`packRight_${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1D4ED8" />
          <stop offset="100%" stopColor="#172554" />
        </linearGradient>
        <linearGradient id={`packTape_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>
      {/* Ground Shadow */}
      <ellipse cx="24" cy="42" rx="14" ry="3" fill="#1E3A8A" opacity="0.25" />
      {/* Box Faces */}
      <path d="M24 8 L39 16 L24 24 L9 16 Z" fill={`url(#packTop_${id})`} />
      <path d="M9 16 L24 24 L24 38 L9 30 Z" fill={`url(#packLeft_${id})`} />
      <path d="M24 24 L39 16 L39 30 L24 38 Z" fill={`url(#packRight_${id})`} />
      {/* Golden Packing Tape */}
      <path d="M20 10 L28 14 L28 36 L20 32 Z" fill={`url(#packTape_${id})`} opacity="0.9" />
      {/* Specular Edge Highlights */}
      <path d="M9 16 L24 24 L39 16" stroke="#BFDBFE" strokeWidth="1" strokeLinecap="round" />
      <path d="M24 24 L24 38" stroke="#60A5FA" strokeWidth="1" />
    </svg>
  );
}

/**
 * 7. 3D Royal Crown Icon (for Mega VIP Combo Switcher)
 */
export function Kpi3DCrownCombo({ size = 26, className = '' }) {
  const id = React.useId().replace(/:/g, '_');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`kpi-3d-icon ${className}`}
      style={{ filter: 'drop-shadow(0 4px 10px rgba(245, 158, 11, 0.45))', flexShrink: 0 }}
      role="img"
      aria-label="3D Royal Crown"
    >
      <defs>
        <linearGradient id={`crownGold_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="35%" stopColor="#F59E0B" />
          <stop offset="70%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
        <radialGradient id={`rubyGlow_${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="70%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#991B1B" />
        </radialGradient>
      </defs>
      {/* Ground Shadow */}
      <ellipse cx="24" cy="42" rx="14" ry="3" fill="#78350F" opacity="0.3" />
      {/* Crown Base Rim */}
      <path d="M10 32 C10 30 14 29 24 29 C34 29 38 30 38 32 C38 34 34 36 24 36 C14 36 10 34 10 32 Z" fill="#B45309" />
      {/* Crown Body with Spikes */}
      <path
        d="M11 31 L11 18 L18 24 L24 10 L30 24 L37 18 L37 31 C37 34 32 36 24 36 C16 36 11 34 11 31 Z"
        fill={`url(#crownGold_${id})`}
        stroke="#FDE68A"
        strokeWidth="0.8"
      />
      {/* Jewels on Tips */}
      <circle cx="11" cy="18" r="2.2" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="0.5" />
      <circle cx="24" cy="10" r="3" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="0.5" />
      <circle cx="37" cy="18" r="2.2" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="0.5" />
      {/* Central Ruby Gem */}
      <circle cx="24" cy="27" r="3.2" fill={`url(#rubyGlow_${id})`} stroke="#FEE2E2" strokeWidth="0.6" />
      {/* Side Sapphires */}
      <circle cx="17" cy="28" r="2" fill="#3B82F6" />
      <circle cx="31" cy="28" r="2" fill="#3B82F6" />
      {/* Sparkle Glow */}
      <path d="M24 16 L24 20 M22 18 L26 18" stroke="#FEF08A" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}
