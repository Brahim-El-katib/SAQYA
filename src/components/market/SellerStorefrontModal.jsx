import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  X,
  BadgeCheck,
  MapPin,
  Phone,
  MessageCircle,
  Package,
  Calendar,
  Share2,
} from 'lucide-react';
import localDatabase from '../../services/localDatabase';
import { getSellerPack } from '../../data/sellerPacks';
import './SellerStorefrontModal.css';

export default function SellerStorefrontModal({ storeId, onClose, onProductClick }) {
  const { i18n } = useTranslation();
  const lang = i18n.language || 'ar';
  const isAr = lang.startsWith('ar');
  const isFr = lang.startsWith('fr');
  const isEn = lang.startsWith('en');

  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStoreDetails() {
      if (!storeId) return;
      setLoading(true);
      const storeData = await localDatabase.getStoreById(storeId);
      setStore(storeData);

      // Only load this store's real products
      const storeProds = await localDatabase.getStoreProducts(storeId);
      setProducts(storeProds);
      setLoading(false);
    }
    fetchStoreDetails();
  }, [storeId]);

  if (!storeId) return null;

  const pack = getSellerPack(store?.packId);
  const isVerified = store?.isVerified || pack.hasVerifiedBadge;
  const usernameHandle = store?.storeName
    ? `@${store.storeName.replace(/[^\w\u0621-\u064A]/g, '_').toLowerCase().slice(0, 20)}`
    : '@store';

  const handleWhatsApp = async (prodObj = null) => {
    const phone = store?.whatsapp || store?.phone || '212661234567';
    const prodName = typeof prodObj === 'string' ? prodObj : prodObj?.nameAr || prodObj?.nameFr || '';

    // Automatically record real buyer order/inquiry in store database
    if (prodObj && store?.id) {
      try {
        await localDatabase.createSellerOrder({
          storeId: store.id,
          productId: typeof prodObj === 'object' ? prodObj.id : null,
          productName: prodName,
          quantity: 1,
          totalPriceMAD: typeof prodObj === 'object' ? prodObj.price || 0 : 0,
          buyerName: 'مشتري عبر واتساب',
          buyerPhone: '',
          buyerCity: store.city || 'المغرب',
          buyerNotes: 'طلب تواصل مباشر وفوري من صفحة المتجر',
          paymentMethod: 'cash_on_delivery',
          status: 'pending',
        });
      } catch (err) {
        console.warn('Error recording inquiry:', err);
      }
    }

    const text = prodName
      ? `السلام عليكم، شفت هاد المنتوج [${prodName}] فالمتجر ديالك [${store?.storeName}] فمنصة سُقيا وبغيت نتواصل معاك للشراء والتوصيل.`
      : `السلام عليكم، شفت المتجر ديالكم [${store?.storeName}] في منصة سُقيا الفلاحية وبغيت نسولكم على المنتجات المتوفرة.`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="storefront-modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="storefront-modal-container discord-style" onClick={(e) => e.stopPropagation()}>
        {/* Top Cover Banner (Discord Style) */}
        <div
          className="storefront-discord-banner"
          style={{
            backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.2) 0%, rgba(15, 23, 42, 0.75) 100%), url(${
              store?.banner ||
              'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1200&q=80'
            })`,
          }}
        >
          <button
            type="button"
            className="storefront-discord-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Discord-style Header Body */}
        <div className="storefront-discord-header">
          {/* Overlapping Avatar */}
          <div className="storefront-avatar-container">
            <img
              src={
                store?.logo ||
                'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=200&q=80'
              }
              alt={store?.storeName}
              className="storefront-discord-avatar"
            />
            <span className="storefront-online-dot" title="متجر نشط حالياً" />
          </div>

          {/* Quick Actions (WhatsApp + Call) */}
          <div className="storefront-header-actions">
            <button
              type="button"
              className="discord-btn whatsapp"
              onClick={() => handleWhatsApp()}
            >
              <MessageCircle size={16} />
              <span>{isAr ? 'واتساب مباشر' : (isFr ? 'WhatsApp Direct' : 'Direct WhatsApp')}</span>
            </button>
            {store?.phone && (
              <a href={`tel:${store.phone}`} className="discord-btn phone">
                <Phone size={16} />
                <span>{isAr ? 'اتصال: ' : (isFr ? 'Appel : ' : 'Call: ')}{store.phone}</span>
              </a>
            )}
          </div>
        </div>

        {/* Profile Info Row */}
        <div className="storefront-profile-details">
          <div className="storefront-name-row">
            <h2 className="storefront-main-name">{store?.storeName}</h2>
            {isVerified && (
              <span className="storefront-verified-blue-badge" title={isAr ? 'بائع موثق بالشارة الزرقاء VIP' : 'Vendeur Certifié VIP'}>
                <BadgeCheck size={18} />
              </span>
            )}
          </div>

          <div className="storefront-handle-row">
            <span className="storefront-handle">{usernameHandle}</span>
            <span className="storefront-separator">•</span>
            <span className="storefront-location">
              <MapPin size={13} />
              <span>{store?.city || (isAr ? 'المغرب' : 'Maroc')}</span>
            </span>
            <span className="storefront-separator">•</span>
            <span className="storefront-joined">
              <Calendar size={13} />
              <span>{isAr ? 'فلاح معتمد' : (isFr ? 'Agriculteur Certifié' : 'Certified Farmer')}</span>
            </span>
          </div>

          {store?.bio && (
            <p className="storefront-discord-bio">{store.bio}</p>
          )}

          {/* Products Count Header */}
          <div className="storefront-tabs-bar">
            <div className="storefront-tab-item active">
              <Package size={16} />
              <span>{isAr ? `المنتجات المعروضة (${products.length})` : (isFr ? `Produits en vitrine (${products.length})` : `Listed Products (${products.length})`)}</span>
            </div>
          </div>
        </div>

        {/* Products Grid (Facebook Marketplace Style) */}
        <div className="storefront-products-catalog">
          {loading ? (
            <div className="storefront-loading">{isAr ? 'جاري تحميل المعروضات...' : (isFr ? 'Chargement des produits...' : 'Loading products...')}</div>
          ) : products.length === 0 ? (
            <div className="storefront-empty-msg">
              <Package size={36} color="#94A3B8" />
              <p>{isAr ? 'لم يقم المتجر بنشر منتجات بعد.' : (isFr ? 'Aucun produit publié pour le moment.' : 'No products published yet.')}</p>
            </div>
          ) : (
            <div className="fb-marketplace-grid">
              {products.map((p) => {
                const pName =
                  lang.startsWith('fr')
                    ? p.nameFr || p.nameAr
                    : lang.startsWith('en')
                    ? p.nameEn || p.nameAr
                    : p.nameAr;

                return (
                  <div
                    key={p.id}
                    className="fb-product-card"
                    onClick={() => onProductClick && onProductClick(p)}
                  >
                    <div className="fb-prod-img-wrap">
                      <img src={p.image} alt={pName} className="fb-prod-img" />
                      <span className="fb-prod-price-chip">{p.price} {isAr ? 'درهم' : 'MAD'}</span>
                    </div>

                    <div className="fb-prod-content">
                      <h4 className="fb-prod-title">{pName}</h4>
                      <p className="fb-prod-sub">{store?.city || (isAr ? 'المغرب' : 'Maroc')}</p>

                      <button
                        type="button"
                        className="fb-prod-wa-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleWhatsApp(p);
                        }}
                        title={isAr ? 'طلب عبر واتساب' : (isFr ? 'Commander via WhatsApp' : 'Order via WhatsApp')}
                      >
                        <MessageCircle size={14} />
                        <span>{isAr ? 'طلب فوري' : (isFr ? 'Commander' : 'Order Now')}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
