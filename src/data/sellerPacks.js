// ==========================================================================
// SAQYA — Seller Subscription Plans & Advertisement Packages
// Official Moroccan Agri-Marketplace Tiers
// ==========================================================================

export const SELLER_PACKS = [
  {
    id: 'free',
    nameAr: 'الباقة المجانية (فلاح مبتدئ)',
    nameFr: 'Pack Gratuit (Débutant)',
    nameEn: 'Free Pack (Starter)',
    price: 0,
    periodAr: 'مجاناً مدى الحياة',
    periodFr: 'Gratuit à vie',
    periodEn: 'Free forever',
    dailyProductLimit: 1,
    maxViewsPerDay: 100,
    hasVerifiedBadge: false,
    hasPriorityListing: false,
    hasTopSearchRank: false,
    hasCarouselBanner: false,
    badgeColor: '#6B7280',
    featuresAr: [
      'نشر منتوج واحد (1) يومياً في السوق',
      'ظهور قياسي في نتائج البحث',
      'حد أقصى 100 مشاهدة يومياً',
      'زر التواصل عبر الهاتف المباشر',
    ],
    featuresFr: [
      'Publication de 1 produit par jour',
      'Affichage standard dans le catalogue',
      'Limite de 100 vues par jour',
      'Bouton de contact téléphonique direct',
    ],
    featuresEn: [
      'Post 1 product per day',
      'Standard catalog visibility',
      'Up to 100 views per day',
      'Direct phone call contact button',
    ],
  },
  {
    id: 'starter',
    nameAr: 'باقة الفلاح النشيط (Starter)',
    nameFr: 'Pack Agriculteur Actif',
    nameEn: 'Active Farmer Pack',
    price: 149,
    periodAr: 'درهم / شهرياً',
    periodFr: 'MAD / mois',
    periodEn: 'MAD / month',
    dailyProductLimit: 3,
    maxViewsPerDay: 500,
    hasVerifiedBadge: false,
    hasPriorityListing: false,
    hasTopSearchRank: false,
    hasCarouselBanner: false,
    badgeColor: '#10B981',
    featuresAr: [
      'نشر حتى 3 منتجات يومياً في السوق',
      'ظهور مميز يصل لأكثر من 500 مشترٍ يومياً',
      'زر واتساب مباشر للطلبات مع رسالة جاهزة',
      'إحصائيات مبيعات المتجر الأساسية',
    ],
    featuresFr: [
      'Publication de jusqu’à 3 produits par jour',
      'Visibilité élargie jusqu’à 500 acheteurs/jour',
      'Bouton WhatsApp direct avec message pré-rempli',
      'Statistiques de ventes de base',
    ],
    featuresEn: [
      'Post up to 3 products per day',
      'Broad visibility reaching 500+ buyers/day',
      'Direct WhatsApp order button with pre-filled message',
      'Basic store sales statistics',
    ],
  },
  {
    id: 'pro',
    nameAr: 'باقة التاجر المحترف (Pro)',
    nameFr: 'Pack Vendeur Pro',
    nameEn: 'Pro Seller Pack',
    price: 299,
    periodAr: 'درهم / شهرياً',
    periodFr: 'MAD / mois',
    periodEn: 'MAD / month',
    dailyProductLimit: 5,
    maxViewsPerDay: 2000,
    hasVerifiedBadge: false,
    hasPriorityListing: true,
    hasTopSearchRank: false,
    hasCarouselBanner: false,
    popular: true,
    badgeColor: '#3B82F6',
    featuresAr: [
      'نشر حتى 5 منتجات يومياً في السوق',
      'أسبقية الظهور: منتجاتك تسبق الحسابات العادية',
      'شارة تاجر معتمد في بطاقة المنتوج',
      'لوحة تحكم متقدمة بالأرباح والطلبات',
      'تنبيهات فورية عند نقر المشترين على واتساب',
    ],
    featuresFr: [
      'Publication de jusqu’à 5 produits par jour',
      'Affichage prioritaire devant les comptes standards',
      'Badge Vendeur Agréé sur chaque produit',
      'Tableau de bord avancé des bénéfices et commandes',
      'Notifications instantanées de prospects WhatsApp',
    ],
    featuresEn: [
      'Post up to 5 products per day',
      'Priority listing ahead of standard sellers',
      'Approved Seller badge on each product card',
      'Advanced profit & orders analytics dashboard',
      'Instant notifications on buyer WhatsApp inquiries',
    ],
  },
  {
    id: 'vip',
    nameAr: 'باقة الموثق VIP (الشارة الزرقاء)',
    nameFr: 'Pack VIP Vérifié (Badge Bleu)',
    nameEn: 'VIP Verified Pack (Blue Badge)',
    price: 499,
    periodAr: 'درهم / شهرياً',
    periodFr: 'MAD / mois',
    periodEn: 'MAD / month',
    dailyProductLimit: 10,
    maxViewsPerDay: 10000,
    hasVerifiedBadge: true,
    hasPriorityListing: true,
    hasTopSearchRank: true,
    hasCarouselBanner: false,
    badgeColor: '#2563EB',
    featuresAr: [
      'علامة التوثيق والمصادقة الزرقاء الرسمية على المتجر والمنتجات',
      'نشر حتى 10 منتجات يومياً في السوق',
      'صدارة نتائج البحث في تصنيفك (حبوب، أسمدة، معدات...) كأول نتيجة',
      'صفحة متجر مخصصة مع غلاف وشعار المتجر الخاص بك',
      'دعم فني وتجاري هاتفي مخصص 7/7',
    ],
    featuresFr: [
      'Badge Bleu Officiel de Vérification sur la boutique et les produits',
      'Publication jusqu’à 10 produits par jour',
      'Première position garantie dans les recherches de votre catégorie',
      'Page boutique vitrine dédiée avec logo et bannière personnalisés',
      'Assistance commerciale et technique dédiée 7j/7',
    ],
    featuresEn: [
      'Official Blue Verification Badge on store profile and products',
      'Post up to 10 products per day',
      'Guaranteed #1 top position in your category search results',
      'Dedicated storefront landing page with custom banner and logo',
      'Dedicated 7/7 business and technical phone support',
    ],
  },
  {
    id: 'ads_banner',
    nameAr: 'باقة إشهار البانر المميز (Marketplace Ads)',
    nameFr: 'Pack Bannière Publicitaire (Ads)',
    nameEn: 'Marketplace Banner Ads Pack',
    price: 399,
    periodAr: 'درهم / شهرياً',
    periodFr: 'MAD / mois',
    periodEn: 'MAD / month',
    dailyProductLimit: 3,
    maxViewsPerDay: 15000,
    hasVerifiedBadge: false,
    hasPriorityListing: true,
    hasTopSearchRank: false,
    hasCarouselBanner: true,
    badgeColor: '#F59E0B',
    featuresAr: [
      'بانر إعلاني تفاعلي في واجهة السوق (Carousel Billboard)',
      'عرض منتجاتك وعروضك الخاصة لجميع زوار المنصة في أعلى الصفحة',
      'رابط نقر مباشر يحول المشترين لمتجرك أو لرقم واتسابك',
      'تقرير مشاهدات ونقرات أسبوعي دقيق',
    ],
    featuresFr: [
      'Bannière publicitaire interactive en tête de marché (Carousel)',
      'Affichage de vos offres à 100% des visiteurs en haut de page',
      'Lien direct vers votre boutique ou votre numéro WhatsApp',
      'Rapport hebdomadaire des clics et de visibilité',
    ],
    featuresEn: [
      'Interactive billboard banner in the top marketplace carousel',
      'Promote your deals to 100% of marketplace visitors at the top',
      'Direct link driving buyers to your store or WhatsApp chat',
      'Accurate weekly impressions and click-through reports',
    ],
  },
  {
    id: 'mega_vip',
    nameAr: 'الباقة الكبرى المتكاملة (Mega VIP + Ads)',
    nameFr: 'Pack Méga VIP Intégral (+ Ads)',
    nameEn: 'Mega VIP All-Inclusive (+ Ads)',
    price: 799,
    periodAr: 'درهم / شهرياً',
    periodFr: 'MAD / mois',
    periodEn: 'MAD / month',
    dailyProductLimit: 15,
    maxViewsPerDay: 50000,
    hasVerifiedBadge: true,
    hasPriorityListing: true,
    hasTopSearchRank: true,
    hasCarouselBanner: true,
    badgeColor: '#8B5CF6',
    featuresAr: [
      'كل مميزات باقة الموثق VIP + باقة إشهار البانر المميز معاً',
      'علامة التوثيق الزرقاء وصدارة البحث المطلقة',
      'بانر إعلاني مميز رئيسي في واجهة السوق على مدار الشهر',
      'نشر حتى 15 منتجاً يومياً بدون قيود',
      'مدير حساب خاص لترويج منتجاتك وتصميم البانرات',
    ],
    featuresFr: [
      'Toutes les options du Pack VIP + Bannière Publicitaire incluses',
      'Badge Bleu Vérifié et première place absolue dans les recherches',
      'Bannière publicitaire premium en tête de carrousel tout le mois',
      'Publication jusqu’à 15 produits par jour',
      'Chargé de compte dédié pour concevoir vos bannières et stimuler vos ventes',
    ],
    featuresEn: [
      'All VIP Verified features + Billboard Banner Ads included',
      'Blue Verification Badge and absolute top ranking in searches',
      'Featured top carousel banner all month long',
      'Post up to 15 products per day with zero friction',
      'Dedicated account manager to design banners and boost sales',
    ],
  },
];

export function getSellerPack(packId) {
  return SELLER_PACKS.find((p) => p.id === packId) || SELLER_PACKS[0];
}

export function getPackName(pack, lang = 'ar') {
  if (!pack) return '';
  if (lang.startsWith('fr')) return pack.nameFr || pack.nameAr;
  if (lang.startsWith('en')) return pack.nameEn || pack.nameAr;
  return pack.nameAr;
}

export function getPackFeatures(pack, lang = 'ar') {
  if (!pack) return [];
  if (lang.startsWith('fr')) return pack.featuresFr || pack.featuresAr;
  if (lang.startsWith('en')) return pack.featuresEn || pack.featuresAr;
  return pack.featuresAr;
}
