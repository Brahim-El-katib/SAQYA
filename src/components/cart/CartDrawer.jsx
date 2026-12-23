// ==========================================================================
// SAQYA — Shopping Cart Slide-Over Drawer
// Full cart management: product list, quantity steppers, subtotal & checkout CTA
// ==========================================================================

import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingCart,
  ArrowRight,
  ArrowLeft,
  Truck,
  ShieldCheck,
  PackageCheck,
  ShoppingBag,
} from 'lucide-react';

import { useCart } from '../../contexts/CartContext';
import './CartDrawer.css';

export default function CartDrawer() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const {
    cart,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    totalItems,
    subtotal,
    deliveryFee,
    total,
    openCheckout,
  } = useCart();

  // Escape key handler
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape' && isCartOpen) closeCart();
    };
    if (isCartOpen) {
      document.addEventListener('keydown', handleKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  return (
    <div className="cart-drawer-backdrop" onClick={closeCart} role="dialog" aria-modal="true">
      <div className="cart-drawer-panel" onClick={(e) => e.stopPropagation()}>
        {/* Drawer Header */}
        <div className="cart-drawer-header">
          <div className="cart-header-title-wrap">
            <div className="cart-icon-badge">
              <ShoppingCart size={18} />
            </div>
            <div>
              <h2 className="cart-title">{t('cart.title')}</h2>
              <span className="cart-subtitle">
                {totalItems} {totalItems === 1 ? t('cart.singleItem') : t('cart.multipleItems')}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="cart-close-btn"
            onClick={closeCart}
            aria-label={t('common.close')}
          >
            <X size={20} />
          </button>
        </div>

        {/* Free Delivery Banner Indicator */}
        <div className="cart-delivery-banner">
          <Truck size={16} className="truck-icon" />
          {deliveryFee === 0 ? (
            <span>{t('cart.freeDeliveryUnlocked')}</span>
          ) : (
            <span>
              {t('cart.addForFreeDelivery', { amount: 500 - subtotal })}
            </span>
          )}
        </div>

        {/* Drawer Body: Items list or empty state */}
        <div className="cart-drawer-body">
          {cart.length === 0 ? (
            <div className="cart-empty-state">
              <div className="empty-cart-icon-circle">
                <ShoppingBag size={44} strokeWidth={1.5} />
              </div>
              <h3 className="empty-cart-title">{t('cart.emptyTitle')}</h3>
              <p className="empty-cart-desc">{t('cart.emptyDesc')}</p>
              <button type="button" className="btn-browse-store" onClick={closeCart}>
                {t('cart.browseStore')}
              </button>
            </div>
          ) : (
            <div className="cart-items-list">
              {cart.map((item) => {
                const prod = item.product;
                const name = isAr ? prod.nameAr : (i18n.language === 'en' ? (prod.nameEn || prod.nameFr) : prod.nameFr);

                return (
                  <div key={prod.id} className="cart-item-card">
                    {/* Item Thumbnail */}
                    <div className="cart-item-thumbnail">
                      {prod.image ? (
                        <img
                          src={prod.image}
                          alt={name}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            e.currentTarget.nextElementSibling.style.display = 'flex';
                          }}
                        />
                      ) : null}
                      <div
                        className="thumbnail-fallback"
                        style={{ display: prod.image ? 'none' : 'flex' }}
                      >
                        <PackageCheck size={20} />
                      </div>
                    </div>

                    {/* Item Info & Stepper */}
                    <div className="cart-item-details">
                      <div className="cart-item-header-row">
                        <h4 className="cart-item-name">{name}</h4>
                        <button
                          type="button"
                          className="btn-remove-item"
                          onClick={() => removeFromCart(prod.id)}
                          title={t('common.delete')}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>

                      <div className="cart-item-pricing">
                        <span className="unit-price">{prod.price} {prod.currency}</span>
                      </div>

                      <div className="cart-item-actions-row">
                        <div className="quantity-stepper">
                          <button
                            type="button"
                            className="btn-step"
                            onClick={() => updateQuantity(prod.id, item.quantity - 1)}
                            aria-label="Decrease"
                          >
                            <Minus size={13} />
                          </button>
                          <span className="stepper-val">{item.quantity}</span>
                          <button
                            type="button"
                            className="btn-step"
                            onClick={() => updateQuantity(prod.id, item.quantity + 1)}
                            aria-label="Increase"
                          >
                            <Plus size={13} />
                          </button>
                        </div>

                        <span className="item-subtotal-price">
                          {prod.price * item.quantity} {prod.currency}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Drawer Footer: Pricing Recap & Checkout Button */}
        {cart.length > 0 && (
          <div className="cart-drawer-footer">
            <div className="cart-summary-box">
              <div className="summary-row">
                <span>{t('cart.subtotal')}</span>
                <strong>{subtotal} MAD</strong>
              </div>
              <div className="summary-row">
                <span>{t('cart.deliveryFee')}</span>
                <span>
                  {deliveryFee === 0 ? (
                    <span className="badge-free-delivery">{t('cart.free')}</span>
                  ) : (
                    `${deliveryFee} MAD`
                  )}
                </span>
              </div>
              <div className="summary-divider" />
              <div className="summary-row summary-row--total">
                <span>{t('cart.total')}</span>
                <span className="total-val-highlight">{total} MAD</span>
              </div>
            </div>

            <div className="cart-footer-actions">
              <button
                type="button"
                className="btn-clear-cart"
                onClick={clearCart}
              >
                {t('cart.clear')}
              </button>

              <button
                type="button"
                className="btn-checkout-cta"
                onClick={openCheckout}
              >
                <span>{t('cart.checkout')}</span>
                {isAr ? <ArrowLeft size={17} /> : <ArrowRight size={17} />}
              </button>
            </div>

            <div className="cart-trust-badges">
              <span className="trust-item">
                <ShieldCheck size={14} />
                <span>{t('cart.securePayment')}</span>
              </span>
              <span className="trust-item">
                <Truck size={14} />
                <span>{t('cart.moroccoDelivery')}</span>
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
