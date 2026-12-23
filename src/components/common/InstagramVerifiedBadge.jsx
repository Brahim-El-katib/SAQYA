// ==========================================================================
// SAQYA — Official Instagram-Style Blue Verification Checkmark Badge
// Authentic scalloped 8-burst blue rosette with white checkmark
// Used for verified VIP sellers, stores, and certified agricultural partners
// ==========================================================================

import React from 'react';

export default function InstagramVerifiedBadge({
  size = 18,
  className = '',
  title = 'بائع معتمد وموثق رسمياً بالشارة الزرقاء VIP',
  style = {},
}) {
  return (
    <span
      className={`instagram-verified-badge ${className}`}
      title={title}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        verticalAlign: 'middle',
        lineHeight: 0,
        flexShrink: 0,
        ...style,
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Verified"
      >
        {/* Scalloped rosette shape (Instagram / Meta verified official geometry) */}
        <path
          d="M10.521 2.623a2.125 2.125 0 0 1 2.958 0l1.242 1.205c.42.408.97.636 1.547.636h1.729a2.125 2.125 0 0 1 2.125 2.125v1.729c0 .577.228 1.127.636 1.547l1.205 1.242a2.125 2.125 0 0 1 0 2.958l-1.205 1.242a2.186 2.186 0 0 0-.636 1.547v1.729a2.125 2.125 0 0 1-2.125 2.125h-1.729a2.186 2.186 0 0 0-1.547.636l-1.242 1.205a2.125 2.125 0 0 1-2.958 0l-1.242-1.205a2.186 2.186 0 0 0-1.547-.636H5.979A2.125 2.125 0 0 1 3.854 18.02v-1.729c0-.577-.228-1.127-.636-1.547l-1.205-1.242a2.125 2.125 0 0 1 0-2.958l1.205-1.242c.408-.42.636-.97.636-1.547V5.979A2.125 2.125 0 0 1 5.979 3.854h1.729c.577 0 1.127-.228 1.547-.636l1.266-1.205z"
          fill="#0095F6"
        />
        {/* Crisp checkmark */}
        <path
          d="M7.75 12.25L10.5 15L16.25 9.25"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
