// ==========================================================================
// SAQYA — Official Seller Subscription Plans & Advertisement Packages Page
// Displays the 3 Moroccan Agri-Marketplace Tiers:
// 1. Pack Starter (Lancement)
// 2. Pack Pro Ads (Promotion & Publicités Ads) [Recommandé]
// 3. Pack Mega VIP (Le Grand Pack: الشارة الزرقاء + البانر العريض + صدارة البحث)
// ==========================================================================

import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Check,
  Sparkles,
  BadgeCheck,
  Store,
  TrendingUp,
  Megaphone,
  ShieldCheck,
  MessageCircle,
  HelpCircle,
  ArrowRight,
  ArrowLeft,
  Zap,
  Phone,
  Layers,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import localDatabase from '../../services/localDatabase';
import InstagramVerifiedBadge from '../../components/common/InstagramVerifiedBadge';
import './SellerPacks.css';

export default function SellerPacks() {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const { showToast } = useNotifications();

  const lang = i18n.language || 'ar';
  const isAr = lang.startsWith('ar');
  const isFr = lang.startsWith('fr');
  const isEn = lang.startsWith('en');

  // Billing cycle: 'monthly' | 'annual' (20% discount on annual)
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [activeFaq, setActiveFaq] = useState(null);
  const [myStore, setMyStore] = useState(null);
  const [upgradingPackId, setUpgradingPackId] = useState(null);

  // Load user store on mount
  useMemo(async () => {
    if (user?.id) {
      const s = await localDatabase.getStoreByUserId(user.id);
      setMyStore(s);
    }
  }, [user]);

  // The 3 official seller packs requested by the user
  const PACKS = [
    {
      id: 'starter',
      key: 'starter',
      tierAr: 'باقة الفلاح والانطلاق',
      tierFr: 'Pack Starter (Lancement)',
      tierEn: 'Starter Pack',
      taglineAr: 'بداية مثالية للفلاحين والتعاونيات لعرض المنتجات في السوق المحلي',
      taglineFr: 'Idéal pour démarrer la vente en ligne et recevoir des commandes',
      taglineEn: 'Perfect for farmers and small cooperatives starting out',
      monthlyPrice: 149,
      annualPrice: 1430, // ~119 MAD/month
      color: '#16a34a',
      popular: false,
      dailyLimit: 3,
      hasVerified: false,
      hasAds: false,
      hasBillboard: false,
      featuresAr: [
        'نشر حتى 3 منتجات جديدة يومياً في سوق سُقيا',
        'ظهور قياسي في الكاتالوج وتصنيف المنتجات الفلاحية',
        'زر واتساب مباشر للطلبات مع رسالة معبأة مسبقاً',
        'لوحة تحكم أساسية بالمبيعات وتتبع أرباح المتجر',
        'حد أقصى يصل إلى 500 مشاهدة لمنتجاتك يومياً',
        'إشعارات فورية عند نقر المشترين على رقم الهاتف',
      ],
      featuresFr: [
        'Publication de jusqu’à 3 nouveaux produits par jour',
        'Affichage standard dans le catalogue de la marketplace',
        'Bouton WhatsApp direct avec message de commande pré-rempli',
        'Tableau de bord de suivi des ventes et bénéfices',
        'Visibilité jusqu’à 500 vues par jour sur vos articles',
        'Notifications instantanées pour chaque prospect',
      ],
      featuresEn: [
        'Publish up to 3 new products daily in the marketplace',
        'Standard category and catalog visibility',
        'Direct WhatsApp button with pre-filled order text',
        'Basic sales and orders tracking dashboard',
        'Up to 500 daily impressions on your product cards',
        'Instant alerts on incoming buyer inquiries',
      ],
    },
    {
      id: 'pro',
      key: 'pro',
      tierAr: 'باقة التاجر المحترف والإعلانات (Pro Ads)',
      tierFr: 'Pack Pro Vendeur (+ Publicités Ads)',
      tierEn: 'Pro Seller Pack (+ Ads)',
      taglineAr: 'الباقة الموصى بها لتجار المعدات، الطاقة الشمسية، والأسمدة الراغبين في مضاعفة المبيعات',
      taglineFr: 'Le choix recommandé pour booster votre visibilité avec des annonces sponsorisées',
      taglineEn: 'Most popular choice for agricultural suppliers seeking fast sales growth',
      monthlyPrice: 299,
      annualPrice: 2870, // ~239 MAD/month
      color: '#2563eb',
      popular: true,
      dailyLimit: 5,
      hasVerified: false,
      hasAds: true,
      hasBillboard: false,
      featuresAr: [
        'نشر حتى 5 منتجات جديدة يومياً في السوق',
        'أسبقية الظهور: منتجاتك تسبق الحسابات العادية في البحث',
        'إشهار وإعلانات ممولة في تصنيفك الفلاحي (Sponsored Ads)',
        'شارة تاجر معتمد في كل بطاقة منتوج تكسب ثقة المشترين',
        'لوحة تحكم متقدمة بمعدل الأرباح وإحصائيات الزبناء والطلبيات',
        'إشعارات فورية بنقرات الزبناء ومراسلاتهم على واتساب',
        'تخصيص كامل لواجهة المتجر وشعار العلامة التجارية',
      ],
      featuresFr: [
        'Publication jusqu’à 5 nouveaux produits par jour',
        'Affichage prioritaire devant les comptes standards',
        'Campagne de publicités sponsorisées dans votre catégorie (Ads)',
        'Badge Vendeur Agréé sur chaque produit pour rassurer les clients',
        'Tableau de bord avancé des marges, bénéfices et commandes',
        'Notifications instantanées de prospects WhatsApp',
        'Personnalisation complète du logo et de la bannière',
      ],
      featuresEn: [
        'Post up to 5 new products daily in the catalog',
        'Priority search ranking ahead of standard sellers',
        'Sponsored category advertisements and boosted reach',
        'Approved Seller badge on each card to build buyer trust',
        'Advanced revenue, profit margin, and orders analytics',
        'Instant notifications on buyer WhatsApp inquiries',
        'Full storefront customization with custom banner & logo',
      ],
    },
    {
      id: 'mega_vip',
      key: 'mega_vip',
      tierAr: 'الباقة الكبرى المتكاملة (Mega VIP + Grand Ads)',
      tierFr: 'Pack Méga VIP Intégral (+ Grand Ads)',
      tierEn: 'Mega VIP All-Inclusive (+ Grand Ads)',
      taglineAr: 'الباقة الملكية الكبرى: الشارة الزرقاء الموثقة، البانر العريض في الواجهة، وصدارة نتائج البحث',
      taglineFr: 'L’offre premium tout compris : Badge Bleu Vérifié, Grand Carousel et Position #1',
      taglineEn: 'The ultimate enterprise plan: Verified Blue Badge, Billboard Carousel & #1 Search Rank',
      monthlyPrice: 799,
      annualPrice: 7670, // ~639 MAD/month
      color: '#d97706',
      popular: false,
      dailyLimit: 15,
      hasVerified: true,
      hasAds: true,
      hasBillboard: true,
      featuresAr: [
        'الشارة الزرقاء الرسمية الموثقة (Blue Checkmark) على المتجر وجميع المنتجات',
        'البانر الإعلاني العريض في واجهة السوق (Carousel Billboard Ad) أمام 100% من الزوار',
        'الصدارة المطلقة في محرك البحث (#1 في كل التصنيفات الفلاحية)',
        'نشر حتى 15 منتوجاً جديداً يومياً في السوق',
        'صفحة متجر فيترين مخصصة مستقلة برابط مباشر خاص بك',
        'دعم فني وتجاري هاتفي مخصص 7/7 مع مستشار فلاحي خاص',
        'إحصائيات تفصيلية لمعدل التحويل والنقرات ومصادر الزيارات',
      ],
      featuresFr: [
        'Badge Bleu Officiel de Vérification sur la boutique et tous les produits',
        'Bannière géante en tête de marché (Grand Carousel Billboard) visible par tous',
        'Positionnement Numéro 1 garanti dans les recherches et catégories',
        'Publication jusqu’à 15 nouveaux produits par jour',
        'Page vitrine dédiée avec lien direct personnalisé pour vos clients',
        'Assistance téléphonique prioritaire 7j/7 avec conseiller dédié',
        'Rapports détaillés de conversions, clics et provenance des acheteurs',
      ],
      featuresEn: [
        'Official Blue Verification Badge on store profile and all product cards',
        'Top marketplace Billboard Carousel Ad displayed to 100% of visitors',
        'Guaranteed #1 absolute top search rank across all categories',
        'Post up to 15 new products daily in the catalog',
        'Dedicated branded storefront with custom link to share anywhere',
        'Dedicated 7/7 priority phone and commercial advisory support',
        'Deep analytics on conversion rates, clicks, and visitor channels',
      ],
    },
  ];

  // FAQs
  const FAQS = [
    {
      qAr: 'كيف يتم تفعيل الباقة بعد الاشتراك؟',
      qFr: 'Comment s’active le forfait après le choix ?',
      aAr: 'التفعيل فوري ومباشر! بمجرد اختيار الباقة يتم ترقية حساب متجرك، زيادة حد المنتجات اليومي، وإضافة الشارات المعتمدة تلقائياً.',
      aFr: 'L’activation est immédiate ! Votre limite de produits quotidienne est relevée et vos badges sont ajoutés instantanément.',
    },
    {
      qAr: 'ما هي طرق الدفع المتاحة للاشتراك في الباقات؟',
      qFr: 'Quels sont les modes de paiement disponibles ?',
      aAr: 'يمكنك الدفع عبر التحويل البنكي المباشر (Virement bancaire)، عبر شيك بنكي، أو الدفع نقداً عند تأكيد الباقة مع مستشار سُقيا التجاري.',
      aFr: 'Paiement par virement bancaire, chèque ou règlement auprès de notre conseiller commercial SAQYA.',
    },
    {
      qAr: 'كيف تساعدني باقة الإعلانات Pro Ads والباقة الكبرى Mega VIP على البيع؟',
      qFr: 'Comment les packs Pro Ads et Méga VIP améliorent mes ventes ?',
      aAr: 'تضمن لك هذه الباقات الظهور أولاً قبل جميع المنافسين، مع ظهور عروضك في البانر الإعلاني العريض في أعلى صفحة السوق، مما يضاعف عدد الاتصالات وطلبات واتساب بنسبة تفوق 300%.',
      aFr: 'Ces forfaits garantissent l’affichage en tête de liste et dans le grand carrousel publicitaire, multipliant vos demandes WhatsApp par 3.',
    },
    {
      qAr: 'هل يمكنني تغيير أو ترقية باقتي في أي وقت؟',
      qFr: 'Puis-je changer ou surclasser mon forfait à tout moment ?',
      aAr: 'نعم بالتأكيد! يمكنك الترقية إلى باقة أعلى في أي وقت، وسيتم احتساب فارق الأيام تلقائياً دون أي مصاريف إضافية.',
      aFr: 'Absolument ! Vous pouvez surclasser votre forfait à tout moment en conservant vos avantages.',
    },
  ];

  // Handle Pack Upgrade Request (Sends interactive request for Admin approval)
  const handleSelectPack = async (pack) => {
    setUpgradingPackId(pack.id);
    try {
      const price = billingCycle === 'annual' ? pack.annualPrice : pack.monthlyPrice;
      const duration = billingCycle === 'annual' ? (isAr ? 'سنوي (خصم 20%)' : 'Annuel') : (isAr ? 'شهري' : 'Mensuel');
      const req = await localDatabase.createMarketOfferRequest({
        type: 'seller_pack',
        offerKey: pack.id,
        offerTitleAr: pack.tierAr,
        offerTitleFr: pack.tierFr,
        storeId: myStore?.id || null,
        storeName: myStore?.storeName || user?.user_metadata?.farm_name || 'متجر فلاحي',
        requesterName: user?.user_metadata?.full_name || 'فلاح سُقيا',
        phone: user?.user_metadata?.phone || myStore?.phone || '0661234567',
        city: myStore?.city || user?.user_metadata?.province || 'المغرب',
        priceMAD: price,
        duration: duration,
        durationDays: billingCycle === 'annual' ? 365 : 30,
      });

      showToast(
        isAr
          ? `تم إرسال طلب الاشتراك في [${pack.tierAr}] بنجاح (رقم ${req.id})، وهو قيد المراجعة والمصادقة من إدارة سُقيا ماركت.`
          : `Votre demande pour le [${pack.tierFr}] a été envoyée et est en attente de validation par l'administration.`,
        'info'
      );
    } catch (err) {
      showToast(isAr ? 'حدث خطأ أثناء إرسال طلب الاشتراك' : 'Erreur lors de l’envoi de la demande', 'error');
    } finally {
      setUpgradingPackId(null);
    }
  };

  const handleWhatsAppInquiry = (pack) => {
    const text = isAr
      ? `السلام عليكم فريق سُقيا، أرغب في الاستفسار والاشتراك في [${pack.tierAr}] بقيمة [${billingCycle === 'annual' ? pack.annualPrice + ' درهم / سنوياً' : pack.monthlyPrice + ' درهم / شهرياً'}]. المرجو تزويدي بتفاصيل التفعيل.`
      : `Bonjour l’équipe SAQYA, je souhaite souscrire au [${pack.tierFr}]. Merci de me transmettre les détails d’activation.`;
    window.open(`https://wa.me/212661234567?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="seller-packs-page">
      {/* ═══ HERO BANNER ═══ */}
      <section className="sp-hero-section">
        <div className="sp-hero-badge">
          <Sparkles size={14} />
          <span>{isAr ? 'عروض وتخفيضات تجار سُقيا 2026' : (isFr ? 'Offres & Forfaits Commerçants 2026' : 'Merchant Plans 2026')}</span>
        </div>

        <h1 className="sp-hero-title">
          {isAr
            ? 'باقات وعروض تجار سُقيا ماركت — SAQYA GROW & ADS'
            : (isFr
            ? 'Forfaits Vendeurs & Packs Publicitaires — SAQYA GROW'
            : 'SAQYA Merchant Plans & Ads Packages')}
        </h1>

        <p className="sp-hero-subtitle">
          {isAr
            ? 'اختر الباقة المثالية لترقية متجرك الفلاحي، مضاعفة مبيعاتك، ونشر إعلاناتك أمام آلاف الفلاحين والمستثمرين الزراعيين في المغرب.'
            : (isFr
            ? 'Développez votre boutique agricole, touchez des milliers d’agriculteurs marocains et boostez vos ventes avec nos forfaits et bannières publicitaires.'
            : 'Scale your agri-store, reach thousands of verified farmers across Morocco, and maximize your revenue with our merchant ads packages.')}
        </p>

        {/* Billing Cycle Toggle */}
        <div className="sp-billing-toggle-wrap">
          <div className="sp-toggle-pill">
            <button
              type="button"
              className={`sp-toggle-btn ${billingCycle === 'monthly' ? 'active' : ''}`}
              onClick={() => setBillingCycle('monthly')}
            >
              {isAr ? 'اشتراك شهري' : (isFr ? 'Facturation Mensuelle' : 'Monthly')}
            </button>
            <button
              type="button"
              className={`sp-toggle-btn ${billingCycle === 'annual' ? 'active' : ''}`}
              onClick={() => setBillingCycle('annual')}
            >
              <span>{isAr ? 'اشتراك سنوي' : (isFr ? 'Facturation Annuelle' : 'Annual')}</span>
              <span className="sp-discount-pill">{isAr ? 'خصم 20%' : '-20%'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* ═══ THE 3 CORE PACKS CARDS ROW ═══ */}
      <section className="sp-cards-container">
        <div className="sp-cards-grid">
          {PACKS.map((pack) => {
            const isCurrent = myStore?.packId === pack.id;
            const price = billingCycle === 'annual' ? pack.annualPrice : pack.monthlyPrice;
            const periodText = billingCycle === 'annual'
              ? (isAr ? 'درهم / سنوياً' : (isFr ? 'MAD / an' : 'MAD / year'))
              : (isAr ? 'درهم / شهرياً' : (isFr ? 'MAD / mois' : 'MAD / month'));

            return (
              <div
                key={pack.id}
                className={`sp-pack-card ${pack.popular ? 'popular' : ''} ${isCurrent ? 'current' : ''}`}
                style={{ '--card-accent': pack.color }}
              >
                {/* Popular / Recommended Tag */}
                {pack.popular && (
                  <div className="sp-card-ribbon">
                    <Sparkles size={12} />
                    <span>{isAr ? 'الأكثر طلباً واختياراً' : (isFr ? 'Le Plus Populaire' : 'Most Popular')}</span>
                  </div>
                )}

                {/* Header */}
                <div className="sp-card-header">
                  <div className="sp-tier-badge-row">
                    <span className="sp-tier-badge" style={{ background: `${pack.color}15`, color: pack.color }}>
                      {pack.hasVerified && <InstagramVerifiedBadge size={16} style={{ display: 'inline-flex', marginInlineEnd: 4 }} />}
                      {pack.id === 'pro' && <Zap size={14} style={{ display: 'inline', marginInlineEnd: 4 }} />}
                      {isAr ? pack.tierAr : (isFr ? pack.tierFr : pack.tierEn)}
                    </span>
                    {isCurrent && (
                      <span className="sp-current-badge">{isAr ? 'باقتك الحالية' : (isFr ? 'Votre Forfait' : 'Current')}</span>
                    )}
                  </div>

                  <p className="sp-card-tagline">
                    {isAr ? pack.taglineAr : (isFr ? pack.taglineFr : pack.taglineEn)}
                  </p>
                </div>

                {/* Price */}
                <div className="sp-card-pricing">
                  <div className="sp-price-amount-row">
                    <span className="sp-price-num">{price.toLocaleString()}</span>
                    <span className="sp-price-curr">{periodText}</span>
                  </div>
                  {billingCycle === 'annual' && (
                    <span className="sp-savings-hint">
                      {isAr ? `توفير شهرين مجاناً (حوالي ${Math.round(pack.annualPrice / 12)} د.م/شهر)` : `Économisez 2 mois (~${Math.round(pack.annualPrice / 12)} MAD/mois)`}
                    </span>
                  )}
                </div>

                {/* Key Metrics Quick Strip */}
                <div className="sp-metrics-strip">
                  <div className="sp-metric-item">
                    <strong className="sp-metric-val">{pack.dailyLimit}</strong>
                    <span className="sp-metric-lbl">{isAr ? 'منتجات/يوم' : (isFr ? 'prods/jour' : 'prods/day')}</span>
                  </div>
                  <div className="sp-metric-item">
                    <strong className="sp-metric-val">
                      {pack.hasVerified ? (isAr ? 'موثق' : 'Vérifié') : pack.hasAds ? (isAr ? 'إشهار' : 'Ads') : (isAr ? 'قياسي' : 'Standard')}
                    </strong>
                    <span className="sp-metric-lbl">{isAr ? 'ميزة الظهور' : (isFr ? 'Statut' : 'Status')}</span>
                  </div>
                </div>

                {/* Features List */}
                <ul className="sp-features-list">
                  {(isAr ? pack.featuresAr : (isFr ? pack.featuresFr : pack.featuresEn)).map((feat, idx) => (
                    <li key={idx} className="sp-feature-item">
                      <div className="sp-check-circle" style={{ background: `${pack.color}20`, color: pack.color }}>
                        <Check size={13} />
                      </div>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                {/* Action CTA Buttons */}
                <div className="sp-card-actions">
                  <button
                    type="button"
                    className="sp-select-btn"
                    style={{ background: pack.color }}
                    disabled={isCurrent || upgradingPackId === pack.id}
                    onClick={() => handleSelectPack(pack)}
                  >
                    <span>
                      {isCurrent
                        ? (isAr ? 'باقتك الحالية المفعلة' : (isFr ? 'Forfait Actuel' : 'Active Plan'))
                        : upgradingPackId === pack.id
                        ? (isAr ? 'جاري التفعيل...' : 'Activation...')
                        : (isAr ? `اختيار وتفعيل ${pack.tierAr}` : `Choisir ce Pack`)}
                    </span>
                  </button>

                  <button
                    type="button"
                    className="sp-wa-btn"
                    onClick={() => handleWhatsAppInquiry(pack)}
                    title={isAr ? 'تواصل مع المستشار التجاري عبر واتساب' : 'Contacter sur WhatsApp'}
                  >
                    <MessageCircle size={15} />
                    <span>{isAr ? 'استفسار عبر واتساب' : 'WhatsApp'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ═══ DETAILED COMPARISON TABLE ═══ */}
      <section className="sp-comparison-section">
        <h2 className="sp-section-title">
          {isAr ? 'جدول المقارنة الشاملة بين الباقات' : (isFr ? 'Tableau Comparatif Détaillé' : 'Complete Feature Comparison')}
        </h2>

        <div className="sp-table-wrapper">
          <table className="sp-compare-table">
            <thead>
              <tr>
                <th>{isAr ? 'الميزة / الخاصية' : (isFr ? 'Fonctionnalité' : 'Feature')}</th>
                <th>Pack Starter (149 MAD)</th>
                <th className="highlight">Pack Pro Ads (299 MAD)</th>
                <th>Mega VIP (799 MAD)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>{isAr ? 'حد نشر المنتجات اليومي' : 'Limite quotidienne de produits'}</strong></td>
                <td>3 {isAr ? 'منتجات/يوم' : 'produits/jour'}</td>
                <td className="highlight"><strong>5 {isAr ? 'منتجات/يوم' : 'produits/jour'}</strong></td>
                <td><strong style={{ color: '#d97706' }}>15 {isAr ? 'منتوج/يوم' : 'produits/jour'}</strong></td>
              </tr>
              <tr>
                <td><strong>{isAr ? 'ترتيب الظهور في نتائج البحث' : 'Position dans les recherches'}</strong></td>
                <td>{isAr ? 'ظهور قياسي' : 'Standard'}</td>
                <td className="highlight"><span className="sp-tag-blue">{isAr ? 'أسبقية متقدمة' : 'Prioritaire'}</span></td>
                <td><span className="sp-tag-gold">{isAr ? 'الصدارة المطلقة (#1)' : 'Top #1 Absolu'}</span></td>
              </tr>
              <tr>
                <td><strong>{isAr ? 'الشارة الموثقة الرسمية' : 'Badge Bleu Vérifié'}</strong></td>
                <td>—</td>
                <td className="highlight">{isAr ? 'شارة تاجر معتمد' : 'Vendeur Agréé'}</td>
                <td><InstagramVerifiedBadge size={18} style={{ display: 'inline-flex', verticalAlign: 'middle', marginInlineEnd: 4 }} /> {isAr ? 'الشارة الزرقاء VIP' : 'Badge Bleu VIP'}</td>
              </tr>
              <tr>
                <td><strong>{isAr ? 'البانر الإعلاني العريض (Billboard)' : 'Bannière Grand Carousel'}</strong></td>
                <td>—</td>
                <td className="highlight">{isAr ? 'إعلانات ممولة في التصنيف' : 'Ads sponsorisées'}</td>
                <td><Check size={18} color="#16a34a" /> {isAr ? 'بانر عريض في واجهة السوق' : 'Grand Carousel Billboard'}</td>
              </tr>
              <tr>
                <td><strong>{isAr ? 'زر واتساب مباشر للطلبات' : 'Bouton WhatsApp Direct'}</strong></td>
                <td><Check size={16} color="#16a34a" /></td>
                <td className="highlight"><Check size={16} color="#16a34a" /></td>
                <td><Check size={16} color="#16a34a" /></td>
              </tr>
              <tr>
                <td><strong>{isAr ? 'لوحة تحكم الأرباح والطلبيات' : 'Tableau de bord des ventes'}</strong></td>
                <td>{isAr ? 'أساسية' : 'Basique'}</td>
                <td className="highlight">{isAr ? 'متقدمة' : 'Avancé'}</td>
                <td>{isAr ? 'شاملة مع تقارير التحويل' : 'Complet + Rapports'}</td>
              </tr>
              <tr>
                <td><strong>{isAr ? 'مستوى الدعم الفني والتجاري' : 'Support client & technique'}</strong></td>
                <td>{isAr ? 'عبر البريد وواتساب' : 'WhatsApp'}</td>
                <td className="highlight">{isAr ? 'دعم ذو أولوية 6/7' : 'Prioritaire 6j/7'}</td>
                <td><strong style={{ color: '#d97706' }}>{isAr ? 'مستشار مخصص 7/7 بالهاتف' : 'Dédié 7j/7 Téléphone'}</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ═══ MOROCCAN FARMER FAQ SECTION ═══ */}
      <section className="sp-faq-section">
        <h2 className="sp-section-title">
          <HelpCircle size={22} style={{ display: 'inline', marginInlineEnd: 8, color: '#16a34a' }} />
          <span>{isAr ? 'الأسئلة الشائعة حول باقات وإعلانات سُقيا' : 'Questions Fréquentes sur les Forfaits'}</span>
        </h2>

        <div className="sp-faq-stack">
          {FAQS.map((faq, idx) => {
            const isOpen = activeFaq === idx;
            return (
              <div key={idx} className={`sp-faq-item ${isOpen ? 'open' : ''}`}>
                <button
                  type="button"
                  className="sp-faq-question-btn"
                  onClick={() => setActiveFaq(isOpen ? null : idx)}
                >
                  <span>{isAr ? faq.qAr : faq.qFr}</span>
                  {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
                {isOpen && (
                  <div className="sp-faq-answer-box">
                    <p>{isAr ? faq.aAr : faq.aFr}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ═══ BOTTOM CTA CALLOUT ═══ */}
      <section className="sp-support-callout">
        <div className="sp-callout-content">
          <ShieldCheck size={36} className="sp-callout-icon" />
          <div>
            <h3>{isAr ? 'هل تحتاج إلى استشارة لاختيار الباقة المناسبة لمتجرك؟' : 'Besoin d’aide pour choisir le meilleur forfait ?'}</h3>
            <p>{isAr ? 'فريقنا التجاري في خدمتكم لمواكبتكم في إعداد عروضكم الإعلانية وتحقيق أعلى نسبة مبيعات.' : 'Notre équipe commerciale vous accompagne pour configurer vos annonces et maximiser vos ventes.'}</p>
          </div>
        </div>

        <a
          href="https://wa.me/212661234567?text=%D8%A7%D9%84%D8%B3%D9%84%D8%A7%D9%85%20%D8%B9%D9%84%D9%8A%D9%83%D9%85%20%D9%81%D8%B1%D9%8A%D9%82%20%D8%B3%D9%8F%D9%82%D9%8A%D8%A7%D8%8C%20%D8%A3%D8%AD%D8%AA%D8%A7%D8%AC%20%D8%A7%D8%B3%D8%AA%D8%B4%D8%A7%D8%B1%D8%A9%20%D8%AD%D9%88%D9%84%20%D8%A8%D8%A7%D9%82%D8%A7%D8%AA%20%D8%A7%D9%84%D8%AA%D8%AC%D8%A7%D8%B1%20%D9%88%D8%A7%D9%84%D8%A5%D8%B9%D9%84%D8%A7%D9%86%D8%A7%D8%AA."
          target="_blank"
          rel="noopener noreferrer"
          className="sp-callout-btn"
        >
          <Phone size={16} />
          <span>{isAr ? 'تواصل مع مستشار سُقيا التجاري' : 'Contacter un Conseiller'}</span>
        </a>
      </section>
    </div>
  );
}
