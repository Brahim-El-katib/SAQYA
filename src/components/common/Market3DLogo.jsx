// ==========================================================================
// SAQYA MARKET — Professional 3D Tactile Logo Component
// High-fidelity vector 3D market pavilion with agricultural emerald & gold accents
// ==========================================================================

import React from 'react';

export default function Market3DLogo({ size = 38, className = '' }) {
  const id = React.useId().replace(/:/g, '_');

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`market-3d-logo ${className}`}
      style={{ filter: 'drop-shadow(0 4px 10px rgba(5, 150, 105, 0.22))', flexShrink: 0 }}
      role="img"
      aria-label="SAQYA Market Logo"
    >
      <defs>
        {/* Soft Ground Shadow */}
        <radialGradient id={`mktShadow_${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#064E3B" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#064E3B" stopOpacity="0" />
        </radialGradient>

        {/* 3D Stall Roof Canopy Emerald Gradient */}
        <linearGradient id={`canopyGreen_${id}`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="35%" stopColor="#10B981" />
          <stop offset="80%" stopColor="#059669" />
          <stop offset="100%" stopColor="#065F46" />
        </linearGradient>

        {/* 3D Stall Roof Canopy Solar Gold Stripe */}
        <linearGradient id={`canopyGold_${id}`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="40%" stopColor="#F59E0B" />
          <stop offset="85%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>

        {/* Pure White Gloss Stripe */}
        <linearGradient id={`canopyWhite_${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="70%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>

        {/* Store Body Base Ceramic Gradient */}
        <linearGradient id={`storeBase_${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="40%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#E2E8F0" />
        </linearGradient>

        {/* Counter Top Wood/Gold Trim */}
        <linearGradient id={`counterGold_${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#D97706" />
          <stop offset="50%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>

        {/* Center Emerald Water-Sprout Emblem */}
        <radialGradient id={`emblemGlow_${id}`} cx="40%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="50%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#047857" />
        </radialGradient>

        {/* Depth Drop Shadow Filter */}
        <filter id={`roofShadow_${id}`} x="-15%" y="-15%" width="130%" height="140%">
          <feDropShadow dx="0" dy="3.5" stdDeviation="2.5" floodColor="#044E36" floodOpacity="0.35" />
        </filter>
      </defs>

      {/* 1. Cast Ground Shadow */}
      <ellipse cx="28" cy="51" rx="20" ry="3.5" fill={`url(#mktShadow_${id})`} />

      {/* 2. Store Body / Architecture */}
      <g filter={`url(#roofShadow_${id})`}>
        {/* Main Pavilion Back & Side Walls */}
        <rect x="11" y="23" width="34" height="24" rx="4" fill={`url(#storeBase_${id})`} stroke="#CBD5E1" strokeWidth="0.8" />

        {/* Store Window / Display Opening (Deep Emerald Night) */}
        <rect x="15" y="27" width="26" height="15" rx="3" fill="#0F172A" />

        {/* Store Interior Shelves with Golden Produce Silhouettes */}
        <rect x="17" y="32" width="22" height="1.5" rx="0.75" fill="#334155" />
        <circle cx="20" cy="30" r="1.8" fill="#F59E0B" opacity="0.9" />
        <circle cx="24" cy="29.5" r="2.2" fill="#10B981" opacity="0.9" />
        <circle cx="28.5" cy="30" r="1.8" fill="#EF4444" opacity="0.85" />
        <circle cx="32.5" cy="29.5" r="2" fill="#F59E0B" opacity="0.9" />
        <circle cx="36" cy="30" r="1.6" fill="#10B981" opacity="0.9" />

        {/* Storefront Counter Bar */}
        <rect x="13" y="37" width="30" height="3" rx="1.5" fill={`url(#counterGold_${id})`} />

        {/* Central Brand Shield Badge on Counter */}
        <circle cx="28" cy="42" r="3.2" fill={`url(#emblemGlow_${id})`} stroke="#FFFFFF" strokeWidth="0.8" />
        <path d="M28 40 C28 40 26.5 42 26.5 42.8 C26.5 43.6 27.2 44.2 28 44.2 C28.8 44.2 29.5 43.6 29.5 42.8 C29.5 42 28 40 28 40 Z" fill="#FFFFFF" />

        {/* Left & Right Support Pillars */}
        <rect x="11.5" y="19" width="3" height="19" rx="1.5" fill="#94A3B8" />
        <rect x="41.5" y="19" width="3" height="19" rx="1.5" fill="#94A3B8" />

        {/* 3. Volumetric 3D Canopy Awning (Roof) */}
        {/* Canopy Back/Shadow Arc */}
        <path d="M7 19 L49 19 L46 22 L10 22 Z" fill="#064E3B" opacity="0.5" />

        {/* Scalloped Stripes */}
        {/* Stripe 1 (Green) */}
        <path d="M7 8 L14 8 L13 22 C13 23.5 9 23.5 8 22 L7 8 Z" fill={`url(#canopyGreen_${id})`} />
        {/* Stripe 2 (White) */}
        <path d="M14 8 L21 8 L20.5 22 C20.5 23.5 15.5 23.5 14.5 22 L14 8 Z" fill={`url(#canopyWhite_${id})`} />
        {/* Stripe 3 (Green) */}
        <path d="M21 8 L28 8 L28 22 C28 23.5 23 23.5 22 22 L21 8 Z" fill={`url(#canopyGreen_${id})`} />
        {/* Stripe 4 (Gold Center Accent) */}
        <path d="M28 8 L35 8 L34 22 C34 23.5 29 23.5 28 22 L28 8 Z" fill={`url(#canopyGold_${id})`} />
        {/* Stripe 5 (White) */}
        <path d="M35 8 L42 8 L41.5 22 C41.5 23.5 36.5 23.5 35.5 22 L35 8 Z" fill={`url(#canopyWhite_${id})`} />
        {/* Stripe 6 (Green) */}
        <path d="M42 8 L49 8 L49 22 C48 23.5 44 23.5 43 22 L42 8 Z" fill={`url(#canopyGreen_${id})`} />

        {/* Awning Top Ridged Highlight Line */}
        <path d="M7 8.5 C15 7.5 41 7.5 49 8.5" stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" opacity="0.8" />

        {/* Front Scallop Trim Highlight */}
        <path d="M8 22 C11 23.5 17 23.5 20 22 C23 23.5 29 23.5 32 22 C35 23.5 41 23.5 44 22 C46 23.5 48 23 49 22" stroke="#FFFFFF" strokeWidth="0.8" strokeLinecap="round" opacity="0.5" />
      </g>
    </svg>
  );
}
