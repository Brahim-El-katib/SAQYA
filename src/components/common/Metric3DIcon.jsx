// ==========================================================================
// SAQYA — Professional 3D Tactile Metric Icons
// High-fidelity 3D vector graphics for Water, AI, Eco Savings, and Climate
// ==========================================================================

import React from 'react';

/**
 * 3D Graphic Metric Icon
 * @param {'droplet'|'wind'|'rain-gauge'|'eco-shield'|'brain-ai'|'flame'|'compass'} type
 * @param {number} size
 * @param {string} className
 */
export default function Metric3DIcon({ type = 'droplet', size = 40, className = '' }) {
  const id = React.useId().replace(/:/g, '_');

  switch (type) {
    case 'droplet':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`metric-3d-icon icon-3d-droplet ${className}`}
        >
          <defs>
            {/* Liquid Body Radial Depth */}
            <radialGradient id={`dropBody_${id}`} cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#E0F2FE" />
              <stop offset="25%" stopColor="#38BDF8" />
              <stop offset="70%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#0369A1" />
            </radialGradient>

            {/* Specular Glint Highlight */}
            <linearGradient id={`dropGlint_${id}`} x1="0" y1="0" x2="0.8" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            <filter id={`dropShadow_${id}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#0284C7" floodOpacity="0.4" />
            </filter>
          </defs>

          {/* 3D Glass Teardrop with Depth */}
          <g filter={`url(#dropShadow_${id})`}>
            <path
              d="M24 4 C24 4 10 21 10 31 C10 38.7 16.3 45 24 45 C31.7 45 38 38.7 38 31 C38 21 24 4 24 4 Z"
              fill={`url(#dropBody_${id})`}
            />

            {/* Internal Translucent Refraction Arc */}
            <path
              d="M14 31 C14 36.5 18.5 41 24 41 C27.5 41 30.5 39.2 32.2 36.5 C29.5 38 26.2 38.5 23 37.5 C18 36 15 32 14 31 Z"
              fill="#0369A1"
              opacity="0.45"
            />

            {/* Curving Specular Highlight Flare */}
            <path
              d="M22 9 C18 17 14 24 14 30 C14 33 15 36 17 38 C16 35 15.5 32.5 16 29 C16.5 24.5 19.5 18 22 13 C22.8 11.5 23.5 10 24 8.5 C23.3 8.7 22.6 8.8 22 9 Z"
              fill={`url(#dropGlint_${id})`}
              opacity="0.85"
            />

            {/* Top Gloss Spot */}
            <ellipse cx="20" cy="18" rx="2.5" ry="4" transform="rotate(-20 20 18)" fill="#FFFFFF" opacity="0.9" />
          </g>
        </svg>
      );

    case 'eco-shield':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`metric-3d-icon icon-3d-eco-shield ${className}`}
        >
          <defs>
            {/* Emerald Gem Radial */}
            <radialGradient id={`shieldCore_${id}`} cx="40%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#A7F3D0" />
              <stop offset="25%" stopColor="#34D399" />
              <stop offset="70%" stopColor="#059669" />
              <stop offset="100%" stopColor="#047857" />
            </radialGradient>

            {/* Metallic Gold / Light Border */}
            <linearGradient id={`shieldRim_${id}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#D1FAE5" />
              <stop offset="50%" stopColor="#6EE7B7" />
              <stop offset="100%" stopColor="#065F46" />
            </linearGradient>

            <filter id={`shieldShadow_${id}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#065F46" floodOpacity="0.35" />
            </filter>
          </defs>

          <g filter={`url(#shieldShadow_${id})`}>
            {/* 3D Shield Base */}
            <path
              d="M24 4 L39 9 V21 C39 31.5 32.5 40 24 44 C15.5 40 9 31.5 9 21 V9 L24 4 Z"
              fill={`url(#shieldCore_${id})`}
              stroke={`url(#shieldRim_${id})`}
              strokeWidth="2.5"
            />

            {/* Inner Facet Highlight (3D Glass Reflection) */}
            <path
              d="M24 7 L36 11 V21 C36 29 31 36 24 40 V7 Z"
              fill="#FFFFFF"
              opacity="0.22"
            />

            {/* 3D Checkmark Emblem */}
            <path
              d="M17 23 L22 28 L31 18"
              stroke="#FFFFFF"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="drop-shadow(0 1px 2px rgba(4, 120, 87, 0.6))"
            />
          </g>
        </svg>
      );

    case 'brain-ai':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`metric-3d-icon icon-3d-brain-ai ${className}`}
        >
          <defs>
            {/* Luminous Core Sphere */}
            <radialGradient id={`aiSphere_${id}`} cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#ECFDF5" />
              <stop offset="20%" stopColor="#6EE7B7" />
              <stop offset="60%" stopColor="#10B981" />
              <stop offset="90%" stopColor="#047857" />
              <stop offset="100%" stopColor="#064E3B" />
            </radialGradient>

            {/* Orbital Ring Gradient */}
            <linearGradient id={`aiRing_${id}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#34D399" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.8" />
            </linearGradient>

            <filter id={`aiGlow_${id}`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* 3D Orbital Rings */}
          <ellipse
            cx="24"
            cy="24"
            rx="20"
            ry="7"
            transform="rotate(-30 24 24)"
            stroke={`url(#aiRing_${id})`}
            strokeWidth="2.5"
            fill="none"
            opacity="0.85"
          />
          <ellipse
            cx="24"
            cy="24"
            rx="20"
            ry="7"
            transform="rotate(35 24 24)"
            stroke={`url(#aiRing_${id})`}
            strokeWidth="1.8"
            fill="none"
            opacity="0.75"
          />

          {/* 3D Central Hydro-Core Sphere */}
          <circle cx="24" cy="24" r="12" fill={`url(#aiSphere_${id})`} filter="drop-shadow(0 4px 10px rgba(16, 185, 129, 0.45))" />

          {/* Top Specular Glint */}
          <ellipse cx="20" cy="19" rx="4" ry="2.2" transform="rotate(-30 20 19)" fill="#FFFFFF" opacity="0.85" />
          <circle cx="18" cy="18" r="1.2" fill="#FFFFFF" />

          {/* Orbiting Satellite Node */}
          <circle cx="39" cy="16" r="3" fill="#38BDF8" filter="drop-shadow(0 0 4px #38BDF8)" />
          <circle cx="9" cy="32" r="2.2" fill="#34D399" filter="drop-shadow(0 0 3px #34D399)" />
        </svg>
      );

    case 'wind':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`metric-3d-icon icon-3d-wind ${className}`}
        >
          <defs>
            <linearGradient id={`windGrad1_${id}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.2" />
              <stop offset="60%" stopColor="#0891B2" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#0E7490" />
            </linearGradient>
            <linearGradient id={`windGrad2_${id}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.2" />
              <stop offset="70%" stopColor="#0284C7" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#0369A1" />
            </linearGradient>
          </defs>

          {/* Aerodynamic Swirling Streamlines */}
          <path
            d="M 6 18 H 32 C 36 18 39 15 39 12 C 39 9 36 6 32 6 C 29 6 27 8 27 10"
            stroke={`url(#windGrad1_${id})`}
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
            filter="drop-shadow(0 2px 4px rgba(8, 145, 178, 0.3))"
          />
          <path
            d="M 10 26 H 38 C 42 26 44 29 44 32 C 44 35 41 38 37 38 C 34 38 32 36 32 34"
            stroke={`url(#windGrad2_${id})`}
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
            filter="drop-shadow(0 2px 4px rgba(2, 132, 199, 0.3))"
          />
          <path
            d="M 6 34 H 22"
            stroke={`url(#windGrad1_${id})`}
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
            opacity="0.8"
          />
        </svg>
      );

    case 'rain-gauge':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`metric-3d-icon icon-3d-rain-gauge ${className}`}
        >
          <defs>
            <linearGradient id={`gaugeLiquid_${id}`} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="60%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#BAE6FD" />
            </linearGradient>
          </defs>

          {/* Glass Cylinder Back */}
          <rect x="15" y="8" width="18" height="32" rx="9" fill="#F1F5F9" stroke="#94A3B8" strokeWidth="2" opacity="0.6" />

          {/* Internal Liquid Column */}
          <rect x="17" y="22" width="14" height="16" rx="7" fill={`url(#gaugeLiquid_${id})`} />

          {/* Liquid Meniscus Highlight */}
          <ellipse cx="24" cy="22" rx="7" ry="2.5" fill="#BAE6FD" />

          {/* Glass Refraction Stroke */}
          <line x1="18" y1="12" x2="18" y2="34" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />

          {/* Measurement Tick Marks */}
          <line x1="28" y1="14" x2="31" y2="14" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="27" y1="20" x2="31" y2="20" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="28" y1="26" x2="31" y2="26" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.9" />
          <line x1="27" y1="32" x2="31" y2="32" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.9" />
        </svg>
      );

    case 'flame':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`metric-3d-icon icon-3d-flame ${className}`}
        >
          <defs>
            <radialGradient id={`flameBody_${id}`} cx="45%" cy="60%" r="60%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="35%" stopColor="#F97316" />
              <stop offset="80%" stopColor="#DC2626" />
              <stop offset="100%" stopColor="#991B1B" />
            </radialGradient>
            <radialGradient id={`flameCore_${id}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="60%" stopColor="#FEF08A" />
              <stop offset="100%" stopColor="#F97316" />
            </radialGradient>
          </defs>

          {/* 3D Volumetric Outer Flame */}
          <path
            d="M24 4 C24 4 29 13 29 18 C29 20 28 22 26 23 C28 20 27 16 27 16 C34 21 38 28 38 34 C38 41 31.7 45 24 45 C16.3 45 10 40 10 33 C10 24 18 16 24 4 Z"
            fill={`url(#flameBody_${id})`}
            filter="drop-shadow(0 4px 8px rgba(220, 38, 38, 0.45))"
          />

          {/* Inner Glowing White-Yellow Core */}
          <path
            d="M24 23 C24 23 28 28 28 32 C28 37 25 40 24 40 C23 40 20 37 20 32 C20 28 24 23 24 23 Z"
            fill={`url(#flameCore_${id})`}
          />
        </svg>
      );

    case 'map-pin':
    case 'field':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`metric-3d-icon icon-3d-map-pin ${className}`}
        >
          <defs>
            <radialGradient id={`pinBody_${id}`} cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#A7F3D0" />
              <stop offset="25%" stopColor="#34D399" />
              <stop offset="70%" stopColor="#059669" />
              <stop offset="100%" stopColor="#064E3B" />
            </radialGradient>
            <linearGradient id={`pinGlint_${id}`} x1="0" y1="0" x2="0.8" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <filter id={`pinShadow_${id}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#064E3B" floodOpacity="0.4" />
            </filter>
          </defs>

          {/* Ground Projection Shadow */}
          <ellipse cx="24" cy="43" rx="10" ry="3.5" fill="#0F172A" opacity="0.2" filter="blur(2px)" />

          {/* 3D Pin Body */}
          <g filter={`url(#pinShadow_${id})`}>
            <path
              d="M24 4 C15.2 4 8 11.2 8 20 C8 30.5 22 41 24 42 C26 41 40 30.5 40 20 C40 11.2 32.8 4 24 4 Z"
              fill={`url(#pinBody_${id})`}
            />

            {/* Top Curving Specular Highlight */}
            <path
              d="M24 6 C31 6 37 11.5 37 18 C37 21 35.5 24 33 27 C35 22 35 16 31 11 C28 8 25 7 24 6 Z"
              fill={`url(#pinGlint_${id})`}
              opacity="0.8"
            />

            {/* Inner Core Disc with Depth */}
            <circle cx="24" cy="19" r="6.5" fill="#FFFFFF" />
            <circle cx="24" cy="19" r="4.5" fill="#047857" opacity="0.85" />
            <circle cx="22.5" cy="17.5" r="1.5" fill="#FFFFFF" />
          </g>
        </svg>
      );

    case 'robot':
    case 'bot':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`metric-3d-icon icon-3d-robot ${className}`}
        >
          <defs>
            <linearGradient id={`botBody_${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="40%" stopColor="#F1F5F9" />
              <stop offset="85%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
            <linearGradient id={`visorGlow_${id}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#06B6D4" />
              <stop offset="50%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
            <filter id={`botShadow_${id}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#1E293B" floodOpacity="0.3" />
            </filter>
          </defs>

          {/* Cast Shadow */}
          <ellipse cx="24" cy="44" rx="14" ry="3" fill="#0F172A" opacity="0.18" filter="blur(2px)" />

          <g filter={`url(#botShadow_${id})`}>
            {/* Top Antenna */}
            <rect x="22.5" y="4" width="3" height="7" rx="1.5" fill="#94A3B8" />
            <circle cx="24" cy="4" r="3" fill="#38BDF8" filter="drop-shadow(0 0 3px #38BDF8)" />

            {/* Left & Right Ear Pods */}
            <rect x="5" y="20" width="4" height="12" rx="2" fill="#64748B" />
            <rect x="39" y="20" width="4" height="12" rx="2" fill="#64748B" />

            {/* 3D Robot Head Chassis */}
            <rect x="8" y="10" width="32" height="30" rx="9" fill={`url(#botBody_${id})`} stroke="#E2E8F0" strokeWidth="1" />

            {/* Dark Visor Frame */}
            <rect x="12" y="16" width="24" height="13" rx="5" fill="#0F172A" />

            {/* Luminous Visor Scanner */}
            <rect x="14" y="20" width="20" height="5" rx="2.5" fill={`url(#visorGlow_${id})`} filter="drop-shadow(0 0 4px #38BDF8)" />
            <circle cx="18" cy="22.5" r="1.5" fill="#FFFFFF" />
            <circle cx="30" cy="22.5" r="1.5" fill="#FFFFFF" />

            {/* Bottom Speaker / Grill Ticks */}
            <rect x="18" y="33" width="12" height="2" rx="1" fill="#64748B" opacity="0.6" />
          </g>
        </svg>
      );

    default:
      return null;
  }
}
