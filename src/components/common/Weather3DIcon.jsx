// ==========================================================================
// SAQYA — Professional 3D Weather Icons Component
// Volumetric lighting, multi-stop radial gradients, specular highlights & shadows
// ==========================================================================

import React from 'react';

/**
 * 3D Weather Icon with realistic depth, lighting, and reflections.
 * @param {'clear'|'partlyCloudy'|'cloudy'|'overcast'|'fog'|'drizzle'|'rain'|'heavyRain'|'snow'|'thunderstorm'} condition
 * @param {number} size - pixel dimension (default 44)
 * @param {string} className - optional CSS class
 */
export default function Weather3DIcon({ condition = 'clear', size = 44, className = '' }) {
  const norm = String(condition || 'clear').toLowerCase();

  // Helper ID suffix to avoid SVG gradient collisions
  const id = React.useId().replace(/:/g, '_');

  switch (norm) {
    case 'clear':
    case 'sunny':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`weather-3d-icon weather-3d-sun ${className}`}
        >
          <defs>
            {/* Sun Body Radial Depth */}
            <radialGradient id={`sunCore_${id}`} cx="35%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="25%" stopColor="#FDE047" />
              <stop offset="60%" stopColor="#F59E0B" />
              <stop offset="90%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#B45309" />
            </radialGradient>

            {/* Specular Glint */}
            <radialGradient id={`sunGlint_${id}`} cx="40%" cy="40%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
              <stop offset="60%" stopColor="#FFFBEB" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#FFFBEB" stopOpacity="0" />
            </radialGradient>

            {/* Sun Rays Radial Gradient */}
            <linearGradient id={`sunRay_${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FDE047" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.4" />
            </linearGradient>

            {/* Soft Ambient Glow Filter */}
            <filter id={`sunGlow_${id}`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="glow" />
              <feMerge>
                <feMergeNode in="glow" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* 3D Sun Rays (Tactile Pill Capsules) */}
          <g filter={`url(#sunGlow_${id})`} opacity="0.9">
            {/* Top / Bottom */}
            <rect x="30" y="4" width="4" height="7" rx="2" fill={`url(#sunRay_${id})`} />
            <rect x="30" y="53" width="4" height="7" rx="2" fill={`url(#sunRay_${id})`} />
            {/* Left / Right */}
            <rect x="4" y="30" width="7" height="4" rx="2" fill={`url(#sunRay_${id})`} />
            <rect x="53" y="30" width="7" height="4" rx="2" fill={`url(#sunRay_${id})`} />
            {/* Diagonals */}
            <rect x="13" y="11" width="4" height="7" rx="2" transform="rotate(-45 15 14.5)" fill={`url(#sunRay_${id})`} />
            <rect x="47" y="45" width="4" height="7" rx="2" transform="rotate(-45 49 48.5)" fill={`url(#sunRay_${id})`} />
            <rect x="45" y="13" width="7" height="4" rx="2" transform="rotate(-45 48.5 15)" fill={`url(#sunRay_${id})`} />
            <rect x="11" y="47" width="7" height="4" rx="2" transform="rotate(-45 14.5 49)" fill={`url(#sunRay_${id})`} />
          </g>

          {/* Cast Shadow Behind Sphere */}
          <ellipse cx="32" cy="34" rx="19" ry="19" fill="#B45309" opacity="0.35" filter="blur(3px)" />

          {/* 3D Volumetric Sun Sphere */}
          <circle cx="32" cy="32" r="18" fill={`url(#sunCore_${id})`} />

          {/* Inner Curved Ambient Rim */}
          <path
            d="M 17 32 A 15 15 0 0 0 45 40 A 16 16 0 0 1 17 32 Z"
            fill="#B45309"
            opacity="0.4"
          />

          {/* Top-Left Specular Reflection */}
          <ellipse cx="26" cy="24" rx="7" ry="4" transform="rotate(-30 26 24)" fill={`url(#sunGlint_${id})`} />
          <circle cx="23" cy="21" r="2.2" fill="#FFFFFF" opacity="0.9" />
        </svg>
      );

    case 'partlycloudy':
    case 'partly-cloudy':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`weather-3d-icon weather-3d-partly-cloudy ${className}`}
        >
          <defs>
            <radialGradient id={`sunMini_${id}`} cx="35%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="30%" stopColor="#FDE047" />
              <stop offset="70%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#D97706" />
            </radialGradient>

            {/* Cloud Front Volumetric Gradient */}
            <linearGradient id={`cloudBody_${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="40%" stopColor="#F8FAFC" />
              <stop offset="75%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>

            {/* Cloud Specular Highlight */}
            <linearGradient id={`cloudHighlight_${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            <filter id={`cloudShadow_${id}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#0F172A" floodOpacity="0.22" />
            </filter>
          </defs>

          {/* Glowing 3D Sun Behind Cloud */}
          <g transform="translate(14, 2)">
            <circle cx="24" cy="20" r="14" fill={`url(#sunMini_${id})`} filter="drop-shadow(0 0 6px rgba(245, 158, 11, 0.5))" />
            <circle cx="20" cy="16" r="4" fill="#FFFFFF" opacity="0.75" />
            {/* Sun Rays */}
            <rect x="23" y="1" width="3" height="4.5" rx="1.5" fill="#FDE047" opacity="0.9" />
            <rect x="36" y="7" width="3" height="4.5" rx="1.5" transform="rotate(45 37.5 9)" fill="#FDE047" opacity="0.9" />
            <rect x="39" y="19" width="4.5" height="3" rx="1.5" fill="#FDE047" opacity="0.9" />
          </g>

          {/* 3D Volumetric Cloud with Shadows */}
          <g filter={`url(#cloudShadow_${id})`}>
            {/* Cloud Base Volume */}
            <path
              d="M20 48 H48 C53.5 48 58 43.5 58 38 C58 33 54.3 28.8 49.5 28.1 C48.5 21.8 43.1 17 36.5 17 C31.8 17 27.6 19.5 25.3 23.3 C23.9 22.5 22.2 22 20.5 22 C15.8 22 12 25.8 12 30.5 C12 31.8 12.3 33 12.8 34.1 C9.9 35.5 8 38.5 8 42 C8 45.3 13.4 48 20 48 Z"
              fill={`url(#cloudBody_${id})`}
            />

            {/* Specular Edge Highlighting (3D Rim Light) */}
            <path
              d="M36.5 18 C42.6 18 47.6 22.4 48.6 28.3 A 1 1 0 0 0 49.6 29.1 C54 29.8 57 33.6 57 38 C57 41.5 54.5 44.5 51 46 C50 44 47 42 42 42 C38 42 34 44 32 46 C29 44 24 43 21 45 C15 45 11 41 11 36 C11 32 14 28 18 28 C20 28 22 29 23 30 C24.5 23.5 30 18 36.5 18 Z"
              fill={`url(#cloudHighlight_${id})`}
              opacity="0.8"
            />

            {/* Subtle Soft Underside Tint */}
            <ellipse cx="32" cy="47" rx="18" ry="2" fill="#94A3B8" opacity="0.4" />
          </g>
        </svg>
      );

    case 'cloudy':
    case 'overcast':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`weather-3d-icon weather-3d-cloudy ${className}`}
        >
          <defs>
            <linearGradient id={`cloudBack_${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>

            <linearGradient id={`cloudFront_${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="50%" stopColor="#F1F5F9" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>

            <filter id={`cloud3dShadow_${id}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#1E293B" floodOpacity="0.25" />
            </filter>
          </defs>

          {/* Back Cloud (Darker depth layer) */}
          <g opacity="0.85" transform="translate(10, -5) scale(0.9)">
            <path
              d="M20 46 H48 C53 46 57 42 57 37 C57 32.5 53.5 28.8 49 28.1 C48 22.3 43 18 37 18 C32.5 18 28.5 20.3 26.2 23.8 C24.9 23 23.3 22.5 21.7 22.5 C17.4 22.5 14 25.9 14 30.2 C14 31.4 14.3 32.5 14.8 33.5 C12.3 34.8 10.5 37.4 10.5 40.5 C10.5 43.5 15 46 20 46 Z"
              fill={`url(#cloudBack_${id})`}
            />
          </g>

          {/* Front Volumetric Cloud with Rim Light */}
          <g filter={`url(#cloud3dShadow_${id})`}>
            <path
              d="M18 50 H46 C51.5 50 56 45.5 56 40 C56 35 52.3 30.8 47.5 30.1 C46.5 23.8 41.1 19 34.5 19 C29.8 19 25.6 21.5 23.3 25.3 C21.9 24.5 20.2 24 18.5 24 C13.8 24 10 27.8 10 32.5 C10 33.8 10.3 35 10.8 36.1 C7.9 37.5 6 40.5 6 44 C6 47.3 11.4 50 18 50 Z"
              fill={`url(#cloudFront_${id})`}
            />
            {/* Highlights */}
            <circle cx="34.5" cy="27" r="7" fill="#FFFFFF" opacity="0.6" />
            <circle cx="21" cy="33" r="5" fill="#FFFFFF" opacity="0.5" />
          </g>
        </svg>
      );

    case 'rain':
    case 'drizzle':
    case 'heavyrain':
    case 'heavy-rain':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`weather-3d-icon weather-3d-rain ${className}`}
        >
          <defs>
            {/* Storm Cloud Gradient */}
            <linearGradient id={`stormCloud_${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#94A3B8" />
              <stop offset="45%" stopColor="#64748B" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>

            {/* 3D Glass Raindrop Gradient */}
            <linearGradient id={`dropGrad_${id}`} x1="0" y1="0" x2="0.6" y2="1">
              <stop offset="0%" stopColor="#BAE6FD" />
              <stop offset="40%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>

            <filter id={`rainGlow_${id}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#0F172A" floodOpacity="0.35" />
            </filter>
          </defs>

          {/* 3D Volumetric Storm Cloud */}
          <g filter={`url(#rainGlow_${id})`}>
            <path
              d="M18 42 H46 C51.5 42 56 37.5 56 32 C56 27 52.3 22.8 47.5 22.1 C46.5 15.8 41.1 11 34.5 11 C29.8 11 25.6 13.5 23.3 17.3 C21.9 16.5 20.2 16 18.5 16 C13.8 16 10 19.8 10 24.5 C10 25.8 10.3 27 10.8 28.1 C7.9 29.5 6 32.5 6 36 C6 39.3 11.4 42 18 42 Z"
              fill={`url(#stormCloud_${id})`}
            />
            {/* Rim Highlight */}
            <path
              d="M34.5 12 C40.5 12 45.5 16.2 46.5 22 C51 22.7 54.5 26.5 54.5 31 C54.5 33 53.5 35 51 37 C48 35 44 33 38 33 C31 33 26 36 21 37 C15 37 11 34 11 29 C11 25 14 21 18 21 C20 21 21.5 22 22.5 23 C24 16.8 28.8 12 34.5 12 Z"
              fill="#FFFFFF"
              opacity="0.3"
            />
          </g>

          {/* 3D Translucent Teardrop Raindrops */}
          <g transform="translate(0, 4)">
            {/* Droplet 1 */}
            <g transform="translate(17, 42) rotate(15)">
              <path
                d="M 3 0 C 3 0 0 5 0 7.5 A 3 3 0 0 0 6 7.5 C 6 5 3 0 3 0 Z"
                fill={`url(#dropGrad_${id})`}
                filter="drop-shadow(0 2px 3px rgba(2, 132, 199, 0.4))"
              />
              <ellipse cx="2" cy="7" rx="0.8" ry="1.2" fill="#FFFFFF" opacity="0.8" />
            </g>

            {/* Droplet 2 (Center) */}
            <g transform="translate(29, 44) rotate(15)">
              <path
                d="M 3.5 0 C 3.5 0 0 6 0 9 A 3.5 3.5 0 0 0 7 9 C 7 6 3.5 0 3.5 0 Z"
                fill={`url(#dropGrad_${id})`}
                filter="drop-shadow(0 2px 3px rgba(2, 132, 199, 0.4))"
              />
              <ellipse cx="2.2" cy="8" rx="1" ry="1.4" fill="#FFFFFF" opacity="0.85" />
            </g>

            {/* Droplet 3 */}
            <g transform="translate(42, 42) rotate(15)">
              <path
                d="M 3 0 C 3 0 0 5 0 7.5 A 3 3 0 0 0 6 7.5 C 6 5 3 0 3 0 Z"
                fill={`url(#dropGrad_${id})`}
                filter="drop-shadow(0 2px 3px rgba(2, 132, 199, 0.4))"
              />
              <ellipse cx="2" cy="7" rx="0.8" ry="1.2" fill="#FFFFFF" opacity="0.8" />
            </g>
          </g>
        </svg>
      );

    case 'thunderstorm':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`weather-3d-icon weather-3d-thunderstorm ${className}`}
        >
          <defs>
            <linearGradient id={`darkCloud_${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#64748B" />
              <stop offset="60%" stopColor="#334155" />
              <stop offset="100%" stopColor="#1E293B" />
            </linearGradient>

            <linearGradient id={`boltGrad_${id}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="35%" stopColor="#FACC15" />
              <stop offset="80%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>

            <filter id={`boltGlow_${id}`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="glow" />
              <feMerge>
                <feMergeNode in="glow" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Dark Storm Cloud */}
          <path
            d="M18 40 H46 C51.5 40 56 35.5 56 30 C56 25 52.3 20.8 47.5 20.1 C46.5 13.8 41.1 9 34.5 9 C29.8 9 25.6 11.5 23.3 15.3 C21.9 14.5 20.2 14 18.5 14 C13.8 14 10 17.8 10 22.5 C10 23.8 10.3 25 10.8 26.1 C7.9 27.5 6 30.5 6 34 C6 37.3 11.4 40 18 40 Z"
            fill={`url(#darkCloud_${id})`}
            filter="drop-shadow(0 4px 6px rgba(15, 23, 42, 0.4))"
          />

          {/* 3D Golden Lightning Bolt Cutting Down */}
          <g filter={`url(#boltGlow_${id})`}>
            <polygon
              points="34,26 22,41 31,41 26,58 42,37 32,37"
              fill={`url(#boltGrad_${id})`}
              filter="drop-shadow(0 2px 4px rgba(245, 158, 11, 0.6))"
            />
            <polygon
              points="33,28 24,40 31,40 28,52 39,38 32,38"
              fill="#FEF08A"
              opacity="0.75"
            />
          </g>
        </svg>
      );

    case 'snow':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`weather-3d-icon weather-3d-snow ${className}`}
        >
          <defs>
            <linearGradient id={`snowCloud_${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="50%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#93C5FD" />
            </linearGradient>
          </defs>

          {/* Frosty Cloud */}
          <path
            d="M18 40 H46 C51.5 40 56 35.5 56 30 C56 25 52.3 20.8 47.5 20.1 C46.5 13.8 41.1 9 34.5 9 C29.8 9 25.6 11.5 23.3 15.3 C21.9 14.5 20.2 14 18.5 14 C13.8 14 10 17.8 10 22.5 C10 23.8 10.3 25 10.8 26.1 C7.9 27.5 6 30.5 6 34 C6 37.3 11.4 40 18 40 Z"
            fill={`url(#snowCloud_${id})`}
            filter="drop-shadow(0 4px 6px rgba(30, 58, 138, 0.2))"
          />

          {/* 3D Snow Crystals */}
          <g fill="#38BDF8">
            <circle cx="20" cy="48" r="2.5" />
            <circle cx="32" cy="51" r="3" />
            <circle cx="44" cy="48" r="2.5" />
          </g>
          <g fill="#FFFFFF">
            <circle cx="19.5" cy="47.5" r="1" />
            <circle cx="31.2" cy="50.2" r="1.2" />
            <circle cx="43.5" cy="47.5" r="1" />
          </g>
        </svg>
      );

    case 'fog':
    default:
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`weather-3d-icon weather-3d-fog ${className}`}
        >
          <defs>
            <radialGradient id={`fogSun_${id}`} cx="40%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="60%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#F59E0B" />
            </radialGradient>
            <linearGradient id={`fogCloudGrad_${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="50%" stopColor="#F1F5F9" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
            <linearGradient id={`fogGrad_${id}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0284C7" stopOpacity="0.2" />
              <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#0284C7" stopOpacity="0.2" />
            </linearGradient>
            <filter id={`fogShadow_${id}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#0F172A" floodOpacity="0.2" />
            </filter>
          </defs>

          {/* Warm Sun Orb Glowing Softly in Fog */}
          <circle cx="38" cy="18" r="10" fill={`url(#fogSun_${id})`} opacity="0.8" filter="blur(1px)" />

          {/* 3D Volumetric Cloud */}
          <g filter={`url(#fogShadow_${id})`}>
            <path
              d="M20 34 H44 C48.5 34 52 30.5 52 26 C52 22 48.9 18.6 44.9 18 C44.1 12.9 39.5 9 34.2 9 C30.3 9 26.9 11 25 14.1 C23.8 13.5 22.4 13 21 13 C17.1 13 14 16.1 14 20 C14 21.1 14.2 22 14.6 22.9 C12.2 24 10.7 26.5 10.7 29.3 C10.7 32 15 34 20 34 Z"
              fill={`url(#fogCloudGrad_${id})`}
            />
            <path
              d="M34.2 10 C38.5 10 42.5 13 43.5 17.5 C47.5 18.5 50.5 21.8 50.5 25.5 C50.5 28 49 30 47 31 C44 29 40 27 35 27 C28 27 23 29 19 30 C15 30 12 28 12 24 C12 21 14.5 18 17.5 18 C19 18 20.5 18.8 21.5 19.5 C23 14.5 27.5 10 34.2 10 Z"
              fill="#FFFFFF"
              opacity="0.65"
            />
          </g>

          {/* 3D Dimensional Luminous Fog Ribbons */}
          <rect x="8" y="39" width="48" height="4" rx="2" fill={`url(#fogGrad_${id})`} filter="drop-shadow(0 1px 2px rgba(56, 189, 248, 0.4))" />
          <rect x="13" y="46" width="38" height="3.5" rx="1.75" fill={`url(#fogGrad_${id})`} filter="drop-shadow(0 1px 2px rgba(56, 189, 248, 0.4))" />
          <rect x="18" y="52" width="28" height="3" rx="1.5" fill={`url(#fogGrad_${id})`} filter="drop-shadow(0 1px 2px rgba(56, 189, 248, 0.4))" />
        </svg>
      );
  }
}
