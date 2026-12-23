import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { playDoubleWaterDropSound } from '../../services/soundService';

export default function SaqyaLogoReveal({
  isActive = false,
  onSettle,
  reducedMotion = false,
}) {
  const { t, i18n } = useTranslation();
  const isAr = (i18n.language || 'ar').startsWith('ar');
  const [sparkleActive, setSparkleActive] = useState(false);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    if (!isActive) return;

    if (reducedMotion) {
      setSettled(true);
      if (onSettle) onSettle();
      return;
    }

    // Trigger sparkle orbit shortly after logo appears and play gentle 2 water drops sound
    const sparkleTimer = setTimeout(() => {
      setSparkleActive(true);
      playDoubleWaterDropSound();
    }, 400);

    // Settle logo
    const settleTimer = setTimeout(() => {
      setSettled(true);
      if (onSettle) onSettle();
    }, 2000);

    return () => {
      clearTimeout(sparkleTimer);
      clearTimeout(settleTimer);
    };
  }, [isActive, reducedMotion, onSettle]);

  if (!isActive) return null;

  return (
    <div className={`saqya-reveal ${settled ? 'saqya-reveal--settled' : ''}`}>
      {/* Center Logo Container */}
      <div className="saqya-reveal__center">
        <div className="saqya-reveal__logo-box">
          {/* Exact original SAQYA droplet SVG asset */}
          <svg
            className="saqya-reveal__logo-svg"
            viewBox="0 0 200 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {/* Water droplet shape */}
            <path
              d="M100 20 C100 20 55 85 55 120 C55 148 75 170 100 170 C125 170 145 148 145 120 C145 85 100 20 100 20Z"
              fill="#69A8B7"
              opacity="0.95"
            />
            {/* Inner droplet highlight */}
            <path
              d="M100 35 C100 35 70 88 70 115 C70 131.5 83.4 145 100 145 C116.6 145 130 131.5 130 115 C130 88 100 35 100 35Z"
              fill="#244C39"
              opacity="0.18"
            />
            {/* Leaf/plant growing from droplet */}
            <path
              d="M100 95 C100 95 88 78 78 72 C68 66 55 68 55 68 C55 68 62 80 72 86 C82 92 95 90 100 95Z"
              fill="#6D9976"
            />
            <path
              d="M100 95 C100 95 112 78 122 72 C132 66 145 68 145 68 C145 68 138 80 128 86 C118 92 105 90 100 95Z"
              fill="#244C39"
              opacity="0.75"
            />
            {/* Small stem */}
            <line
              x1="100"
              y1="95"
              x2="100"
              y2="115"
              stroke="#244C39"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>

          {/* Luminous circular glow aura */}
          <div className="saqya-reveal__aura" aria-hidden="true" />

          {/* Luminous diamond sparkle traveling in an elegant circular orbit */}
          {sparkleActive && !reducedMotion && (
            <div className="saqya-reveal__orbit" aria-hidden="true">
              <div className="saqya-reveal__sparkle">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="saqya-reveal__sparkle-icon"
                >
                  <path
                    d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5L12 0Z"
                    fill="#FFFFFF"
                  />
                </svg>
              </div>
            </div>
          )}
        </div>

        {/* Brand Names & Tagline */}
        <div className="saqya-reveal__brand">
          <div className="saqya-reveal__titles">
            <span className="saqya-reveal__title-ar">سقيا</span>
            <span className="saqya-reveal__title-divider">—</span>
            <span className="saqya-reveal__title-en">SAQYA</span>
          </div>

          <p className="saqya-reveal__tagline">
            {t('intro.tagline', 'Water Smart. Farm Smart.')}
          </p>
        </div>
      </div>
    </div>
  );
}
