// ==========================================================================
// SAQYA — Official Marketplace Commercial Offers & Advertising Page (/ads)
// Features 3 professional switcher tabs requested:
// 1. إعلانات البانر في السوق (Carrousel Ads): 1j (99 MAD), 7j (399 MAD), 30j (999 MAD)
// 2. باقات نشر المنتجات (Packs Produits): 3 prod/j (149 MAD), 5 prod/j (299 MAD), 10 prod/j + Blue Badge + Top Rank (499 MAD)
// 3. العرض الملكي الشامل (Mega VIP Combo — محدود): 10 prod/j + Blue Badge + Top Rank + 30j Billboard Carousel (1,199 MAD)
// ==========================================================================

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Megaphone,
  Sparkles,
  Check,
  Calendar,
  Clock,
  Store,
  ArrowRight,
  ArrowLeft,
  X,
  Phone,
  MessageCircle,
  HelpCircle,
  ShieldCheck,
  Eye,
  TrendingUp,
  Send,
  Package,
  Crown,
  Zap,
  Award,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import localDatabase from '../../services/localDatabase';
import InstagramVerifiedBadge from '../../components/common/InstagramVerifiedBadge';
import { Kpi3DMegaphone, Kpi3DBoxPacks, Kpi3DCrownCombo } from '../../components/common/MarketKpi3DIcons';
import './MarketAds.css';

export default function MarketAds() {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const { user, isGuest } = useAuth();
  const { showToast } = useNotifications();

  const lang = i18n.language || 'ar';
  const isAr = lang.startsWith('ar');
  const isFr = lang.startsWith('fr');
  const isEn = lang.startsWith('en');

  // Active Switcher Tab: 'carousel' | 'products' | 'combo'
  const [activeTab, setActiveTab] = useState('carousel');

  // Store verification state
  const [userStore, setUserStore] = useState(null);
  const [checkingStore, setCheckingStore] = useState(true);

  // Active / Pending offer requests
  const [pendingRequest, setPendingRequest] = useState(null);
  const [offerRequests, setOfferRequests] = useState([]);
  const [activeCampaign, setActiveCampaign] = useState(null);
  const [campaignTimeLeft, setCampaignTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  // Creative Studio State for active campaign
  const [creativeTitle, setCreativeTitle] = useState('');
  const [creativeSubtitle, setCreativeSubtitle] = useState('');
  const [creativeImage, setCreativeImage] = useState('');
  const [creativeLink, setCreativeLink] = useState('');
  const [isSubmittingCreative, setIsSubmittingCreative] = useState(false);

  // Modal Ordering State
  const [selectedPackForModal, setSelectedPackForModal] = useState(null);
  const [adStoreName, setAdStoreName] = useState(user?.user_metadata?.farm_name || '');
  const [adPhone, setAdPhone] = useState(user?.user_metadata?.phone || '');
  const [adCity, setAdCity] = useState(user?.user_metadata?.province || 'سوس ماسة');
  const [adTitle, setAdTitle] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function loadStore() {
      if (user?.id && !isGuest && user.id !== 'guest-user') {
        const s = await localDatabase.getStoreByUserId(user.id);
        setUserStore(s);
        if (s?.storeName) setAdStoreName(s.storeName);
        if (s?.phone) setAdPhone(s.phone);
        if (s?.city) setAdCity(s.city);

        // Fetch offer requests and identify pending ones
        try {
          const allReqs = await localDatabase.getMarketOfferRequests();
          const myReqs = allReqs.filter(
            (r) => (s?.id && r.storeId === s.id) || (user?.id && r.userId === user.id)
          );
          setOfferRequests(myReqs);
          const pending = myReqs.find((r) => r.status === 'pending');
          setPendingRequest(pending || null);

          const camp = await localDatabase.getActiveAdsCampaign(user.id, s?.id);
          setActiveCampaign(camp || null);
          if (camp?.creativeData) {
            setCreativeTitle(camp.creativeData.titleAr || '');
            setCreativeSubtitle(camp.creativeData.subtitleAr || '');
            setCreativeImage(camp.creativeData.image || '');
            setCreativeLink(camp.creativeData.link || '');
          }
        } catch (e) {
          console.warn('Failed to load offer requests', e);
        }
      }
      setCheckingStore(false);
    }
    loadStore();
  }, [user, isGuest]);

  // Live countdown timer for active ads campaign
  useEffect(() => {
    if (!activeCampaign?.expiresAt) return;

    const tick = () => {
      const now = new Date().getTime();
      const end = new Date(activeCampaign.expiresAt).getTime();
      const diff = end - now;

      if (diff <= 0) {
        setCampaignTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      } else {
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setCampaignTimeLeft({ days, hours, minutes, seconds });
      }
    };

    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [activeCampaign]);

  // ═══ TAB 1: CAROUSEL BILLBOARD ADS (إعلانات البانر في السوق) ═══
  const CAROUSEL_PACKS = [
    {
      id: 'ads_1d',
      type: 'carousel_ads',
      days: 1,
      titleAr: 'إشهار يوم واحد (24 ساعة)',
      titleFr: 'Publicité 1 Jour (24h)',
      titleEn: '1 Day Billboard Ad (24h)',
      taglineAr: 'ظهور كامل لمدة 24 ساعة في البانر العريض لتجربة إقبال الزبناء أو الترويج لعرض سريع',
      taglineFr: 'Affichage 24h dans le grand carrousel pour tester l’impact ou promouvoir un flash sale',
      taglineEn: '24-hour billboard reach to test conversions or boost a flash discount',
      priceMAD: 99,
      durationLabelAr: 'يوم واحد',
      durationLabelFr: '1 jour',
      durationLabelEn: '1 day',
      color: '#16a34a',
      popular: false,
      featuresAr: [
        'ظهور بانرك الإعلاني في الكاروسيل الرئيسي للسوق لمدة 24 ساعة',
        'مشاهدة مباشرة أمام جميع زوار السوق الفلاحي بالمغرب',
        'زر اتصال مباشر أو رابط موجه لمتجرك في سُقيا',
        'متابعة فورية لعدد المشاهدات والنقرات',
      ],
      featuresFr: [
        'Affichage dans le grand carrousel de tête de marché pendant 24h',
        'Visibilité garantie auprès de tous les visiteurs de la plateforme',
        'Bouton d’action direct vers votre boutique ou WhatsApp',
        'Suivi du nombre de vues et de clics en temps réel',
      ],
      featuresEn: [
        'Displayed in the marketplace billboard carousel for 24 hours',
        'Guaranteed exposure to 100% of marketplace visitors across Morocco',
        'Direct CTA link straight to your store or WhatsApp',
        'Real-time impressions and clicks counter',
      ],
    },
    {
      id: 'ads_7d',
      type: 'carousel_ads',
      days: 7,
      titleAr: 'إشهار أسبوع كامل (7 أيام)',
      titleFr: 'Publicité 7 Jours (1 Semaine)',
      titleEn: '7-Day Billboard Ad (1 Week)',
      taglineAr: 'العرض الأنسب والأكثر طلباً لتسويق مضخات، بذور، أو معدات سقي طيلة أسبوع كامل',
      taglineFr: 'Le forfait recommandé pour booster vos ventes d’équipements pendant 7 jours',
      taglineEn: 'Most popular package for high sales velocity across Moroccan agricultural regions',
      priceMAD: 399,
      durationLabelAr: '7 أيام',
      durationLabelFr: '7 jours',
      durationLabelEn: '7 days',
      color: '#2563eb',
      popular: true,
      featuresAr: [
        'ظهور رئيسي لمدة 7 أيام متواصلة في كاروسيل السوق العريض',
        'شارة (إعلان ممول معتمد) تعزز ثقة المشترين والمستثمرين',
        'أسبقية في ترتيب شرائح الكاروسيل أمام الزوار',
        'تقرير تفصيلي بنهاية الحملة بنسبة النقر والمهتمين',
        'تعديل تصميم البانر مجاناً طيلة فترة الأسبوع',
      ],
      featuresFr: [
        'Affichage continu pendant 7 jours en tête du grand carrousel',
        'Badge Annonce Sponsorisée pour rassurer les agriculteurs acheteurs',
        'Position prioritaire dans les diapositives du carrousel',
        'Rapport complet en fin de campagne avec taux de conversion',
        'Ajustement du visuel de la bannière offert pendant la semaine',
      ],
      featuresEn: [
        'Top placement in billboard carousel continuously for 7 days',
        'Verified Sponsored Ad tag to maximize buyer trust',
        'Priority slide order shown first on page load',
        'Complete campaign performance and clicks breakdown',
        'Free banner graphic adjustments during the active week',
      ],
    },
    {
      id: 'ads_30d',
      type: 'carousel_ads',
      days: 30,
      titleAr: 'الباقة الكبرى (شهر كامل / 30 يوماً)',
      titleFr: 'Pack Grand Billboard (1 Mois / 30j)',
      titleEn: 'Mega Billboard (Full 30 Days)',
      taglineAr: 'الصدارة الدائمة المطلقة لمدة شهر كامل أمام كل فلاحي المغرب مع تصميم إعلاني مخصص',
      taglineFr: 'L’offre prestige ultime : Présence permanente 30j et visibilité maximale',
      taglineEn: 'The flagship enterprise tier: 30 days permanent top billboard dominance',
      priceMAD: 999,
      durationLabelAr: '30 يوماً (شهر كامل)',
      durationLabelFr: '30 jours (1 mois)',
      durationLabelEn: '30 days (1 month)',
      color: '#d97706',
      popular: false,
      featuresAr: [
        'الصدارة الدائمة في المرتبة الأولى للكاروسيل طيلة شهر كامل (30 يوماً)',
        'تصميم بانر فلاحي احترافي مجاناً من طرف مصممي سُقيا',
        'وصول مستمر لعشرات الآلاف من الفلاحين في كافة الأقاليم',
        'استهداف فلاحي متخصص حسب صنف منتجات متجرك',
        'دعم ومواكبة إعلانية مخصصة 7/7 عبر الهاتف وواتساب',
        'خصم 45% مقارنة بالحساب اليومي العادي',
      ],
      featuresFr: [
        'Position numéro 1 permanente dans le carrousel pendant 30 jours',
        'Conception graphique gratuite de votre bannière par notre équipe',
        'Couverture nationale auprès de dizaines de milliers d’agriculteurs',
        'Ciblage spécifique par filière agricole (irrigation, solaire, engrais)',
        'Conseiller commercial et publicitaire dédié 7j/7',
        'Économie de 45% par rapport au tarif journalier unitaire',
      ],
      featuresEn: [
        'Permanent #1 slide billboard dominance for a full 30-day month',
        'Complimentary bespoke banner graphic design by SAQYA creative team',
        'Nationwide reach to tens of thousands of Moroccan farmers and buyers',
        'Category-specific contextual promotion matching your product catalog',
        'Dedicated 7/7 commercial advisor and campaign optimization',
        'Save 45% compared to daily standalone billing',
      ],
    },
  ];

  // ═══ TAB 2: PRODUCT PUBLISHING PACKS (باقات نشر المنتجات) ═══
  const PRODUCT_PACKS = [
    {
      id: 'starter',
      type: 'seller_pack',
      titleAr: 'باقة البداية (Starter)',
      titleFr: 'Pack Vendeur Débutant',
      titleEn: 'Starter Seller Pack',
      taglineAr: 'نشر حتى 3 منتجات يومياً في متجرك لبيع المعدات والسلع الفلاحية',
      taglineFr: 'Publiez jusqu’à 3 produits par jour pour développer vos ventes locales',
      taglineEn: 'List up to 3 products per day to kickstart your agricultural sales',
      priceMAD: 149,
      durationLabelAr: 'شهرياً',
      durationLabelFr: 'par mois',
      durationLabelEn: 'per month',
      color: '#16a34a',
      popular: false,
      limitPerDay: 3,
      hasVerifiedBadge: false,
      hasRankBoost: false,
      featuresAr: [
        'إمكانية نشر حتى 3 منتجات فلاحية جديدة في اليوم',
        'واجهة متجر مستقلة باسم وشعار متجرك في سُقيا',
        'تواصل وطلبيات مباشرة من الزبناء عبر واتساب والمكالمات',
        'ظهور قياسي في نتائج البحث والتصنيفات',
        'لوحة تحكم لإدارة المنتجات والمخزون',
      ],
      featuresFr: [
        'Publication jusqu’à 3 nouveaux produits agricoles par jour',
        'Page vitrine boutique dédiée à votre marque sur SAQYA',
        'Commandes directes reçues via WhatsApp et appels',
        'Référencement standard dans le catalogue et catégories',
        'Espace de gestion du catalogue et du stock',
      ],
      featuresEn: [
        'Publish up to 3 agri-products per day',
        'Dedicated branded store storefront on SAQYA',
        'Direct customer orders via WhatsApp & phone',
        'Standard search catalog placement',
        'Basic inventory and order tracking dashboard',
      ],
    },
    {
      id: 'pro',
      type: 'seller_pack',
      titleAr: 'الباقة الاحترافية (Pro)',
      titleFr: 'Pack Vendeur Pro',
      titleEn: 'Pro Seller Pack',
      taglineAr: 'نشر حتى 5 منتجات يومياً مع أولوية الظهور في نتائج البحث والتصنيفات',
      taglineFr: 'Publiez jusqu’à 5 produits par jour avec priorité dans les recherches',
      taglineEn: 'Publish up to 5 products per day with priority search placement',
      priceMAD: 299,
      durationLabelAr: 'شهرياً',
      durationLabelFr: 'par mois',
      durationLabelEn: 'per month',
      color: '#2563eb',
      popular: true,
      limitPerDay: 5,
      hasVerifiedBadge: false,
      hasRankBoost: true,
      featuresAr: [
        'إمكانية نشر حتى 5 منتجات فلاحية يومياً',
        'أسبقية وأولوية متقدمة في نتائج البحث وقوائم المنتجات',
        'إحصائيات المبيعات وتتبع المشاهدات والطلبات',
        'تواصل فوري وسريع مع المشترين الجادين',
        'شارة متجر نشط ومعتمد لدى المشترين',
        'دعم فني سريع للمتجر عبر واتساب',
      ],
      featuresFr: [
        'Publication jusqu’à 5 produits agricoles par jour',
        'Priorité avancée dans les recherches et catégories',
        'Statistiques de vente et analyse des clics acheteurs',
        'Contact direct rapide avec les agriculteurs acheteurs',
        'Badge Boutique Active et Fiable',
        'Support technique dédié sur WhatsApp',
      ],
      featuresEn: [
        'Publish up to 5 agri-products per day',
        'Advanced priority ranking across category searches',
        'Sales performance metrics & customer views analysis',
        'Instant inquiries from serious Moroccan buyers',
        'Active & Trusted store badge',
        'Fast-track technical assistance via WhatsApp',
      ],
    },
    {
      id: 'vip',
      type: 'seller_pack',
      titleAr: 'باقة التاجر المتميز (VIP)',
      titleFr: 'Pack Marchand VIP',
      titleEn: 'VIP Merchant Pack',
      taglineAr: '10 منتجات يومياً + شارة التوثيق الزرقاء الرسمية + الصدارة في نتائج البحث',
      taglineFr: '10 produits/jour + Badge Bleu Vérifié officiel + Top #1 des résultats',
      taglineEn: '10 products/day + Official Blue Verified Badge + Top #1 search rank',
      priceMAD: 499,
      durationLabelAr: 'شهرياً',
      durationLabelFr: 'par mois',
      durationLabelEn: 'per month',
      color: '#7c3aed',
      popular: false,
      limitPerDay: 10,
      hasVerifiedBadge: true,
      hasRankBoost: true,
      featuresAr: [
        'إمكانية نشر حتى 10 منتجات فلاحية يومياً بدون قيود',
        'شارة التوثيق الزرقاء الملكية الرسمية (Instagram Style) على متجرك ومنتجاتك',
        'الظهور في المرتبة الأولى دائماً في نتائج البحث والتصنيفات',
        'ثقة ومصداقية استثنائية أمام كبار الفلاحين والمستثمرين',
        'لوحة متقدمة لمتابعة الأرباح والطلبات الواردة',
        'مستشار تجاري وتسويقي مخصص 7/7',
      ],
      featuresFr: [
        'Publication jusqu’à 10 produits par jour sans restriction',
        'Badge Bleu Officiel Vérifié style Instagram sur la boutique et les annonces',
        'Positionnement Top #1 permanent dans les résultats de recherche',
        'Indice de confiance maximal auprès des acheteurs et coopératives',
        'Tableau de bord financier complet (chiffre d’affaires, commandes)',
        'Conseiller commercial et marketing dédié 7j/7',
      ],
      featuresEn: [
        'List up to 10 agri-products every day',
        'Official Blue Instagram-style Verified Badge on your store and products',
        'Permanent #1 top rank in marketplace queries and categories',
        'Highest trust score from Moroccan farmers, buyers & cooperatives',
        'Advanced seller analytics and order management',
        'Dedicated 7/7 commercial advisor',
      ],
    },
  ];

  // ═══ TAB 3: THE MEGA VIP COMBO (العرض الملكي الشامل — محدود) ═══
  const MEGA_COMBO = {
    id: 'mega_vip_combo',
    type: 'mega_vip_combo',
    titleAr: 'العرض الملكي الشامل (Mega VIP Combo)',
    titleFr: 'Offre Royale Tout-en-Un (Mega VIP Combo)',
    titleEn: 'Mega VIP Royal Combo (All-in-One)',
    subtitleAr: 'أقوى عرض حصري في منصة سُقيا يجمع بين باقة 10 منتجات يومياً + شارة التوثيق الزرقاء + الصدارة في نتائج البحث + إشهار بانر لمدة شهر كامل (30 يوماً) في الكاروسيل الرئيسي للسوق!',
    subtitleFr: 'L’offre exclusive suprême combinant 10 produits/jour + Badge Bleu Officiel + Top #1 des recherches + 30 jours de grand billboard dans le carrousel principal du marché !',
    subtitleEn: 'The ultimate all-inclusive bundle: 10 products/day + Blue Verified Badge + Top #1 Search Rank + 30-Day Billboard Ad in Marketplace Carousel!',
    originalPriceMAD: 1498, // 499 (VIP store) + 999 (30d Carousel billboard)
    priceMAD: 1199, // 300 MAD discount bundle
    savingsMAD: 299,
    durationLabelAr: 'شهر كامل (30 يوماً)',
    durationLabelFr: '1 mois complet (30 jours)',
    durationLabelEn: 'Full 1 month (30 days)',
    remainingSeats: 3,
    totalSeats: 10,
    perksAr: [
      {
        title: 'نشر 10 منتجات يومياً',
        desc: 'طاقة نشر استيعابية حتى 10 منتجات جديدة يومياً طيلة الشهر لترويج كامل الكتالوج.',
      },
      {
        title: 'شارة التوثيق الزرقاء الرسمية (Instagram Style)',
        desc: 'ختم المصداقية الرسمي الأزرق يظهر بجانب اسم متجرك وفي جميع بطاقات منتجاتك.',
      },
      {
        title: 'الظهور في المرتبة الأولى دائماً (Rank #1)',
        desc: 'خوارزمية السوق تمنح منتجاتك الأسبقية المطلقة في الصدارة على جميع المنافسين.',
      },
      {
        title: 'إشهار بانر لمدة شهر كامل في كاروسيل السوق',
        desc: 'بانر عريض في أعلى صفحة السوق الرئيسي يراه آلاف الفلاحين والمستثمرين يومياً.',
      },
      {
        title: 'تصميم بانر إعلاني احترافي مجاناً',
        desc: 'فريق المصممين في سُقيا يتكلف بتجهيز وإخراج البانر الإعلاني لمنتجاتك بجودة عالية.',
      },
      {
        title: 'مستشار تجاري ودعم تسويقي مخصص 7/7',
        desc: 'مواكبة هاتفية ومباشرة عبر واتساب لضبط حملتك الإعلانية وتحقيق أعلى نسبة مبيعات.',
      },
    ],
    perksFr: [
      {
        title: '10 produits par jour',
        desc: 'Capacité de publication jusqu’à 10 nouveaux produits par jour pendant tout le mois.',
      },
      {
        title: 'Badge Bleu Vérifié Officiel',
        desc: 'Le badge Instagram officiel affiché sur votre vitrine et sur chacune de vos annonces.',
      },
      {
        title: 'Classement Numéro 1 permanent',
        desc: 'Priorité absolue en tête de tous les résultats de recherche et des catégories.',
      },
      {
        title: 'Bannière Grand Billboard 30 jours',
        desc: 'Présence permanente au sommet du carrousel principal du marché agricole.',
      },
      {
        title: 'Conception graphique gratuite',
        desc: 'Notre équipe graphique crée sur-mesure le visuel professionnel de votre bannière.',
      },
      {
        title: 'Conseiller commercial dédié 7j/7',
        desc: 'Suivi direct par téléphone et WhatsApp pour maximiser vos contacts et vos ventes.',
      },
    ],
    perksEn: [
      {
        title: '10 products per day',
        desc: 'Publish up to 10 products daily throughout the month to showcase your whole catalog.',
      },
      {
        title: 'Official Blue Verified Badge',
        desc: 'Official Instagram-style verification badge shown on your storefront and listings.',
      },
      {
        title: 'Permanent Top #1 search ranking',
        desc: 'Guaranteed top placement on all searches and marketplace categories.',
      },
      {
        title: '30-Day Billboard in top Carousel',
        desc: 'High-impact billboard banner shown to thousands of Moroccan farmers every day.',
      },
      {
        title: 'Free bespoke graphic design',
        desc: 'Our design team crafts your marketing banner visuals completely free of charge.',
      },
      {
        title: 'Dedicated 7/7 commercial advisor',
        desc: 'Direct telephone and WhatsApp consultation to maximize conversions and buyer reach.',
      },
    ],
  };

  const handleCreativeImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert(isAr ? 'حجم الصورة يجب أن لا يتعدى 5 ميغابايت' : 'Taille max 5 Mo');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      setCreativeImage(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitCampaignCreative = async (e) => {
    e.preventDefault();
    if (!activeCampaign) return;
    if (!creativeTitle.trim()) {
      alert(isAr ? 'يرجى كتابة عنوان جذاب للبانر' : 'Veuillez saisir un titre');
      return;
    }
    setIsSubmittingCreative(true);
    try {
      await localDatabase.submitAdsCampaignCreative(activeCampaign.id, {
        titleAr: creativeTitle.trim(),
        titleFr: creativeTitle.trim(),
        subtitleAr: creativeSubtitle.trim() || `عروض حصرية من متجر ${userStore?.storeName || 'سُقيا'}`,
        subtitleFr: creativeSubtitle.trim() || `Offres exclusives par ${userStore?.storeName || 'SAQYA'}`,
        image: creativeImage.trim() || activeCampaign.bannerImage,
        link: creativeLink.trim() || (userStore ? `/store/${userStore.id}` : '/market'),
      });
      if (showToast) {
        showToast(
          isAr
            ? 'تم إرسال تصميم البانر الإعلاني للإدارة بنجاح وهو قيد المراجعة والمصادقة'
            : 'Visuel publicitaire transmis avec succès pour validation',
          'success'
        );
      }
      const camp = await localDatabase.getActiveAdsCampaign(user.id, userStore?.id);
      setActiveCampaign(camp || null);
    } catch (err) {
      alert(err.message || 'حدث خطأ أثناء إرسال التصميم');
    } finally {
      setIsSubmittingCreative(false);
    }
  };

  // Open Modal with selected offer
  const handleOpenModal = (pack) => {
    if (pendingRequest) {
      if (showToast) {
        showToast(
          isAr
            ? `لديك طلب سابق قيد المراجعة والمصادقة: [${pendingRequest.offerTitleAr}]. لا يمكن إرسال طلب جديد حتى يتم البت فيه.`
            : 'Une demande d’offre est déjà en cours de traitement par l’administration.',
          'warning'
        );
      }
      return;
    }

    if (isGuest || !user || user.id === 'guest-user') {
      if (showToast) {
        showToast(
          isAr
            ? 'باقات وعروض المتجر تتطلب تسجيل الدخول بحساب فلاح حقيقي.'
            : 'La souscription aux offres nécessite un compte agriculteur réel.',
          'warning'
        );
      }
      return;
    }
    if (!userStore && pack.type === 'seller_pack') {
      if (showToast) {
        showToast(
          isAr
            ? 'يجب فتح متجرك الفلاحي أولاً قبل الاشتراك في باقات المتجر.'
            : 'Veuillez d’abord ouvrir votre boutique pour activer ce pack.',
          'warning'
        );
      }
      navigate('/market?tab=mystore');
      return;
    }

    setSelectedPackForModal(pack);
    setAdTitle(
      isAr
        ? `عروض وتخفيضات خاصة من متجر ${userStore?.storeName || user?.user_metadata?.farm_name || 'سُقيا'}`
        : `Offres promotionnelles chez ${userStore?.storeName || user?.user_metadata?.farm_name || 'SAQYA'}`
    );
  };

  // Submit Order to localDatabase for Admin approval
  const handleConfirmOrderRequest = async (e) => {
    e.preventDefault();
    if (!selectedPackForModal) return;

    if (pendingRequest) {
      alert(isAr ? 'لديك طلب قيد الانتظار حالياً، لا يمكنك إرسال طلب جديد.' : 'Demande déjà en cours.');
      return;
    }

    if (isGuest || !user || user.id === 'guest-user') {
      if (showToast) {
        showToast(
          isAr ? 'يجب تسجيل الدخول كفلاح حقيقي لتأكيد الطلب' : 'Connexion requise',
          'error'
        );
      }
      return;
    }

    if (!adStoreName.trim() || !adPhone.trim()) {
      alert(isAr ? 'يرجى إدخال اسم المتجر ورقم الهاتف للتواصل.' : 'Veuillez saisir le nom et le téléphone.');
      return;
    }

    setIsSubmitting(true);
    try {
      const isCombo = selectedPackForModal.id === 'mega_vip_combo';
      const isAds = selectedPackForModal.type === 'carousel_ads';

      const newReq = await localDatabase.createMarketOfferRequest({
        userId: user.id,
        storeId: userStore?.id || null,
        type: selectedPackForModal.type,
        offerKey: selectedPackForModal.id,
        offerTitleAr: selectedPackForModal.titleAr,
        offerTitleFr: selectedPackForModal.titleFr,
        storeName: adStoreName.trim(),
        requesterName: user?.user_metadata?.full_name || 'فلاح سُقيا',
        phone: adPhone.trim(),
        city: adCity.trim(),
        priceMAD: selectedPackForModal.priceMAD,
        duration: isCombo ? '30 يوماً (العرض الملكي)' : (selectedPackForModal.durationLabelAr || 'شهري'),
        durationDays: selectedPackForModal.days || 30,
        bannerTitle: (isAds || isCombo) ? adTitle.trim() : '',
        bannerImage: (isAds || isCombo) ? 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1200&q=80' : '',
      });

      setPendingRequest(newReq);
      setOfferRequests((prev) => [newReq, ...prev]);
      setSelectedPackForModal(null);
      if (showToast) {
        showToast(
          isAr
            ? `تم تسجيل طلبك بنجاح وهو قيد الانتظار (En cours) لمصادقة الإدارة.`
            : `Votre demande a été transmise avec succès (En cours).`,
          'info'
        );
      }
    } catch (err) {
      alert(err.message || 'حدث خطأ أثناء إرسال الطلب');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Direct WhatsApp Inquiry
  const handleWhatsAppInquiry = (pack) => {
    const title = isAr ? pack.titleAr : pack.titleFr;
    const text = isAr
      ? `السلام عليكم فريق سُقيا، أرغب في الاستفسار وحجز [${title}] بقيمة [${pack.priceMAD} درهم]. المرجو تزويدي بتفاصيل التفعيل والمصادقة.`
      : `Bonjour l’équipe SAQYA, je souhaite commander l'offre [${title}] à ${pack.priceMAD} MAD. Merci pour les détails d'activation.`;
    window.open(`https://wa.me/212661234567?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="market-ads-page">
      {/* ═══ HERO SECTION ═══ */}
      <section className="ma-hero-section">
        <div className="ma-hero-badge">
          <Megaphone size={14} />
          <span>{isAr ? 'عروض وباقات سُقيا ماركت — إعلانات وترويج احترافي' : 'SAQYA Market Offers & Billboard Advertising'}</span>
        </div>

        <h1 className="ma-hero-title">
          {isAr
            ? 'باقات الإعلانات ونشر المنتجات في سُقيا ماركت'
            : (isFr
            ? 'Offres Publicitaires & Packs Produits SAQYA Market'
            : 'Marketplace Ads & Product Listing Packages')}
        </h1>

        <p className="ma-hero-subtitle">
          {isAr
            ? 'اختر العرض المناسب لنشاطك الفلاحي: إعلانات البانر في واجهة السوق، باقات نشر المنتجات والتوثيق، أو العرض الملكي الشامل لمضاعفة مبيعاتك وأرباحك.'
            : (isFr
            ? 'Boostez votre activité agricole avec nos offres : bannières dans le carrousel, packs de publication de produits avec badge vérifié, ou le Mega VIP Combo tout-en-un.'
            : 'Choose the right package for your farm business: billboard ads, product listing packs with verification, or the all-in-one Mega VIP Combo.')}
        </p>

        {/* Guest Warning Notice */}
        {isGuest && (
          <div className="ma-context-banner ma-context-banner--guest">
            <ShieldAlert size={20} />
            <div className="ma-context-banner-text">
              <strong>{isAr ? 'تنبيه: أنت تتصفح كزائر (وضع استكشافي)' : 'Mode Visiteur'}</strong>
              <p>{isAr ? 'للاشتراك في باقات المتاجر والإعلانات الممولة والاستفادة من توثيق الشارة الزرقاء، يرجى تسجيل الدخول بحساب فلاح.' : 'Veuillez vous connecter pour souscrire aux offres.'}</p>
            </div>
          </div>
        )}

        {/* No Store Warning Notice */}
        {!checkingStore && !userStore && !isGuest && (
          <div className="ma-context-banner ma-context-banner--store">
            <Store size={20} />
            <div className="ma-context-banner-text">
              <strong>{isAr ? 'لم تقم بفتح متجر فلاحي بعد' : 'Vous n’avez pas encore de boutique'}</strong>
              <p>{isAr ? 'باقات النشر والإعلانات مخصصة للمتاجر الفلاحية. أنشئ متجرك مجاناً في ثوانٍ للبدء!' : 'Ouvrez votre boutique gratuitement pour activer les packs.'}</p>
            </div>
            <button
              type="button"
              className="ma-banner-btn"
              onClick={() => navigate('/market?tab=mystore')}
            >
              {isAr ? 'فتح متجري الفلاحي ←' : 'Créer ma boutique →'}
            </button>
          </div>
        )}

        {/* ═══ 3-WAY SEGMENTED 3D SWITCHER BAR ═══ */}
        <div className="ma-switcher-container">
          <div className="ma-switcher-nav" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'carousel'}
              className={`ma-switch-btn ma-switch-btn--3d ${activeTab === 'carousel' ? 'active' : ''}`}
              onClick={() => setActiveTab('carousel')}
            >
              <Kpi3DMegaphone size={26} />
              <span>{isAr ? 'إعلانات البانر في السوق (Carrousel Ads)' : (isFr ? 'Bannières Carrousel Ads' : 'Billboard Ads')}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'products'}
              className={`ma-switch-btn ma-switch-btn--3d ${activeTab === 'products' ? 'active' : ''}`}
              onClick={() => setActiveTab('products')}
            >
              <Kpi3DBoxPacks size={26} />
              <span>{isAr ? 'باقات نشر المنتجات (Packs Produits)' : (isFr ? 'Packs Produits' : 'Product Packs')}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'combo'}
              className={`ma-switch-btn ma-switch-btn--3d combo-glow ${activeTab === 'combo' ? 'active' : ''}`}
              onClick={() => setActiveTab('combo')}
            >
              <Kpi3DCrownCombo size={28} />
              <span>{isAr ? 'العرض الملكي الشامل (Mega VIP Combo)' : (isFr ? 'Mega VIP Combo' : 'Royal Combo')}</span>
              <span className="ma-limited-tag">{isAr ? 'محدود' : (isFr ? 'Limité' : 'Limited')}</span>
            </button>

            {activeCampaign && (
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'campaign'}
                className={`ma-switch-btn ma-switch-btn--3d campaign-glow ${activeTab === 'campaign' ? 'active' : ''}`}
                onClick={() => setActiveTab('campaign')}
              >
                <Zap size={24} color="#10b981" />
                <span>{isAr ? 'حملتي الإعلانية النشطة (Studio Ads)' : (isFr ? 'Mon Studio Ads' : 'My Campaign')}</span>
                <span className="ma-live-tag">{isAr ? 'لايف' : 'LIVE'}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ═══ TAB 0: MERCHANT ACTIVE ADS CAMPAIGN STUDIO ═══ */}
      {activeTab === 'campaign' && activeCampaign && (
        <section className="ma-campaign-studio-section">
          {/* Top Live Countdown Strip */}
          <div className="ma-countdown-billboard-card">
            <div className="ma-countdown-header">
              <div className="ma-live-pill-group">
                <span className="ma-live-pulsing-dot" />
                <strong>{isAr ? 'حملتك الإعلانية نشطة لايف في واجهة السوق' : 'Campagne Publicitaire en Direct'}</strong>
              </div>
              <span className="ma-campaign-plan-pill">{activeCampaign.offerTitleAr || 'باقة الإشهار'}</span>
            </div>

            <div className="ma-countdown-timer-grid">
              <div className="ma-timer-cell">
                <span className="ma-timer-num">{campaignTimeLeft.days}</span>
                <span className="ma-timer-unit">{isAr ? 'أيام' : 'Jours'}</span>
              </div>
              <div className="ma-timer-colon">:</div>
              <div className="ma-timer-cell">
                <span className="ma-timer-num">{String(campaignTimeLeft.hours).padStart(2, '0')}</span>
                <span className="ma-timer-unit">{isAr ? 'ساعات' : 'Heures'}</span>
              </div>
              <div className="ma-timer-colon">:</div>
              <div className="ma-timer-cell">
                <span className="ma-timer-num">{String(campaignTimeLeft.minutes).padStart(2, '0')}</span>
                <span className="ma-timer-unit">{isAr ? 'دقائق' : 'Minutes'}</span>
              </div>
              <div className="ma-timer-colon">:</div>
              <div className="ma-timer-cell">
                <span className="ma-timer-num">{String(campaignTimeLeft.seconds).padStart(2, '0')}</span>
                <span className="ma-timer-unit">{isAr ? 'ثواني' : 'Secondes'}</span>
              </div>
            </div>

            <p className="ma-countdown-desc">
              {isAr
                ? 'ينتهي هذا الإعلان تلقائياً عند انتهاء المدة المحددة ويختفي من الكاروسيل لحفظ حقوق المعلنين.'
                : 'Cette campagne prendra fin automatiquement à expiration du compte à rebours.'}
            </p>
          </div>

          {/* Campaign Analytics KPIs */}
          <div className="ma-campaign-kpi-grid">
            <div className="ma-camp-kpi-card">
              <Eye size={22} color="#10b981" />
              <div>
                <strong>{activeCampaign.impressions || 184}</strong>
                <span>{isAr ? 'مشاهدة إعلانية (Impressions)' : 'Vues / Impressions'}</span>
              </div>
            </div>
            <div className="ma-camp-kpi-card">
              <TrendingUp size={22} color="#3b82f6" />
              <div>
                <strong>{activeCampaign.clicks || 36}</strong>
                <span>{isAr ? 'نقرة وزيارة للمتجر (Clicks)' : 'Clics & Visites'}</span>
              </div>
            </div>
            <div className="ma-camp-kpi-card">
              <Award size={22} color="#f59e0b" />
              <div>
                <strong>{activeCampaign.creativeStatus === 'approved' ? (isAr ? 'معتمد لايف' : 'Approuvé') : (isAr ? 'قيد المراجعة' : 'En examen')}</strong>
                <span>{isAr ? 'حالة البانر الإعلاني' : 'Statut du visuel'}</span>
              </div>
            </div>
          </div>

          {/* Custom Banner Studio Form */}
          <div className="ma-creative-studio-box">
            <div className="ma-creative-header">
              <h3>{isAr ? 'استوديو تصميم البانر الإعلاني لمتجرك' : 'Personnalisation de votre bannière publicitaire'}</h3>
              <p>{isAr ? 'خصص عنوان البانر، الوصف الفلاحي، ورابط الزر، وارفع تصميمك لإرساله لمصادقة الإدارة ونشره فوراً في كاروسيل السوق.' : 'Renseignez le texte, le lien et l’image de votre bannière pour validation par l’administration.'}</p>
            </div>

            <form onSubmit={handleSubmitCampaignCreative} className="ma-creative-form">
              <div className="ma-creative-inputs-grid">
                <div className="ma-form-field">
                  <label>{isAr ? 'عنوان البانر الرئيسي *' : 'Titre principal de la bannière *'}</label>
                  <input
                    type="text"
                    required
                    placeholder={isAr ? 'مثال: تخفيضات كبرى 30% على مضخات الطاقة الشمسية' : 'Ex: Promo 30% sur pompes solaires'}
                    value={creativeTitle}
                    onChange={(e) => setCreativeTitle(e.target.value)}
                  />
                </div>

                <div className="ma-form-field">
                  <label>{isAr ? 'الوصف الفرعي أو العرض *' : 'Sous-titre / Description de l’offre *'}</label>
                  <input
                    type="text"
                    required
                    placeholder={isAr ? 'مثال: جودة أوروبية معتمدة وضمان 3 سنوات مع توصيل لجميع الأقاليم' : 'Ex: Qualité certifiée et livraison nationale'}
                    value={creativeSubtitle}
                    onChange={(e) => setCreativeSubtitle(e.target.value)}
                  />
                </div>

                <div className="ma-form-field">
                  <label>{isAr ? 'رابط الزر عند الضغط (اختياري)' : 'Lien de redirection (optionnel)'}</label>
                  <input
                    type="text"
                    placeholder={userStore ? `/store/${userStore.id}` : '/market'}
                    value={creativeLink}
                    onChange={(e) => setCreativeLink(e.target.value)}
                  />
                </div>

                <div className="ma-form-field">
                  <label>{isAr ? 'صورة البانر العريض (رفع ملف أو رابط)' : 'Image de la bannière'}</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCreativeImageUpload}
                      style={{ fontSize: '0.82rem' }}
                    />
                    {creativeImage && (
                      <button
                        type="button"
                        onClick={() => setCreativeImage('')}
                        style={{ padding: '4px 8px', fontSize: '0.75rem', background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
                      >
                        {isAr ? 'حذف' : 'Supprimer'}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Live Preview of Banner */}
              <div className="ma-banner-live-preview">
                <span className="ma-preview-label">{isAr ? 'معاينة البانر في واجهة السوق:' : 'Aperçu en direct :'}</span>
                <div
                  className="ma-preview-card"
                  style={{
                    backgroundImage: `linear-gradient(to right, rgba(15, 23, 42, 0.85) 0%, rgba(15, 23, 42, 0.4) 60%, rgba(0, 0, 0, 0.1) 100%), url(${creativeImage || activeCampaign.bannerImage || 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1200&q=80'})`,
                  }}
                >
                  <span className="ma-preview-tag">{isAr ? 'إعلان ممول' : 'SPONSORISÉ'}</span>
                  <h4>{creativeTitle || (isAr ? 'عنوان إعلان متجرك يظهر هنا' : 'Titre de votre bannière')}</h4>
                  <p>{creativeSubtitle || (isAr ? 'الوصف الفرعي والعروض الحصرية تظهر هنا بشكل احترافي وجذاب' : 'Sous-titre et détails de l’offre')}</p>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
                <button
                  type="submit"
                  disabled={isSubmittingCreative}
                  className="ma-submit-creative-btn"
                >
                  <Send size={16} />
                  <span>{isSubmittingCreative ? (isAr ? 'جاري الإرسال...' : 'Envoi...') : (isAr ? 'إرسال التصميم للإدارة للمصادقة والنشر ←' : 'Soumettre à l’administration')}</span>
                </button>
              </div>
            </form>
          </div>
        </section>
      )}

      {/* ═══ PENDING OFFER REQUEST ALERT STRIP ═══ */}
      {pendingRequest && (
        <div className="ma-pending-request-strip">
          <div className="ma-pending-icon-wrap">
            <Clock size={22} className="ma-pending-clock-spin" />
          </div>
          <div className="ma-pending-info">
            <div className="ma-pending-badge">
              <span className="ma-pending-pulse-dot" />
              <span>{isAr ? 'طلبك قيد المراجعة والمصادقة' : 'Demande en cours d’examen'}</span>
            </div>
            <h3 className="ma-pending-title">
              {isAr ? `أنت بانتظار مصادقة وتفعيل: ${pendingRequest.offerTitleAr}` : `En attente d’activation : ${pendingRequest.offerTitleFr || pendingRequest.offerTitleAr}`}
            </h3>
            <p className="ma-pending-meta">
              {isAr
                ? `تم إرسال الطلب بتاريخ ${new Date(pendingRequest.createdAt).toLocaleDateString('ar-MA')} وهو قيد معالجة الإدارة. لا يمكن إرسال طلب جديد حتى يتم البت فيه والمصادقة عليه.`
                : `Demande envoyée le ${new Date(pendingRequest.createdAt).toLocaleDateString()} — En cours de traitement par l’administration.`}
            </p>
          </div>
          <span className="ma-pending-pill-status">
            {isAr ? 'في الانتظار (En cours)' : 'En attente'}
          </span>
        </div>
      )}

      {/* ═══ SWITCH VIEW 1: CAROUSEL BILLBOARD ADS ═══ */}
      {activeTab === 'carousel' && (
        <section className="ma-cards-container">
          <div className="ma-tab-intro">
            <h2 className="ma-tab-heading">
              <Megaphone size={20} color="#2563eb" />
              <span>{isAr ? 'باقات إعلانات البانر العريض في الكاروسيل الرئيسي للسوق' : 'Grand Carrousel Billboard Advertising'}</span>
            </h2>
            <p className="ma-tab-subheading">
              {isAr
                ? 'انشر بانرك الإعلاني في أعلى صفحة السوق الفلاحي ليظهر مباشرة أمام كل المشترين والفلاحين والتعاونيات في المغرب.'
                : 'Affichez votre bannière publicitaire en tête du marché et touchez des milliers d’agriculteurs et acheteurs.'}
            </p>
          </div>

          <div className="ma-cards-grid">
            {CAROUSEL_PACKS.map((pack) => (
              <div
                key={pack.id}
                className={`ma-pack-card ${pack.popular ? 'popular' : ''}`}
                style={{ '--card-accent': pack.color }}
              >
                {pack.popular && (
                  <div className="ma-card-ribbon">
                    <Sparkles size={12} />
                    <span>{isAr ? 'الأكثر طلباً' : (isFr ? 'Le Plus Populaire' : 'Most Popular')}</span>
                  </div>
                )}

                <div className="ma-card-header">
                  <span className="ma-duration-badge" style={{ background: `${pack.color}15`, color: pack.color }}>
                    <Clock size={14} style={{ display: 'inline', marginInlineEnd: 4 }} />
                    {isAr ? pack.titleAr : (isFr ? pack.titleFr : pack.titleEn)}
                  </span>
                  <p className="ma-card-tagline">
                    {isAr ? pack.taglineAr : (isFr ? pack.taglineFr : pack.taglineEn)}
                  </p>
                </div>

                <div className="ma-card-pricing">
                  <div className="ma-price-amount-row">
                    <span className="ma-price-num">{pack.priceMAD.toLocaleString()}</span>
                    <span className="ma-price-curr">{isAr ? 'درهم' : 'MAD'}</span>
                  </div>
                  <span className="ma-period-hint">
                    {isAr ? `مدة العرض: ${pack.durationLabelAr}` : `Durée: ${pack.durationLabelFr}`}
                  </span>
                </div>

                <ul className="ma-features-list">
                  {(isAr ? pack.featuresAr : (isFr ? pack.featuresFr : pack.featuresEn)).map((feat, idx) => (
                    <li key={idx} className="ma-feature-item">
                      <div className="ma-check-circle" style={{ background: `${pack.color}20`, color: pack.color }}>
                        <Check size={13} />
                      </div>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <div className="ma-card-actions">
                  {(() => {
                    const isThisPending = pendingRequest && pendingRequest.offerKey === pack.id;
                    const isAnyPending = Boolean(pendingRequest);

                    return (
                      <button
                        type="button"
                        disabled={isAnyPending}
                        className={`ma-order-btn ${isThisPending ? 'ma-order-btn--pending' : ''}`}
                        style={{ background: isAnyPending ? '#94a3b8' : pack.color }}
                        onClick={() => handleOpenModal(pack)}
                      >
                        {isThisPending ? (
                          <>
                            <Clock size={15} className="ma-spin-slow" />
                            <span>{isAr ? 'في الانتظار (En cours)...' : 'En attente (En cours)...'}</span>
                          </>
                        ) : isAnyPending ? (
                          <>
                            <Clock size={15} />
                            <span>{isAr ? 'طلب آخر قيد الانتظار' : 'Demande déjà en cours'}</span>
                          </>
                        ) : (
                          <>
                            <Send size={15} />
                            <span>{isAr ? `طلب هذا الإشهار (${pack.priceMAD} د.م)` : `Commander (${pack.priceMAD} MAD)`}</span>
                          </>
                        )}
                      </button>
                    );
                  })()}

                  <button
                    type="button"
                    className="ma-wa-btn"
                    onClick={() => handleWhatsAppInquiry(pack)}
                    title={isAr ? 'تواصل عبر واتساب' : 'Contacter sur WhatsApp'}
                  >
                    <MessageCircle size={15} />
                    <span>{isAr ? 'استفسار عبر واتساب' : 'WhatsApp'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ═══ SWITCH VIEW 2: PRODUCT PUBLISHING PACKS ═══ */}
      {activeTab === 'products' && (
        <section className="ma-cards-container">
          <div className="ma-tab-intro">
            <h2 className="ma-tab-heading">
              <Package size={20} color="#16a34a" />
              <span>{isAr ? 'باقات نشر المنتجات وتوثيق المتاجر الفلاحية' : 'Packs de Publication & Boutiques Agricoles'}</span>
            </h2>
            <p className="ma-tab-subheading">
              {isAr
                ? 'اختر حجم النشر اليومي المناسب لمتجرك: من 3 إلى 10 منتجات يومياً مع شارة التوثيق الزرقاء الملكية والصدارة في نتائج البحث.'
                : 'Publiez de 3 à 10 produits par jour avec le badge de vérification officiel et le référencement prioritaire.'}
            </p>
          </div>

          <div className="ma-cards-grid">
            {PRODUCT_PACKS.map((pack) => (
              <div
                key={pack.id}
                className={`ma-pack-card ${pack.popular ? 'popular' : ''} ${pack.hasVerifiedBadge ? 'vip-border' : ''}`}
                style={{ '--card-accent': pack.color }}
              >
                {pack.popular && (
                  <div className="ma-card-ribbon">
                    <Sparkles size={12} />
                    <span>{isAr ? 'الأكثر طلباً' : (isFr ? 'Le Plus Populaire' : 'Most Popular')}</span>
                  </div>
                )}

                {pack.hasVerifiedBadge && (
                  <div className="ma-card-ribbon vip">
                    <InstagramVerifiedBadge size={13} />
                    <span>{isAr ? 'شارة التوثيق الزرقاء' : 'Badge Bleu Vérifié'}</span>
                  </div>
                )}

                <div className="ma-card-header">
                  <span className="ma-duration-badge" style={{ background: `${pack.color}15`, color: pack.color }}>
                    <Package size={14} style={{ display: 'inline', marginInlineEnd: 4 }} />
                    {isAr ? pack.titleAr : (isFr ? pack.titleFr : pack.titleEn)}
                  </span>
                  <p className="ma-card-tagline">
                    {isAr ? pack.taglineAr : (isFr ? pack.taglineFr : pack.taglineEn)}
                  </p>
                </div>

                <div className="ma-card-pricing">
                  <div className="ma-price-amount-row">
                    <span className="ma-price-num">{pack.priceMAD.toLocaleString()}</span>
                    <span className="ma-price-curr">{isAr ? 'درهم' : 'MAD'}</span>
                  </div>
                  <span className="ma-period-hint">
                    {isAr ? `اشتراك شهري — حتى ${pack.limitPerDay} منتجات/يوم` : `${pack.limitPerDay} produits/jour — mensuel`}
                  </span>
                </div>

                <ul className="ma-features-list">
                  {(isAr ? pack.featuresAr : (isFr ? pack.featuresFr : pack.featuresEn)).map((feat, idx) => (
                    <li key={idx} className="ma-feature-item">
                      <div className="ma-check-circle" style={{ background: `${pack.color}20`, color: pack.color }}>
                        <Check size={13} />
                      </div>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <div className="ma-card-actions">
                  {(() => {
                    const isCurrentActivePack = userStore?.packId === pack.id;
                    const isThisPending = pendingRequest && pendingRequest.offerKey === pack.id;
                    const isAnyPending = Boolean(pendingRequest);
                    const isButtonDisabled = Boolean(isCurrentActivePack || isAnyPending);

                    return (
                      <button
                        type="button"
                        disabled={isButtonDisabled}
                        className={`ma-order-btn ${isCurrentActivePack ? 'ma-order-btn--active-pack' : ''} ${isThisPending ? 'ma-order-btn--pending' : ''}`}
                        style={{
                          background: isCurrentActivePack ? '#10b981' : isAnyPending ? '#94a3b8' : pack.color,
                        }}
                        onClick={() => handleOpenModal(pack)}
                      >
                        {isCurrentActivePack ? (
                          <>
                            <Check size={15} />
                            <span>{isAr ? 'باقتك الحالية المفعلة' : 'Votre Pack Actuel'}</span>
                          </>
                        ) : isThisPending ? (
                          <>
                            <Clock size={15} className="ma-spin-slow" />
                            <span>{isAr ? 'في الانتظار (En cours)...' : 'En attente (En cours)...'}</span>
                          </>
                        ) : isAnyPending ? (
                          <>
                            <Clock size={15} />
                            <span>{isAr ? 'طلب آخر قيد الانتظار' : 'Demande en cours'}</span>
                          </>
                        ) : (
                          <>
                            <Send size={15} />
                            <span>{isAr ? `طلب هذه الباقة (${pack.priceMAD} د.م/شهر)` : `Commander (${pack.priceMAD} MAD/mois)`}</span>
                          </>
                        )}
                      </button>
                    );
                  })()}

                  <button
                    type="button"
                    className="ma-wa-btn"
                    onClick={() => handleWhatsAppInquiry(pack)}
                    title={isAr ? 'تواصل عبر واتساب' : 'Contacter sur WhatsApp'}
                  >
                    <MessageCircle size={15} />
                    <span>{isAr ? 'استفسار عبر واتساب' : 'WhatsApp'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ═══ SWITCH VIEW 3: THE MEGA VIP COMBO (العرض الملكي الشامل — محدود) ═══ */}
      {activeTab === 'combo' && (
        <section className="ma-combo-container">
          <div className="ma-combo-hero-card">
            {/* Top Scarcity / Limited Availability Bar */}
            <div className="ma-scarcity-bar">
              <div className="ma-scarcity-pill">
                <span className="ma-scarcity-dot" />
                <Zap size={14} />
                <strong>
                  {isAr
                    ? `عرض حصري محدود — متبقي ${MEGA_COMBO.remainingSeats} مقاعد فقط لهذا الشهر!`
                    : `Offre Royale Limitée — Plus que ${MEGA_COMBO.remainingSeats} places disponibles ce mois-ci !`}
                </strong>
              </div>

              <div className="ma-scarcity-progress-box">
                <span>{isAr ? `تم حجز 7 من 10 مقاعد` : '7 sur 10 réservées'}</span>
                <div className="ma-scarcity-meter">
                  <div className="ma-scarcity-fill" style={{ width: '70%' }} />
                </div>
              </div>
            </div>

            {/* Header Identity Row */}
            <div className="ma-combo-header">
              <div className="ma-combo-title-area">
                <div className="ma-combo-badge-row">
                  <span className="ma-combo-crown-badge">
                    <Crown size={15} />
                    <span>{isAr ? 'العرض الأقوى في المنصة' : 'Offre Suprême'}</span>
                  </span>
                  <span className="ma-combo-verified-badge">
                    <InstagramVerifiedBadge size={16} />
                    <span>{isAr ? 'شارة التوثيق الزرقاء الرسمية' : 'Badge Bleu Vérifié'}</span>
                  </span>
                </div>

                <h2 className="ma-combo-title">
                  {isAr ? MEGA_COMBO.titleAr : (isFr ? MEGA_COMBO.titleFr : MEGA_COMBO.titleEn)}
                </h2>

                <p className="ma-combo-subtitle">
                  {isAr ? MEGA_COMBO.subtitleAr : (isFr ? MEGA_COMBO.subtitleFr : MEGA_COMBO.subtitleEn)}
                </p>
              </div>

              {/* Price Banner */}
              <div className="ma-combo-price-card">
                <span className="ma-combo-price-label">{isAr ? 'سعر العرض الشامل الموحد:' : 'Tarif Préférentiel :'}</span>
                <div className="ma-combo-price-row">
                  <span className="ma-combo-old-price">{MEGA_COMBO.originalPriceMAD} د.م</span>
                  <span className="ma-combo-price-val">{MEGA_COMBO.priceMAD.toLocaleString()}</span>
                  <span className="ma-combo-price-currency">{isAr ? 'درهم/شهر' : 'MAD/mois'}</span>
                </div>
                <span className="ma-combo-savings-tag">
                  {isAr ? `وفر ${MEGA_COMBO.savingsMAD} درهم شهرياً` : `Économisez ${MEGA_COMBO.savingsMAD} MAD`}
                </span>
              </div>
            </div>

            {/* The 6 Comprehensive Perks Grid */}
            <div className="ma-combo-perks-section">
              <h3 className="ma-perks-section-title">
                <Sparkles size={18} color="#d97706" />
                <span>{isAr ? 'ماذا يتضمن العرض الملكي الشامل؟' : 'Ce qui est inclus dans le Pack Royal :'}</span>
              </h3>

              <div className="ma-combo-perks-grid">
                {(isAr ? MEGA_COMBO.perksAr : (isFr ? MEGA_COMBO.perksFr : MEGA_COMBO.perksEn)).map((perk, idx) => (
                  <div key={idx} className="ma-combo-perk-card">
                    <div className="ma-perk-icon-circle">
                      <Check size={16} />
                    </div>
                    <div className="ma-perk-texts">
                      <h4 className="ma-perk-title">{perk.title}</h4>
                      <p className="ma-perk-desc">{perk.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions Bar */}
            <div className="ma-combo-actions-bar">
              {(() => {
                const isCurrentActiveCombo = userStore?.packId === 'mega_vip';
                const isThisPending = pendingRequest && pendingRequest.offerKey === 'mega_vip_combo';
                const isAnyPending = Boolean(pendingRequest);
                const isComboDisabled = Boolean(isCurrentActiveCombo || isAnyPending);

                return (
                  <button
                    type="button"
                    disabled={isComboDisabled}
                    className={`ma-combo-primary-btn ${isCurrentActiveCombo ? 'ma-combo-primary-btn--active' : ''} ${isThisPending ? 'ma-combo-primary-btn--pending' : ''}`}
                    onClick={() => handleOpenModal(MEGA_COMBO)}
                  >
                    {isCurrentActiveCombo ? (
                      <>
                        <Check size={18} />
                        <span>{isAr ? 'العرض الملكي مفعل حالياً بمتجرك' : 'Offre Royale Active'}</span>
                      </>
                    ) : isThisPending ? (
                      <>
                        <Clock size={18} className="ma-spin-slow" />
                        <span>{isAr ? 'في الانتظار (En cours)...' : 'En attente (En cours)...'}</span>
                      </>
                    ) : isAnyPending ? (
                      <>
                        <Clock size={18} />
                        <span>{isAr ? 'لديك طلب قيد الانتظار' : 'Demande en cours'}</span>
                      </>
                    ) : (
                      <>
                        <Crown size={18} />
                        <span>{isAr ? `طلب وتفعيل العرض الملكي الشامل (${MEGA_COMBO.priceMAD} د.م)` : `Activer l'Offre Royale (${MEGA_COMBO.priceMAD} MAD)`}</span>
                      </>
                    )}
                  </button>
                );
              })()}

              <button
                type="button"
                className="ma-combo-wa-btn"
                onClick={() => handleWhatsAppInquiry(MEGA_COMBO)}
              >
                <MessageCircle size={18} />
                <span>{isAr ? 'استفسار فوري عبر واتساب مع المستشار' : 'Contacter le conseiller VIP'}</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ═══ ADS SUBMISSION MODAL ═══ */}
      {selectedPackForModal && (
        <div className="ma-modal-overlay" onClick={() => setSelectedPackForModal(null)}>
          <div className="ma-modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="ma-modal-header">
              <div className="ma-modal-title">
                {selectedPackForModal.id === 'mega_vip_combo' ? (
                  <Crown size={20} color="#d97706" />
                ) : (
                  <Megaphone size={18} color="#2563eb" />
                )}
                <span>{isAr ? `تأكيد طلب: [${selectedPackForModal.titleAr}]` : `Confirmation: [${selectedPackForModal.titleFr}]`}</span>
              </div>
              <button
                type="button"
                className="ma-modal-close"
                onClick={() => setSelectedPackForModal(null)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleConfirmOrderRequest} className="ma-modal-form">
              <div className="ma-modal-notice-box">
                <ShieldCheck size={18} color="#16a34a" />
                <p>
                  {isAr
                    ? `سيتم إرسال طلبك بقيمة [${selectedPackForModal.priceMAD} درهم] مباشرة إلى إدارة سُقيا ماركت للمصادقة وتفعيل الخدمة في متجرك.`
                    : `Votre demande de ${selectedPackForModal.priceMAD} MAD sera transmise pour vérification et activation immédiate.`}
                </p>
              </div>

              <div className="ma-form-row">
                <label className="ma-form-label">{isAr ? 'اسم المتجر أو الضيعة *' : 'Nom de la boutique / ferme *'}</label>
                <input
                  type="text"
                  required
                  placeholder={isAr ? 'مثال: تعاونية سوس للمعدات الفلاحية' : 'Ex: Souss Coop'}
                  value={adStoreName}
                  onChange={(e) => setAdStoreName(e.target.value)}
                  className="ma-form-input"
                />
              </div>

              <div className="ma-form-grid-2">
                <div className="ma-form-row">
                  <label className="ma-form-label">{isAr ? 'رقم الهاتف والواتساب *' : 'Téléphone / WhatsApp *'}</label>
                  <input
                    type="tel"
                    required
                    placeholder="0661234567"
                    value={adPhone}
                    onChange={(e) => setAdPhone(e.target.value)}
                    className="ma-form-input"
                  />
                </div>

                <div className="ma-form-row">
                  <label className="ma-form-label">{isAr ? 'المدينة / الإقليم *' : 'Ville / Région *'}</label>
                  <input
                    type="text"
                    required
                    placeholder={isAr ? 'مثال: تارودانت / سوس ماسة' : 'Ex: Taroudant'}
                    value={adCity}
                    onChange={(e) => setAdCity(e.target.value)}
                    className="ma-form-input"
                  />
                </div>
              </div>

              {(selectedPackForModal.type === 'carousel_ads' || selectedPackForModal.id === 'mega_vip_combo') && (
                <div className="ma-form-row">
                  <label className="ma-form-label">
                    {isAr ? 'عنوان الإشهار المقترح للبانر في الكاروسيل:' : 'Titre suggéré pour la bannière :'}
                  </label>
                  <input
                    type="text"
                    placeholder={isAr ? 'مثال: عروض الموسم على مضخات السقي وتجهيزات الطاقة الشمسية' : 'Ex: Promo saisonnière pompes solaires'}
                    value={adTitle}
                    onChange={(e) => setAdTitle(e.target.value)}
                    className="ma-form-input"
                  />
                </div>
              )}

              <div className="ma-modal-footer">
                <button
                  type="button"
                  className="ma-btn-cancel"
                  onClick={() => setSelectedPackForModal(null)}
                >
                  {isAr ? 'إلغاء' : 'Annuler'}
                </button>

                <button type="submit" disabled={isSubmitting} className="ma-btn-confirm">
                  <Send size={15} />
                  <span>
                    {isSubmitting
                      ? (isAr ? 'جاري الإرسال...' : 'Envoi en cours...')
                      : (isAr ? `تأكيد الطلب (${selectedPackForModal.priceMAD} د.م)` : `Confirmer (${selectedPackForModal.priceMAD} MAD)`)}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
