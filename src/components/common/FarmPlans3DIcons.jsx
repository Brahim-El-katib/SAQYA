// ==========================================================================
// SAQYA App 1 — 3D Tactile Isometric Icons for Smart Farm Plans & Robots
// Handcrafted vector 3D assets with rich lighting, glossy reflections,
// specular highlights, and soft ground shadows.
// Theme-safe (Light & Dark), Zero external font dependencies, Pure SVG.
// ==========================================================================

import React from 'react';

/**
 * 1. 3D DIY Robot Kit Icon (Isometric Ag-Robot Chassis with Soil Probe & Assembly Toolkit)
 */
export function Icon3DDiyRobot({ size = 72, className = '' }) {
  const id = React.useId().replace(/:/g, '_');

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`farm-3d-plan-icon ${className}`}
      style={{ filter: 'drop-shadow(0 8px 16px rgba(16, 185, 129, 0.28))', flexShrink: 0 }}
      role="img"
      aria-label="3D DIY Robot Kit"
    >
      <defs>
        <radialGradient id={`diyGlow_${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#10B981" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`diyFloor_${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#064E3B" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#064E3B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`chassisTop_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="50%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
        <linearGradient id={`chassisLeft_${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#059669" />
          <stop offset="100%" stopColor="#064E3B" />
        </linearGradient>
        <linearGradient id={`chassisRight_${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
        <linearGradient id={`wheelFront_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
        <linearGradient id={`wrenchGold_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>

      {/* Aura Glow */}
      <circle cx="40" cy="40" r="36" fill={`url(#diyGlow_${id})`} />
      {/* Ground Shadow */}
      <ellipse cx="40" cy="67" rx="26" ry="6.5" fill={`url(#diyFloor_${id})`} />

      {/* 3D All-Terrain Wheels */}
      {/* Left Back Wheel */}
      <ellipse cx="20" cy="54" rx="7" ry="11" fill="url(#wheelFront_${id})" />
      <ellipse cx="20" cy="54" rx="4" ry="7" fill="#334155" />
      {/* Right Back Wheel */}
      <ellipse cx="60" cy="54" rx="7" ry="11" fill="url(#wheelFront_${id})" />
      <ellipse cx="60" cy="54" rx="4" ry="7" fill="#334155" />

      {/* Robot 3D Isometric Body */}
      {/* Top Face */}
      <path d="M40 22 L62 33 L40 44 L18 33 Z" fill={`url(#chassisTop_${id})`} stroke="#A7F3D0" strokeWidth="0.8" />
      {/* Left Side */}
      <path d="M18 33 L40 44 L40 58 L18 47 Z" fill={`url(#chassisLeft_${id})`} />
      {/* Right Side */}
      <path d="M40 44 L62 33 L62 47 L40 58 Z" fill={`url(#chassisRight_${id})`} />

      {/* Front Optical Sensor Screen */}
      <path d="M24 40 L36 46 L36 51 L24 45 Z" fill="#022C22" />
      <circle cx="28" cy="44" r="1.5" fill="#34D399" />
      <circle cx="32" cy="46" r="1.5" fill="#6EE7B7" />

      {/* Solar Panel Texture on Top Face */}
      <path d="M30 28 L40 33 L50 28 L40 23 Z" fill="#047857" opacity="0.6" stroke="#A7F3D0" strokeWidth="0.5" />
      <line x1="40" y1="23" x2="40" y2="33" stroke="#6EE7B7" strokeWidth="0.6" />
      <line x1="35" y1="25.5" x2="45" y2="30.5" stroke="#6EE7B7" strokeWidth="0.6" />

      {/* 3D Antenna with Beacon Pulse */}
      <line x1="40" y1="22" x2="40" y2="12" stroke="#10B981" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="40" cy="11" r="3.5" fill="#34D399" stroke="#ECFDF5" strokeWidth="1" />
      <circle cx="40" cy="11" r="6" stroke="#34D399" strokeWidth="0.75" strokeDasharray="2 2" opacity="0.8" />

      {/* Soil Moisture Probe extending down into earth */}
      <path d="M40 58 L40 68" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
      <polygon points="37,68 43,68 40,73" fill="#D97706" />

      {/* Floating DIY Golden Wrench Tool (symbolizing self-install kit) */}
      <g transform="translate(46, 38) rotate(15)">
        <ellipse cx="10" cy="10" rx="9" ry="3.5" fill="#78350F" opacity="0.3" />
        <path
          d="M8 4 L14 4 L12 9 L15 15 L12 17 L7 11 L3 12 L3 7 L7 7 Z"
          fill={`url(#wrenchGold_${id})`}
          stroke="#FEF3C7"
          strokeWidth="0.75"
        />
        <circle cx="6" cy="6" r="1.5" fill="#92400E" />
      </g>
    </svg>
  );
}

/**
 * 2. 3D Pro Pack Robot Icon (Calibrated Hardware, Field Technician Shield & Golden Ribbon)
 */
export function Icon3DProRobotTech({ size = 72, className = '' }) {
  const id = React.useId().replace(/:/g, '_');

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`farm-3d-plan-icon ${className}`}
      style={{ filter: 'drop-shadow(0 8px 18px rgba(37, 99, 235, 0.32))', flexShrink: 0 }}
      role="img"
      aria-label="3D Pro Pack Robot & Field Technician"
    >
      <defs>
        <radialGradient id={`proGlow_${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`proFloor_${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1E3A8A" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#1E3A8A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`shieldBlue_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="40%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
        <linearGradient id={`robotProBody_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="50%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1E40AF" />
        </linearGradient>
        <linearGradient id={`goldBadge_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>

      {/* Aura Glow */}
      <circle cx="40" cy="40" r="36" fill={`url(#proGlow_${id})`} />
      {/* Ground Shadow */}
      <ellipse cx="40" cy="68" rx="26" ry="6" fill={`url(#proFloor_${id})`} />

      {/* Technician Precision Radar Calibration Rings */}
      <ellipse cx="40" cy="62" rx="30" ry="8" stroke="#60A5FA" strokeWidth="1" strokeDasharray="3 3" opacity="0.45" />
      <ellipse cx="40" cy="62" rx="20" ry="5.5" stroke="#93C5FD" strokeWidth="1" opacity="0.6" />

      {/* 3D Calibrated Robot Chassis */}
      <path d="M40 25 L60 35 L40 45 L20 35 Z" fill={`url(#robotProBody_${id})`} stroke="#DBEAFE" strokeWidth="0.8" />
      <path d="M20 35 L40 45 L40 57 L20 47 Z" fill="#1E40AF" />
      <path d="M40 45 L60 35 L60 47 L40 57 Z" fill="#1D4ED8" />

      {/* High-Precision Field Calibration Screen */}
      <path d="M40 46 L54 39 L54 44 L40 51 Z" fill="#0F172A" />
      <circle cx="45" cy="46" r="1.5" fill="#38BDF8" />
      <circle cx="49" cy="44" r="1.5" fill="#60A5FA" />

      {/* Large 3D Technician Certification Shield Overlay */}
      <g transform="translate(18, 12)">
        <path
          d="M22 6 L38 12 V28 C38 39 30 47 22 51 C14 47 6 39 6 28 V12 Z"
          fill={`url(#shieldBlue_${id})`}
          stroke="#EFF6FF"
          strokeWidth="1.6"
        />
        {/* Inner Golden Border */}
        <path
          d="M22 10 L34 15 V27 C34 35 28 41 22 45 C16 41 10 35 10 27 V15 Z"
          fill="none"
          stroke={`url(#goldBadge_${id})`}
          strokeWidth="1.2"
          opacity="0.9"
        />
        {/* 3D Specular Highlight */}
        <path d="M12 16 L22 12 V43 C17 39 12 33 12 26 Z" fill="#FFFFFF" opacity="0.18" />

        {/* Golden Technician Wrench & Calibration Checkmark */}
        <path
          d="M15 28 L20 33 L30 20"
          stroke="#FFFFFF"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="22" cy="17" r="3" fill={`url(#goldBadge_${id})`} stroke="#FFFFFF" strokeWidth="0.8" />
      </g>
    </svg>
  );
}

/**
 * 3. 3D Basic Plan Icon (3D Tablet/Smartphone showing Parcel Map, Moisture Droplet & Weather Sun)
 */
export function Icon3DBasicApp({ size = 72, className = '' }) {
  const id = React.useId().replace(/:/g, '_');

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`farm-3d-plan-icon ${className}`}
      style={{ filter: 'drop-shadow(0 8px 18px rgba(16, 185, 129, 0.3))', flexShrink: 0 }}
      role="img"
      aria-label="3D Basic App Plan"
    >
      <defs>
        <radialGradient id={`appGlow_${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#10B981" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`appFloor_${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#064E3B" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#064E3B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`tabletBody_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="50%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id={`screenMap_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#065F46" />
          <stop offset="50%" stopColor="#047857" />
          <stop offset="100%" stopColor="#064E3B" />
        </linearGradient>
        <linearGradient id={`dropWater_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#67E8F9" />
          <stop offset="50%" stopColor="#06B6D4" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
        <linearGradient id={`sunGold_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>

      {/* Aura Glow */}
      <circle cx="40" cy="40" r="36" fill={`url(#appGlow_${id})`} />
      {/* Ground Shadow */}
      <ellipse cx="40" cy="68" rx="25" ry="6" fill={`url(#appFloor_${id})`} />

      {/* 3D Isometric Tablet Device */}
      {/* Bezel Thickness Depth */}
      <path d="M16 26 L54 13 L68 47 L30 60 Z" fill="#0F172A" />
      <path d="M16 26 L30 60 L30 64 L16 30 Z" fill="#020617" />
      <path d="M30 60 L68 47 L68 51 L30 64 Z" fill="#1E293B" />

      {/* Tablet Glass Screen Surface */}
      <path d="M20 28 L52 17 L64 47 L32 58 Z" fill={`url(#screenMap_${id})`} stroke="#34D399" strokeWidth="0.8" />

      {/* Agricultural Parcel Grid Contours on Screen */}
      <path d="M26 34 L38 30 L42 41 L30 45 Z" fill="#10B981" opacity="0.45" stroke="#A7F3D0" strokeWidth="0.6" />
      <path d="M38 30 L48 27 L52 38 L42 41 Z" fill="#34D399" opacity="0.55" stroke="#A7F3D0" strokeWidth="0.6" />
      <path d="M30 45 L42 41 L46 52 L34 56 Z" fill="#059669" opacity="0.5" stroke="#A7F3D0" strokeWidth="0.6" />

      {/* Floating 3D Water Moisture Droplet (Precision sensor data) */}
      <g transform="translate(42, 28)">
        <ellipse cx="10" cy="22" rx="9" ry="3" fill="#082F49" opacity="0.4" />
        <path
          d="M10 2 C10 2 2 12 2 17 C2 21.4 5.6 25 10 25 C14.4 25 18 21.4 18 17 C18 12 10 2 10 2 Z"
          fill={`url(#dropWater_${id})`}
          stroke="#E0F2FE"
          strokeWidth="0.9"
        />
        {/* Specular curved glint on water droplet */}
        <path d="M6 14 C6 10 8 6 10 4" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
      </g>

      {/* Floating 3D Weather Sun Indicator */}
      <g transform="translate(14, 12)">
        <circle cx="10" cy="10" r="7" fill={`url(#sunGold_${id})`} stroke="#FEF9C3" strokeWidth="0.9" />
        {/* Sun Beams */}
        <line x1="10" y1="0" x2="10" y2="2" stroke="#F59E0B" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="10" y1="18" x2="10" y2="20" stroke="#F59E0B" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="0" y1="10" x2="2" y2="10" stroke="#F59E0B" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="18" y1="10" x2="20" y2="10" stroke="#F59E0B" strokeWidth="1.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/**
 * 4. 3D Pro Plan Icon (AI Irrigation Brain & Real-Time Flow Optimization)
 */
export function Icon3DAiAdvisor({ size = 72, className = '' }) {
  const id = React.useId().replace(/:/g, '_');

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`farm-3d-plan-icon ${className}`}
      style={{ filter: 'drop-shadow(0 8px 20px rgba(139, 92, 246, 0.35))', flexShrink: 0 }}
      role="img"
      aria-label="3D AI Irrigation Advisor"
    >
      <defs>
        <radialGradient id={`aiGlow_${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`aiFloor_${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#4C1D95" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#4C1D95" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`aiDrop_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#C4B5FD" />
          <stop offset="40%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#5B21B6" />
        </linearGradient>
        <linearGradient id={`aiCore_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
        <linearGradient id={`ringDial_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="50%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>

      {/* Aura Glow */}
      <circle cx="40" cy="40" r="36" fill={`url(#aiGlow_${id})`} />
      {/* Ground Shadow */}
      <ellipse cx="40" cy="69" rx="26" ry="6" fill={`url(#aiFloor_${id})`} />

      {/* 3D Holographic Orbit Ring representing minutes & liters measurement */}
      <ellipse cx="40" cy="44" rx="32" ry="12" stroke={`url(#ringDial_${id})`} strokeWidth="1.5" strokeDasharray="5 3" opacity="0.8" />
      <circle cx="68" cy="40" r="3" fill="#34D399" />
      <circle cx="12" cy="48" r="2.5" fill="#38BDF8" />

      {/* Glowing 3D AI Hydro-Brain Water Essence */}
      <path
        d="M40 10 C40 10 22 28 22 42 C22 52 30 60 40 60 C50 60 58 52 58 42 C58 28 40 10 40 10 Z"
        fill={`url(#aiDrop_${id})`}
        stroke="#EDE9FE"
        strokeWidth="1.4"
      />

      {/* Neural AI Circuit Network inside drop */}
      {/* Central AI Processor Node */}
      <circle cx="40" cy="38" r="6" fill={`url(#aiCore_${id})`} stroke="#FFFFFF" strokeWidth="1.2" />
      <circle cx="40" cy="38" r="2.5" fill="#FFFFFF" />

      {/* Neural Synapse Links (Liters & Minutes per Parcel calculation) */}
      <line x1="40" y1="32" x2="40" y2="24" stroke="#A78BFA" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="40" cy="23" r="2.2" fill="#38BDF8" />

      <line x1="34" y1="38" x2="28" y2="44" stroke="#A78BFA" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="28" cy="44" r="2.2" fill="#34D399" />

      <line x1="46" y1="38" x2="52" y2="44" stroke="#A78BFA" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="52" cy="44" r="2.2" fill="#34D399" />

      <line x1="40" y1="44" x2="40" y2="52" stroke="#A78BFA" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="40" cy="52" r="2.2" fill="#FBBF24" />

      {/* Specular Curved Highlight on Left */}
      <path d="M28 32 C26 38 27 45 30 49" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />

      {/* 3D Gauge Dial (Litres & Minutes badge) */}
      <g transform="translate(48, 14)">
        <rect x="0" y="0" width="22" height="15" rx="5" fill="#1E1B4B" stroke="#A78BFA" strokeWidth="1" />
        <circle cx="6" cy="7.5" r="3" fill="#10B981" />
        <line x1="12" y1="6" x2="18" y2="6" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="12" y1="10" x2="16" y2="10" stroke="#93C5FD" strokeWidth="1" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/**
 * 5. 3D Cooperative Plan Icon (Multi-Farm Network, Fleet Users & Agri-Community Hub)
 */
export function Icon3DCooperative({ size = 72, className = '' }) {
  const id = React.useId().replace(/:/g, '_');

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`farm-3d-plan-icon ${className}`}
      style={{ filter: 'drop-shadow(0 8px 20px rgba(217, 119, 6, 0.35))', flexShrink: 0 }}
      role="img"
      aria-label="3D Cooperative Multi-Farm Plan"
    >
      <defs>
        <radialGradient id={`coopGlow_${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`coopFloor_${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#78350F" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#78350F" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`hubGold_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="40%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id={`greenfield_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <linearGradient id={`bluefield_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>

      {/* Aura Glow */}
      <circle cx="40" cy="40" r="36" fill={`url(#coopGlow_${id})`} />
      {/* Ground Shadow */}
      <ellipse cx="40" cy="68" rx="28" ry="6.5" fill={`url(#coopFloor_${id})`} />

      {/* Network Collaboration Beams connecting multiple farms */}
      <line x1="40" y1="36" x2="18" y2="48" stroke="#FBBF24" strokeWidth="1.8" strokeDasharray="3 2" />
      <line x1="40" y1="36" x2="62" y2="48" stroke="#FBBF24" strokeWidth="1.8" strokeDasharray="3 2" />
      <line x1="40" y1="36" x2="40" y2="60" stroke="#FBBF24" strokeWidth="1.8" strokeDasharray="3 2" />

      {/* Farm Node 1: Left Agricultural Parcel */}
      <g transform="translate(8, 38)">
        <path d="M12 4 L22 9 L12 14 L2 9 Z" fill={`url(#greenfield_${id})`} stroke="#A7F3D0" strokeWidth="0.8" />
        <path d="M2 9 L12 14 L12 18 L2 13 Z" fill="#047857" />
        <path d="M12 14 L22 9 L22 13 L12 18 Z" fill="#065F46" />
        <circle cx="12" cy="7" r="2" fill="#FFFFFF" />
      </g>

      {/* Farm Node 2: Right Agricultural Parcel */}
      <g transform="translate(50, 38)">
        <path d="M12 4 L22 9 L12 14 L2 9 Z" fill={`url(#bluefield_${id})`} stroke="#BFDBFE" strokeWidth="0.8" />
        <path d="M2 9 L12 14 L12 18 L2 13 Z" fill="#1E40AF" />
        <path d="M12 14 L22 9 L22 13 L12 18 Z" fill="#1D4ED8" />
        <circle cx="12" cy="7" r="2" fill="#FFFFFF" />
      </g>

      {/* Central 3D Cooperative Headquarters / Agri-Hub Tower */}
      <g transform="translate(24, 12)">
        {/* Hub Roof (Golden Hexagonal Dome) */}
        <polygon points="16,4 28,10 28,18 16,24 4,18 4,10" fill={`url(#hubGold_${id})`} stroke="#FFFBEB" strokeWidth="1" />
        {/* Front Pillars */}
        <path d="M4 18 L16 24 L16 38 L4 32 Z" fill="#B45309" />
        <path d="M16 24 L28 18 L28 32 L16 38 Z" fill="#D97706" />

        {/* Multi-User Collaboration Portal Windows */}
        <rect x="7" y="22" width="6" height="7" rx="1.5" fill="#78350F" />
        <rect x="19" y="22" width="6" height="7" rx="1.5" fill="#78350F" />
        <circle cx="10" cy="25" r="1.5" fill="#FEF08A" />
        <circle cx="22" cy="25" r="1.5" fill="#FEF08A" />

        {/* Cooperative Sprout Crown */}
        <path d="M16 4 V-3" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
        <circle cx="16" cy="-4" r="3" fill="#34D399" stroke="#FFFFFF" strokeWidth="0.8" />
      </g>

      {/* Connected User Avatars Badge (Multiple users badge) */}
      <g transform="translate(26, 54)">
        <rect x="0" y="0" width="28" height="14" rx="7" fill="#1E293B" stroke="#F59E0B" strokeWidth="1" />
        {/* User 1 */}
        <circle cx="7" cy="7" r="3" fill="#10B981" />
        {/* User 2 */}
        <circle cx="14" cy="7" r="3" fill="#3B82F6" />
        {/* User 3 */}
        <circle cx="21" cy="7" r="3" fill="#F59E0B" />
      </g>
    </svg>
  );
}
