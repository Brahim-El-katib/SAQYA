// ==========================================================================
// SAQYA — Bespoke 3D Vector Icons for Admin Dashboards
// High-fidelity tactile 3D vector graphics with gradients, depth, and glow
// ==========================================================================

import React from 'react';

/**
 * 3D Users / Farmers Vault Icon
 */
export function Users3DIcon({ size = 52, className = '' }) {
  const id = React.useId().replace(/:/g, '_');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`kpi-3d-art ${className}`}
    >
      <defs>
        <radialGradient id={`u3dAura_${id}`} cx="40" cy="40" r="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`u3dGrad1_${id}`} x1="24" y1="20" x2="56" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
        <linearGradient id={`u3dHead_${id}`} x1="32" y1="16" x2="48" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7DD3FC" />
          <stop offset="100%" stopColor="#0369A1" />
        </linearGradient>
      </defs>
      <circle cx="40" cy="40" r="36" fill={`url(#u3dAura_${id})`} />
      <ellipse cx="40" cy="64" rx="20" ry="5" fill="#0369A1" opacity="0.25" />
      {/* Center Figure Head */}
      <circle cx="40" cy="27" r="9.5" fill={`url(#u3dHead_${id})`} stroke="#FFFFFF" strokeWidth="1.6" />
      <circle cx="38" cy="24" r="2.2" fill="#FFFFFF" opacity="0.65" />
      {/* Center Figure Body */}
      <path
        d="M25 58 C25 45 31 39 40 39 C49 39 55 45 55 58"
        fill={`url(#u3dGrad1_${id})`}
        stroke="#0284C7"
        strokeWidth="1.6"
      />
      {/* Left Back Figure */}
      <circle cx="24" cy="30" r="6.5" fill="#0284C7" opacity="0.75" />
      <path d="M14 56 C14 47 18 43 25 43" stroke="#0284C7" strokeWidth="3.2" strokeLinecap="round" opacity="0.7" />
      {/* Right Back Figure */}
      <circle cx="56" cy="30" r="6.5" fill="#0284C7" opacity="0.75" />
      <path d="M66 56 C66 47 62 43 55 43" stroke="#0284C7" strokeWidth="3.2" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

/**
 * 3D Pending Clock / Chrono Icon
 */
export function PendingClock3DIcon({ size = 52, className = '' }) {
  const id = React.useId().replace(/:/g, '_');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`kpi-3d-art ${className}`}
    >
      <defs>
        <radialGradient id={`clkAura_${id}`} cx="40" cy="40" r="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`clkBody_${id}`} x1="20" y1="16" x2="60" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="45%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id={`clkFace_${id}`} x1="26" y1="22" x2="54" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
      </defs>
      <circle cx="40" cy="40" r="36" fill={`url(#clkAura_${id})`} />
      <ellipse cx="40" cy="65" rx="18" ry="4.5" fill="#B45309" opacity="0.3" />
      {/* Outer Golden Case */}
      <circle cx="40" cy="40" r="24" fill={`url(#clkBody_${id})`} stroke="#FDE68A" strokeWidth="1.5" />
      {/* Inner Dial Face */}
      <circle cx="40" cy="40" r="18" fill={`url(#clkFace_${id})`} stroke="#F59E0B" strokeWidth="1" />
      {/* Clock Tick Marks */}
      <circle cx="40" cy="25" r="1.5" fill="#B45309" />
      <circle cx="55" cy="40" r="1.5" fill="#B45309" />
      <circle cx="40" cy="55" r="1.5" fill="#B45309" />
      <circle cx="25" cy="40" r="1.5" fill="#B45309" />
      {/* 3D Clock Hands */}
      <path d="M40 40 L40 28" stroke="#78350F" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M40 40 L49 44" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="40" cy="40" r="2.8" fill="#78350F" />
      {/* Top Stopwatch Push Button */}
      <rect x="36" y="11" width="8" height="5" rx="2" fill="#F59E0B" stroke="#FDE68A" strokeWidth="1" />
    </svg>
  );
}

/**
 * 3D Approved Shield Icon
 */
export function ApprovedShield3DIcon({ size = 52, className = '' }) {
  const id = React.useId().replace(/:/g, '_');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`kpi-3d-art ${className}`}
    >
      <defs>
        <radialGradient id={`shdAura_${id}`} cx="40" cy="40" r="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`shdBody_${id}`} x1="20" y1="16" x2="60" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="50%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
      </defs>
      <circle cx="40" cy="40" r="36" fill={`url(#shdAura_${id})`} />
      <ellipse cx="40" cy="66" rx="16" ry="4.5" fill="#047857" opacity="0.3" />
      {/* 3D Shield Path */}
      <path
        d="M40 16 L58 24 C58 42 48 56 40 62 C32 56 22 42 22 24 Z"
        fill={`url(#shdBody_${id})`}
        stroke="#A7F3D0"
        strokeWidth="1.8"
      />
      {/* Inner Glow Border */}
      <path
        d="M40 21 L53 27 C53 40 45 51 40 56 C35 51 27 40 27 27 Z"
        fill="#059669"
        opacity="0.35"
      />
      {/* Crisp White Checkmark */}
      <path
        d="M32 38 L37 43 L48 31"
        stroke="#FFFFFF"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * 3D Land & Farm Telemetry Icon
 */
export function LandArea3DIcon({ size = 52, className = '' }) {
  const id = React.useId().replace(/:/g, '_');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`kpi-3d-art ${className}`}
    >
      <defs>
        <radialGradient id={`landAura_${id}`} cx="40" cy="40" r="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#059669" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#059669" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`landTop_${id}`} x1="16" y1="28" x2="64" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="50%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
        <linearGradient id={`landSide_${id}`} x1="16" y1="48" x2="40" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#78350F" />
          <stop offset="100%" stopColor="#451A03" />
        </linearGradient>
        <linearGradient id={`landSide2_${id}`} x1="40" y1="48" x2="64" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#92400E" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
      </defs>
      <circle cx="40" cy="40" r="36" fill={`url(#landAura_${id})`} />
      <ellipse cx="40" cy="66" rx="22" ry="5" fill="#451A03" opacity="0.3" />
      {/* 3D Isometric Soil Base */}
      <path d="M16 46 L40 58 L40 66 L16 54 Z" fill={`url(#landSide_${id})`} />
      <path d="M40 58 L64 46 L64 54 L40 66 Z" fill={`url(#landSide2_${id})`} />
      {/* Top Green Isometric Grass Plane */}
      <path d="M40 26 L64 38 L40 50 L16 38 Z" fill={`url(#landTop_${id})`} stroke="#A7F3D0" strokeWidth="1.2" />
      {/* Furrow / Crop Rows */}
      <path d="M28 35 L46 44" stroke="#047857" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
      <path d="M34 32 L52 41" stroke="#047857" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
      {/* 3D Pin Target */}
      <circle cx="40" cy="33" r="5" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1.5" />
      <circle cx="40" cy="33" r="1.8" fill="#FFFFFF" />
    </svg>
  );
}

/**
 * 3D Storefront Marketplace Icon
 */
export function Store3DIcon({ size = 52, className = '' }) {
  const id = React.useId().replace(/:/g, '_');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`kpi-3d-art ${className}`}
    >
      <defs>
        <radialGradient id={`strAura_${id}`} cx="40" cy="40" r="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`strAwning1_${id}`} x1="20" y1="20" x2="60" y2="35" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
        <linearGradient id={`strAwning2_${id}`} x1="20" y1="20" x2="60" y2="35" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F1F5F9" />
        </linearGradient>
      </defs>
      <circle cx="40" cy="40" r="36" fill={`url(#strAura_${id})`} />
      <ellipse cx="40" cy="65" rx="20" ry="5" fill="#047857" opacity="0.25" />
      {/* Store Building Base */}
      <rect x="22" y="34" width="36" height="26" rx="3" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
      {/* Store Entrance Door */}
      <rect x="34" y="44" width="12" height="16" rx="2" fill="#047857" />
      <circle cx="43" cy="52" r="1" fill="#FCD34D" />
      {/* Store Windows */}
      <rect x="25" y="42" width="6" height="8" rx="1.5" fill="#E0F2FE" stroke="#0284C7" strokeWidth="0.8" />
      <rect x="49" y="42" width="6" height="8" rx="1.5" fill="#E0F2FE" stroke="#0284C7" strokeWidth="0.8" />
      {/* 3D Striped Awning Roof */}
      <path d="M18 25 L62 25 L58 35 L22 35 Z" fill={`url(#strAwning1_${id})`} />
      <path d="M25 25 L32 25 L30 35 L24 35 Z" fill={`url(#strAwning2_${id})`} />
      <path d="M39 25 L46 25 L44 35 L38 35 Z" fill={`url(#strAwning2_${id})`} />
      <path d="M53 25 L60 25 L57 35 L51 35 Z" fill={`url(#strAwning2_${id})`} />
    </svg>
  );
}

/**
 * 3D Harvest Products & Catalog Cube Icon
 */
export function Products3DIcon({ size = 52, className = '' }) {
  const id = React.useId().replace(/:/g, '_');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`kpi-3d-art ${className}`}
    >
      <defs>
        <radialGradient id={`prdAura_${id}`} cx="40" cy="40" r="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`boxTop_${id}`} x1="16" y1="20" x2="64" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient id={`boxLeft_${id}`} x1="16" y1="35" x2="40" y2="65" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id={`boxRight_${id}`} x1="40" y1="35" x2="64" y2="65" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B45309" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
      </defs>
      <circle cx="40" cy="40" r="36" fill={`url(#prdAura_${id})`} />
      <ellipse cx="40" cy="65" rx="18" ry="4.5" fill="#78350F" opacity="0.3" />
      {/* 3D Isometric Crate */}
      <path d="M40 20 L62 31 L40 42 L18 31 Z" fill={`url(#boxTop_${id})`} stroke="#FEF3C7" strokeWidth="1" />
      <path d="M18 31 L40 42 L40 60 L18 49 Z" fill={`url(#boxLeft_${id})`} stroke="#FEF3C7" strokeWidth="0.8" />
      <path d="M40 42 L62 31 L62 49 L40 60 Z" fill={`url(#boxRight_${id})`} stroke="#FEF3C7" strokeWidth="0.8" />
      {/* Sprouting Green Plant On Top */}
      <path d="M36 24 C34 18 38 15 41 17 C41 21 38 23 36 24 Z" fill="#10B981" />
      <path d="M42 22 C46 17 50 19 48 23 C45 25 43 23 42 22 Z" fill="#34D399" />
    </svg>
  );
}

/**
 * 3D Revenue Vault & Sales Icon
 */
export function RevenueVault3DIcon({ size = 52, className = '' }) {
  const id = React.useId().replace(/:/g, '_');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`kpi-3d-art ${className}`}
    >
      <defs>
        <radialGradient id={`revAura_${id}`} cx="40" cy="40" r="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6366F1" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`vaultBody_${id}`} x1="18" y1="18" x2="62" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#818CF8" />
          <stop offset="50%" stopColor="#4F46E5" />
          <stop offset="100%" stopColor="#312E81" />
        </linearGradient>
      </defs>
      <circle cx="40" cy="40" r="36" fill={`url(#revAura_${id})`} />
      <ellipse cx="40" cy="65" rx="19" ry="5" fill="#312E81" opacity="0.35" />
      {/* 3D Safe Vault Body */}
      <rect x="20" y="20" width="40" height="40" rx="8" fill={`url(#vaultBody_${id})`} stroke="#C7D2FE" strokeWidth="2" />
      {/* Vault Wheel Outer Circle */}
      <circle cx="40" cy="40" r="12" fill="#312E81" stroke="#FDE68A" strokeWidth="2.5" />
      {/* Vault Wheel Hub & Spokes */}
      <circle cx="40" cy="40" r="4.5" fill="#F59E0B" />
      <line x1="40" y1="28" x2="40" y2="52" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" />
      <line x1="28" y1="40" x2="52" y2="40" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" />
      {/* Corner Rivets */}
      <circle cx="26" cy="26" r="1.5" fill="#C7D2FE" />
      <circle cx="54" cy="26" r="1.5" fill="#C7D2FE" />
      <circle cx="26" cy="54" r="1.5" fill="#C7D2FE" />
      <circle cx="54" cy="54" r="1.5" fill="#C7D2FE" />
    </svg>
  );
}

/**
 * 3D Sponsored Megaphone / Ads Icon
 */
export function AdsMegaphone3DIcon({ size = 52, className = '' }) {
  const id = React.useId().replace(/:/g, '_');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`kpi-3d-art ${className}`}
    >
      <defs>
        <radialGradient id={`adsAura_${id}`} cx="40" cy="40" r="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EA580C" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`mgCone_${id}`} x1="25" y1="25" x2="58" y2="55" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB923C" />
          <stop offset="60%" stopColor="#EA580C" />
          <stop offset="100%" stopColor="#9A3412" />
        </linearGradient>
      </defs>
      <circle cx="40" cy="40" r="36" fill={`url(#adsAura_${id})`} />
      <ellipse cx="38" cy="65" rx="16" ry="4.5" fill="#9A3412" opacity="0.3" />
      {/* Megaphone Cone */}
      <path d="M26 34 L48 24 L52 50 L26 44 Z" fill={`url(#mgCone_${id})`} stroke="#FED7AA" strokeWidth="1.2" />
      {/* Front Bell Rim */}
      <ellipse cx="50" cy="37" rx="3.5" ry="13" fill="#C2410C" stroke="#FED7AA" strokeWidth="1.5" />
      {/* Sound Waves */}
      <path d="M58 29 C61 33 61 41 58 45" stroke="#F97316" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M64 24 C69 31 69 43 64 50" stroke="#FDBA74" strokeWidth="2.2" strokeLinecap="round" />
      {/* Handle */}
      <path d="M30 42 L25 56 L31 58 L35 43 Z" fill="#9A3412" />
      {/* Back Cap */}
      <ellipse cx="26" cy="39" rx="2" ry="5" fill="#FED7AA" />
    </svg>
  );
}

/**
 * 3D Security Shield Admin Badge Icon (Bespoke 3D Artwork for Admin Card Header)
 */
export function AdminBadge3DIcon({ size = 52, className = '' }) {
  const id = React.useId().replace(/:/g, '_');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`admin-3d-badge-art ${className}`}
    >
      <defs>
        <radialGradient id={`admShdAura_${id}`} cx="40" cy="40" r="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" stopOpacity="0.35" />
          <stop offset="60%" stopColor="#0EA5E9" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`admShdBody_${id}`} x1="18" y1="14" x2="62" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="40%" stopColor="#059669" />
          <stop offset="100%" stopColor="#064E3B" />
        </linearGradient>
        <linearGradient id={`admCore_${id}`} x1="30" y1="24" x2="50" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A7F3D0" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
      </defs>
      <circle cx="40" cy="40" r="36" fill={`url(#admShdAura_${id})`} />
      <ellipse cx="40" cy="67" rx="18" ry="4.5" fill="#064E3B" opacity="0.35" />
      {/* 3D Master Shield Outer Rim */}
      <path
        d="M40 14 L62 23 C62 45 50 60 40 66 C30 60 18 45 18 23 Z"
        fill={`url(#admShdBody_${id})`}
        stroke="#A7F3D0"
        strokeWidth="2"
      />
      {/* Inner Bevel Shield */}
      <path
        d="M40 19 L57 26 C57 43 47 55 40 60 C33 55 23 43 23 26 Z"
        fill="#047857"
        opacity="0.45"
      />
      {/* 3D Core Star of Excellence */}
      <path
        d="M40 26 L43 35 L52 35 L45 41 L47 50 L40 45 L33 50 L35 41 L28 35 L37 35 Z"
        fill={`url(#admCore_${id})`}
        stroke="#FFFFFF"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default {
  Users3DIcon,
  PendingClock3DIcon,
  ApprovedShield3DIcon,
  LandArea3DIcon,
  Store3DIcon,
  Products3DIcon,
  RevenueVault3DIcon,
  AdsMegaphone3DIcon,
  AdminBadge3DIcon,
};
