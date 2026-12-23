// ==========================================================================
// SAQYA — Agricultural Supply Checkout Modal Flow
// Farmer delivery details, payment methods, order validation & confirmation
// ==========================================================================

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  X,
  CheckCircle,
  Truck,
  CreditCard,
  Banknote,
  Building,
  MapPin,
  Phone,
  User,
  ShieldCheck,
  Printer,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  Calendar,
  Sparkles,
} from 'lucide-react';

import { useCart } from '../../contexts/CartContext';
import './CheckoutModal.css';

const MOROCCO_REGIONS = [
  { id: 'souss', ar: 'شتوكة آيت باها / أكادير (سوس-ماسة)', fr: 'Chtouka Aït Baha / Agadir (Souss-Massa)', en: 'Chtouka Ait Baha / Agadir (Souss-Massa)' },
  { id: 'marrakech', ar: 'الحوز / مراكش (مراكش-آسفي)', fr: 'Al Haouz / Marrakech (Marrakech-Safi)', en: 'Al Haouz / Marrakech (Marrakech-Safi)' },
  { id: 'oriental', ar: 'بركان / وجدة (جهة الشرق)', fr: 'Berkane / Oujda (L\'Oriental)', en: 'Berkane / Oujda (Oriental)' },
  { id: 'gharb', ar: 'الغرب / القنيطرة (الرباط-سلا-القنيطرة)', fr: 'Gharb / Kénitra (Rabat-Salé-Kénitra)', en: 'Gharb / Kenitra (Rabat-Sale-Kenitra)' },
  { id: 'saiss', ar: 'سايس / مكناس وفاس (فاس-مكناس)', fr: 'Saïss / Meknès & Fès (Fès-Meknès)', en: 'Saiss / Meknes & Fes (Fes-Meknes)' },
  { id: 'tadla', ar: 'تادلة / بني ملال (بني ملال-خنيفرة)', fr: 'Tadla / Béni Mellal (Béni Mellal-Khénifra)', en: 'Tadla / Beni Mellal (Beni Mellal-Khenifra)' },
  { id: 'north', ar: 'العرائش / طنجة (طنجة-تطوان-الحسيمة)', fr: 'Larache / Tanger (Tanger-Tétouan)', en: 'Larache / Tangier (Tangier-Tetouan)' },
  { id: 'other', ar: 'منطقة فلاحية أخرى بالمغرب', fr: 'Autre région agricole au Maroc', en: 'Other agricultural region in Morocco' },
];

export default function CheckoutModal() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const {
    cart,
    subtotal,
    deliveryFee,
    total,
    isCheckoutOpen,
    closeCheckout,
    submitOrder,
  } = useCart();

  // Step: 'form' | 'success'
  const [step, setStep] = useState('form');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  // Form State
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [region, setRegion] = useState('souss');
  const [farmAddress, setFarmAddress] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState('farm_express');
  const [paymentMethod, setPaymentMethod] = useState('cash_on_delivery');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  if (!isCheckoutOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !farmAddress.trim()) {
      setError(t('checkout.requiredFieldsError') || 'يرجى ملء جميع الحقول الإلزامية');
      return;
    }

    const order = submitOrder({
      fullName: fullName.trim(),
      phone: phone.trim(),
      region,
      farmAddress: farmAddress.trim(),
      deliveryMethod,
      paymentMethod,
      notes: notes.trim(),
    });

    if (order) {
      setConfirmedOrder(order);
      setStep('success');
      setError('');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleFinish = () => {
    setStep('form');
    setConfirmedOrder(null);
    closeCheckout();
  };

  return (
    <div className="checkout-modal-backdrop" role="dialog" aria-modal="true">
      <div className="checkout-modal-container">
        {/* Header */}
        <div className="checkout-header">
          <div className="checkout-header-title-wrap">
            <div className="checkout-icon-badge">
              {step === 'success' ? <CheckCircle size={20} /> : <Truck size={20} />}
            </div>
            <div>
              <h2 className="checkout-title">
                {step === 'success' ? t('checkout.confirmedTitle') : t('checkout.title')}
              </h2>
              <p className="checkout-subtitle">
                {step === 'success'
                  ? t('checkout.confirmedSubtitle')
                  : t('checkout.subtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="checkout-close-btn"
            onClick={handleFinish}
            aria-label={t('common.close')}
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        {step === 'form' ? (
          <form className="checkout-form-grid" onSubmit={handleSubmit}>
            {/* Left/Main Column: Delivery & Payment Details */}
            <div className="checkout-fields-panel">
              {error && (
                <div className="checkout-error-banner" role="alert">
                  {error}
                </div>
              )}

              {/* Section 1: Farmer & Contact Info */}
              <div className="checkout-section">
                <div className="checkout-section-header">
                  <User size={16} />
                  <span>{t('checkout.farmerDetails')}</span>
                </div>

                <div className="checkout-form-row">
                  <div className="checkout-input-group">
                    <label htmlFor="farmer-name">
                      {t('checkout.fullName')} <span className="req">*</span>
                    </label>
                    <input
                      id="farmer-name"
                      type="text"
                      className="checkout-input"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="مثال: محمد بن علي"
                      required
                    />
                  </div>

                  <div className="checkout-input-group">
                    <label htmlFor="farmer-phone">
                      {t('checkout.phone')} <span className="req">*</span>
                    </label>
                    <input
                      id="farmer-phone"
                      type="tel"
                      className="checkout-input"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="06 XX XX XX XX"
                      dir="ltr"
                      required
                    />
                  </div>
                </div>

                <div className="checkout-input-group">
                  <label htmlFor="farmer-region">
                    {t('checkout.region')} <span className="req">*</span>
                  </label>
                  <select
                    id="farmer-region"
                    className="checkout-select"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                  >
                    {MOROCCO_REGIONS.map((r) => (
                      <option key={r.id} value={r.id}>
                        {isAr ? r.ar : (i18n.language === 'en' ? (r.en || r.fr) : r.fr)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="checkout-input-group">
                  <label htmlFor="farm-address">
                    {t('checkout.farmAddress')} <span className="req">*</span>
                  </label>
                  <textarea
                    id="farm-address"
                    rows="2"
                    className="checkout-textarea"
                    value={farmAddress}
                    onChange={(e) => setFarmAddress(e.target.value)}
                    placeholder={
                      isAr
                        ? 'اسم الضيعة، الدوار، أو رقم الطريق والمنطقة الفلاحية...'
                        : (i18n.language === 'en'
                            ? 'Farm name, village, road or agricultural zone...'
                            : 'Nom du domaine, douar ou zone agricole...')
                    }
                    required
                  />
                </div>
              </div>

              {/* Section 2: Delivery Method */}
              <div className="checkout-section">
                <div className="checkout-section-header">
                  <Truck size={16} />
                  <span>{t('checkout.deliveryMethod')}</span>
                </div>

                <div className="delivery-options-grid">
                  <label
                    className={`delivery-option-card ${deliveryMethod === 'farm_express' ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="deliveryMethod"
                      value="farm_express"
                      checked={deliveryMethod === 'farm_express'}
                      onChange={() => setDeliveryMethod('farm_express')}
                    />
                    <div className="delivery-card-content">
                      <div className="delivery-card-title">
                        <Truck size={18} />
                        <strong>{t('checkout.directToFarm')}</strong>
                      </div>
                      <p className="delivery-card-desc">
                        {t('checkout.directToFarmDesc')}
                      </p>
                    </div>
                  </label>

                  <label
                    className={`delivery-option-card ${deliveryMethod === 'relay_agency' ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="deliveryMethod"
                      value="relay_agency"
                      checked={deliveryMethod === 'relay_agency'}
                      onChange={() => setDeliveryMethod('relay_agency')}
                    />
                    <div className="delivery-card-content">
                      <div className="delivery-card-title">
                        <Building size={18} />
                        <strong>{t('checkout.relayAgency')}</strong>
                      </div>
                      <p className="delivery-card-desc">
                        {t('checkout.relayAgencyDesc')}
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Section 3: Payment Method */}
              <div className="checkout-section">
                <div className="checkout-section-header">
                  <Banknote size={16} />
                  <span>{t('checkout.paymentMethod')}</span>
                </div>

                <div className="payment-options-grid">
                  <label
                    className={`payment-option-card ${paymentMethod === 'cash_on_delivery' ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cash_on_delivery"
                      checked={paymentMethod === 'cash_on_delivery'}
                      onChange={() => setPaymentMethod('cash_on_delivery')}
                    />
                    <div className="payment-card-body">
                      <Banknote size={20} className="payment-icon" />
                      <div>
                        <strong>{t('checkout.cashOnDelivery')}</strong>
                        <p>{t('checkout.cashOnDeliveryDesc')}</p>
                      </div>
                    </div>
                  </label>

                  <label
                    className={`payment-option-card ${paymentMethod === 'card' ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="card"
                      checked={paymentMethod === 'card'}
                      onChange={() => setPaymentMethod('card')}
                    />
                    <div className="payment-card-body">
                      <CreditCard size={20} className="payment-icon" />
                      <div>
                        <strong>{t('checkout.creditCard')}</strong>
                        <p>{t('checkout.creditCardDesc')}</p>
                      </div>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            {/* Right Column: Order Summary & Confirmation CTA */}
            <div className="checkout-recap-panel">
              <h3 className="recap-title">{t('checkout.orderSummary')}</h3>

              <div className="recap-items-scroll">
                {cart.map((item) => {
                  const prod = item.product;
                  const name = isAr ? prod.nameAr : (i18n.language === 'en' ? (prod.nameEn || prod.nameFr) : prod.nameFr);

                  return (
                    <div key={prod.id} className="recap-item-row">
                      <div className="recap-item-thumb">
                        {prod.image ? <img src={prod.image} alt={name} /> : <ShoppingBag size={18} />}
                      </div>
                      <div className="recap-item-info">
                        <span className="recap-item-name">{name}</span>
                        <span className="recap-item-qty">
                          {item.quantity} × {prod.price} MAD
                        </span>
                      </div>
                      <strong className="recap-item-total">
                        {prod.price * item.quantity} MAD
                      </strong>
                    </div>
                  );
                })}
              </div>

              <div className="recap-pricing-table">
                <div className="recap-pricing-row">
                  <span>{t('cart.subtotal')}</span>
                  <span>{subtotal} MAD</span>
                </div>
                <div className="recap-pricing-row">
                  <span>{t('cart.deliveryFee')}</span>
                  <span>{deliveryFee === 0 ? t('cart.free') : `${deliveryFee} MAD`}</span>
                </div>
                <div className="recap-divider" />
                <div className="recap-pricing-row recap-total-row">
                  <span>{t('cart.total')}</span>
                  <span className="recap-final-price">{total} MAD</span>
                </div>
              </div>

              <button type="submit" className="btn-confirm-order">
                <CheckCircle size={18} />
                <span>{t('checkout.confirmOrderNow')}</span>
              </button>

              <div className="checkout-safety-notice">
                <ShieldCheck size={16} />
                <span>{t('checkout.guaranteeNotice')}</span>
              </div>
            </div>
          </form>
        ) : (
          /* Confirmation Success Screen */
          <div className="checkout-success-view">
            <div className="success-badge-circle">
              <Sparkles size={36} />
            </div>

            <h3 className="success-title">{t('checkout.successTitle')}</h3>
            <p className="success-desc">{t('checkout.successDesc')}</p>

            <div className="success-order-card">
              <div className="order-card-row">
                <span className="order-row-label">{t('checkout.orderRef')}:</span>
                <strong className="order-row-val order-ref-tag">{confirmedOrder?.id}</strong>
              </div>

              <div className="order-card-row">
                <span className="order-row-label">{t('checkout.totalAmount')}:</span>
                <strong className="order-row-val total-green">{confirmedOrder?.total} MAD</strong>
              </div>

              <div className="order-card-row">
                <span className="order-row-label">{t('checkout.estimatedDelivery')}:</span>
                <span className="order-row-val">{t('checkout.within48h')}</span>
              </div>

              <div className="order-card-row">
                <span className="order-row-label">{t('checkout.recipient')}:</span>
                <span className="order-row-val">
                  {confirmedOrder?.farmer?.fullName} ({confirmedOrder?.farmer?.phone})
                </span>
              </div>

              <div className="order-card-row">
                <span className="order-row-label">{t('checkout.deliveryAddress')}:</span>
                <span className="order-row-val">{confirmedOrder?.farmer?.farmAddress}</span>
              </div>
            </div>

            <div className="success-actions-row">
              <button type="button" className="btn-print-receipt" onClick={handlePrint}>
                <Printer size={16} />
                <span>{t('checkout.printReceipt')}</span>
              </button>

              <button type="button" className="btn-continue-shopping" onClick={handleFinish}>
                <span>{t('checkout.continueShopping')}</span>
                {isAr ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
