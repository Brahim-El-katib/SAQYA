import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronRight, ChevronLeft, MessageCircle, ExternalLink, Sparkles } from 'lucide-react';
import localDatabase from '../../services/localDatabase';
import './MarketBannersCarousel.css';

export default function MarketBannersCarousel({ onOpenSellerPortal }) {
  const { i18n } = useTranslation();
  const lang = i18n.language || 'ar';
  const isAr = lang.startsWith('ar');
  const isFr = lang.startsWith('fr');
  const isEn = lang.startsWith('en');

  const [banners, setBanners] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    async function loadBanners() {
      const list = await localDatabase.getSponsoredBanners();
      setBanners(list.filter((b) => b.isActive !== false));
    }
    loadBanners();
  }, []);

  // Auto-advance every 5.5 seconds unless user hovers
  useEffect(() => {
    if (banners.length <= 1 || isPaused) return;

    timerRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 5500);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [banners.length, isPaused]);

  if (!banners.length) return null;

  const currentBanner = banners[currentIndex] || banners[0];

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const title =
    lang.startsWith('fr')
      ? currentBanner.titleFr || currentBanner.titleAr
      : lang.startsWith('en')
      ? currentBanner.titleEn || currentBanner.titleAr
      : currentBanner.titleAr;

  const subtitle =
    lang.startsWith('fr')
      ? currentBanner.subtitleFr || currentBanner.subtitleAr
      : lang.startsWith('en')
      ? currentBanner.subtitleEn || currentBanner.subtitleAr
      : currentBanner.subtitleAr;

  const badge =
    lang.startsWith('fr')
      ? currentBanner.badgeFr || currentBanner.badgeAr
      : lang.startsWith('en')
      ? currentBanner.badgeEn || currentBanner.badgeAr
      : currentBanner.badgeAr;

  const handleBannerAction = () => {
    if (currentBanner.targetUrl === '/seller-portal' && onOpenSellerPortal) {
      onOpenSellerPortal();
      return;
    }
    if (currentBanner.whatsapp) {
      const waUrl = `https://wa.me/${currentBanner.whatsapp}?text=${encodeURIComponent(
        `السلام عليكم، شفت إشهار ${title} في منصة سُقيا وبغيت نعرف تفاصيل أكثر.`
      )}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div
      className="market-carousel-wrap"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      role="region"
      aria-label="Sponsored Marketplace Ads Carousel"
    >
      <div
        className="market-carousel-slide"
        style={{
          backgroundImage: `linear-gradient(to right, rgba(10, 25, 17, 0.92) 0%, rgba(10, 25, 17, 0.6) 60%, rgba(10, 25, 17, 0.4) 100%), url(${currentBanner.image})`,
        }}
      >
        <div className="market-carousel-content">
          {badge && (
            <div className="market-carousel-badge">
              <Sparkles size={14} />
              <span>{badge}</span>
            </div>
          )}

          <h2 className="market-carousel-title">{title}</h2>
          <p className="market-carousel-subtitle">{subtitle}</p>

          <div className="market-carousel-actions">
            <button
              type="button"
              className="market-carousel-btn primary"
              onClick={handleBannerAction}
            >
              {currentBanner.whatsapp ? (
                <>
                  <MessageCircle size={16} />
                  <span>{isAr ? 'تواصل واتساب مباشر' : (isFr ? 'WhatsApp Direct' : 'Direct WhatsApp')}</span>
                </>
              ) : (
                <>
                  <ExternalLink size={16} />
                  <span>{isAr ? 'اكتشف العرض الآن' : (isFr ? 'Découvrir l’offre' : 'Explore Offer Now')}</span>
                </>
              )}
            </button>

            {onOpenSellerPortal && (
              <button
                type="button"
                className="market-carousel-btn secondary"
                onClick={onOpenSellerPortal}
              >
                <span>{isAr ? 'أعلن معنا / افتح متجرك' : (isFr ? 'Annoncer / Ouvrir boutique' : 'Advertise / Open Store')}</span>
              </button>
            )}
          </div>
        </div>

        {/* Navigation arrows */}
        {banners.length > 1 && (
          <div className="market-carousel-controls">
            <button
              type="button"
              className="market-carousel-arrow"
              onClick={isAr ? handleNext : handlePrev}
              aria-label="Previous slide"
            >
              {isAr ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
            </button>
            <button
              type="button"
              className="market-carousel-arrow"
              onClick={isAr ? handlePrev : handleNext}
              aria-label="Next slide"
            >
              {isAr ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
            </button>
          </div>
        )}

        {/* Pagination Dots */}
        {banners.length > 1 && (
          <div className="market-carousel-dots">
            {banners.map((b, idx) => (
              <button
                key={b.id || idx}
                type="button"
                className={`market-carousel-dot ${idx === currentIndex ? 'active' : ''}`}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
