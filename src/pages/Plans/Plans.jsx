// ==========================================================================
// SAQYA App 1 — Smart Agriculture & Farm IoT Packages (باقات سقيا الذكية)
// Modern, premium SaaS & Hardware pricing for Moroccan Farmers & Cooperatives
// Trilingual (AR/FR/EN), Theme-Aware (Dark/Light), Tactile 3D Vector Icons,
// Responsive & Accessible with Real-time Booking and Admin Status Synchronization
// ==========================================================================

import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Check,
  Sparkles,
  ShieldCheck,
  Clock,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Phone,
  User,
  MapPin,
  Calendar,
  X as CloseIcon,
  HelpCircle,
  Truck,
  Tractor,
  Layers,
  Zap,
  Award,
  Bot,
  Cpu,
  Users,
  Compass,
} from 'lucide-react';

import { useNotifications } from '../../contexts/NotificationContext';
import { useAuth } from '../../contexts/AuthContext';
import storageService from '../../services/storageService';
import {
  Icon3DDiyRobot,
  Icon3DProRobotTech,
  Icon3DBasicApp,
  Icon3DAiAdvisor,
  Icon3DCooperative,
} from '../../components/common/FarmPlans3DIcons';
import './Plans.css';

// ==========================================================================
// Main App 1 Plans Component
// ==========================================================================

export default function Plans() {
  const { t, i18n } = useTranslation();
  const isAr = (i18n.language || 'ar').startsWith('ar');
  const isFr = (i18n.language || '').startsWith('fr');
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;
  const { user } = useAuth();
  const { showToast, addNotification, sendNotificationToAdmin } = useNotifications();

  // Active Filter Tab: 'all' | 'hardware' | 'software'
  const [activeCategory, setActiveCategory] = useState('all');

  // Active / Pending Subscription State across the app
  const [allSubscriptions, setAllSubscriptions] = useState(() => storageService.getPackSubscriptions());
  const [activeSubscription, setActiveSubscription] = useState(null);

  // Sync subscriptions for current farmer
  useEffect(() => {
    const subs = storageService.getPackSubscriptions();
    setAllSubscriptions(subs);
    if (subs && subs.length > 0) {
      // Find latest approved or pending subscription for this user
      const userSubs = subs.filter((s) => {
        if (!user || user.id === 'guest-user') return true;
        return (
          s.customerId === user.id ||
          s.userId === user.id ||
          (user.email && s.customerEmail === user.email)
        );
      });
      const topSub = userSubs.find((s) => s.status === 'approved') || userSubs[0] || subs[0];
      setActiveSubscription(topSub);
    }
  }, [user]);

  // Booking Modal State
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [formError, setFormError] = useState('');
  const [orderForm, setOrderForm] = useState({
    fullName: 'محمد أوعلي (فلاح سُقيا)',
    farmName: 'ضيعة سُقيا النموذجية',
    phone: '0661234567',
    province: 'سوس ماسة (أكادير / تارودانت)',
    notes: '',
  });

  // Pre-fill farmer data if logged in
  useEffect(() => {
    if (user) {
      const userPhone = user.user_metadata?.phone;
      const validPhone = userPhone && !userPhone.includes('@') ? userPhone : '0661234567';
      setOrderForm((prev) => ({
        ...prev,
        fullName: user.user_metadata?.full_name || (user.email ? user.email.split('@')[0] : prev.fullName) || 'محمد أوعلي (فلاح سُقيا)',
        farmName: user.user_metadata?.farm_name || prev.farmName || 'ضيعة سُقيا النموذجية',
        phone: validPhone,
        province: user.user_metadata?.province || prev.province || 'سوس ماسة (أكادير / تارودانت)',
      }));
    }
  }, [user]);

  // The 5 Smart Pricing Offers directly from user specification:
  // 1. DIY pack (3,500 MAD one time) — Robot kit + guide to install it himself
  // 2. Pro pack (5,900 MAD one time) — Robot installed and calibrated by a technician, plus training
  // 3. Basic plan (99 MAD / month) — App: field map, moisture results, weather
  // 4. Pro plan (199 MAD / month) — + AI irrigation advisor (liters and minutes per parcel)
  // 5. Cooperative plan (399 MAD / month) — For cooperatives: several farms and several users
  const ALL_OFFERS = useMemo(() => [
    {
      id: 'pack_diy',
      category: 'hardware',
      categoryBadge: isAr ? 'عتاد (دفعة واحدة)' : isFr ? 'Matériel (Achat unique)' : 'Hardware (One-time)',
      name: isAr ? 'باقة التثبيت الذاتي (DIY pack)' : isFr ? 'Pack DIY (Auto-Installation)' : 'DIY pack',
      price: '3,500',
      priceBilling: isAr ? 'درهم (دفعة واحدة)' : isFr ? 'MAD (achat unique)' : 'MAD (one time)',
      suggestedPriceFull: isAr ? '3,500 درهم (دفعة واحدة)' : '3,500 MAD (one time)',
      art: <Icon3DDiyRobot size={72} />,
      badge: isAr ? 'اقتصادي ومستقل' : isFr ? 'Économique & Autonome' : 'Independent & Cost-Effective',
      tag: isAr ? 'تركيب ذاتي' : isFr ? 'Auto-Installation' : 'Self-Install',
      farmerGets: isAr
        ? 'كيت الروبوت + دليل التثبيت الذاتي لتركيبه بنفسه'
        : isFr
        ? 'Kit robot + guide pour l\'installer soi-même'
        : 'Robot kit + guide to install it himself',
      desc: isAr
        ? 'عتاد روبوت زراعي كامل مع دليل إرشادي تفاعلي يُمكّن الفلاح من تجميع وضبط الروبوت بنفسه وبأقل تكلفة.'
        : isFr
        ? 'Kit matériel complet avec guide illustré et vidéos pour une installation autonome par l\'agriculteur au meilleur coût.'
        : 'Full mobile robot hardware kit with interactive guides for farmers wishing to install and calibrate independently at minimal cost.',
      features: [
        isAr ? 'عتاد روبوت سقيا الزراعي المتنقل (هيكل متين IP65 مقاوم للعوامل الجوية)' : isFr ? 'Robot agricole mobile SAQYA tout-terrain étanche IP65' : 'SAQYA all-terrain mobile ag-robot with IP65 weatherproof chassis',
        isAr ? 'مجموعة مستشعرات رطوبة وحرارة التربة المدمجة عالية الدقة' : isFr ? 'Sondes d\'humidité et température du sol intégrées de haute précision' : 'High-precision soil moisture & temperature sensor probe kit',
        isAr ? 'دليل إرشادي وفيديوهات تركيب خطوة بخطوة بالدارجة المغربية' : isFr ? 'Guide pas à pas illustré et tutoriels vidéo détaillés' : 'Step-by-step illustrated assembly guides & interactive video tutorials',
        isAr ? 'ربط مباشر مع تطبيق ومنصة سقيا الذكية وحساب فلاح معتمد' : isFr ? 'Accès illimité et synchronisation avec l\'application SAQYA' : 'Lifetime access and sync with the SAQYA smart farming platform',
        isAr ? 'دعم فني عن بعد عبر الواتساب والمكالمات الهاتفية' : isFr ? 'Assistance technique à distance via WhatsApp et téléphone' : 'Remote technical assistance via WhatsApp & phone',
        isAr ? 'ضمان المصنع الأصلي لقطع الغيار لمدة سنة كاملة' : isFr ? 'Garantie constructeur pièces 1 an' : '1-year comprehensive factory parts warranty',
      ],
      highlight: false,
    },
    {
      id: 'pack_pro',
      category: 'hardware',
      categoryBadge: isAr ? 'عتاد (دفعة واحدة)' : isFr ? 'Matériel (Achat unique)' : 'Hardware (One-time)',
      name: isAr ? 'الباقة الاحترافية (Pro pack)' : isFr ? 'Pack Pro (Technicien Terrain)' : 'Pro pack',
      price: '5,900',
      priceBilling: isAr ? 'درهم (دفعة واحدة)' : isFr ? 'MAD (achat unique)' : 'MAD (one time)',
      suggestedPriceFull: isAr ? '5,900 درهم (دفعة واحدة)' : '5,900 MAD (one time)',
      art: <Icon3DProRobotTech size={72} />,
      badge: isAr ? 'تركيب ومعايرة ميدانية' : isFr ? 'Installation & Calibrage' : 'Certified On-Site Setup',
      tag: isAr ? 'تقني في ضيعتك' : isFr ? 'Technicien sur site' : 'On-Site Technician',
      farmerGets: isAr
        ? 'روبوت مركب ومعاير بواسطة تقني ميداني، بالإضافة إلى التدريب'
        : isFr
        ? 'Robot installé et calibré par un technicien, plus formation'
        : 'Robot installed and calibrated by a technician, plus training',
      desc: isAr
        ? 'راحة بال تامة! إيفاد تقني معتمد لضيعتك لتركيب الروبوت، معايرة المستشعرات بدقة وفق تربتك، وتدريبك أنت وعمالك ميدانياً.'
        : isFr
        ? 'Installation clé en main sur votre exploitation par un technicien certifié, étalonnage précis selon votre type de sol et formation pratique.'
        : 'Turnkey setup by a certified technician dispatched directly to your farm, tailored soil sensor calibration, and comprehensive team training.',
      features: [
        isAr ? 'روبوت زراعي مجمع ومختبر وجاهز للعمل الفوري في حقلك' : isFr ? 'Robot complet assemblé, testé et prêt à l\'emploi sur vos parcelles' : 'Complete agricultural robot assembled and calibrated on-site',
        isAr ? 'إيفاد تقني معتمد من سقيا مباشرة إلى ضيعتك أينما كنت بالمغرب' : isFr ? 'Déplacement d\'un technicien certifié SAQYA partout au Maroc' : 'Certified SAQYA technician dispatched directly to your farm across Morocco',
        isAr ? 'معايرة مخصصة لمستشعرات التربة حسب نوعية أرضك (طينية، رملية، حمري)' : isFr ? 'Étalonnage précis des sondes selon la texture de votre terre' : 'Custom sensor calibration tailored to your exact soil texture',
        isAr ? 'إجراء أول جولة فحص حية (Live Patrol) ورسم الخريطة الحرارية الأولى' : isFr ? 'Lancement de la 1ère patrouille d\'inspection réelle et carte thermique' : 'Execution of first Live Patrol and baseline soil moisture thermal map',
        isAr ? 'تدريب ميداني عملي لك ولعمال الضيعة على التحكم والتشغيل' : isFr ? 'Formation pratique complète pour l\'exploitant et son équipe' : 'Hands-on practical training for you and your farm workers',
        isAr ? 'ضمان شامل ممتد لمدة سنتين مع أولوية التدخل السريع' : isFr ? 'Garantie intégrale 2 ans avec assistance prioritaire' : 'Extended 2-year warranty with priority maintenance intervention',
      ],
      highlight: false,
    },
    {
      id: 'plan_basic',
      category: 'software',
      categoryBadge: isAr ? 'اشتراك برمجي (شهري)' : isFr ? 'Abonnement App (Mensuel)' : 'App Subscription (Monthly)',
      name: isAr ? 'الخطة الأساسية (Basic plan)' : isFr ? 'Forfait Basic (Application)' : 'Basic plan',
      price: '99',
      priceBilling: isAr ? 'درهم / شهر' : isFr ? 'MAD / mois' : 'MAD / month',
      suggestedPriceFull: isAr ? '99 درهم / شهرياً' : '99 MAD / month',
      art: <Icon3DBasicApp size={72} />,
      badge: isAr ? 'متابعة ذكية يومية' : isFr ? 'Suivi Quotidien' : 'Daily Smart Monitoring',
      tag: isAr ? 'تطبيق وخريطة' : isFr ? 'App & Cartographie' : 'App & Field Map',
      farmerGets: isAr
        ? 'التطبيق: خريطة الحقل، نتائج ومؤشرات الرطوبة، وأحوال الطقس'
        : isFr
        ? 'App : carte des parcelles, résultats d\'humidité, météo'
        : 'App: field map, moisture results, weather',
      desc: isAr
        ? 'اشتراك رقمي خفيف يتيح لك رسم وتتبع قطع الضيعة على الخريطة، متابعة نتائج فحص الرطوبة الحية، والنشرة الجوية الزراعية.'
        : isFr
        ? 'Abonnement digital léger offrant la cartographie des parcelles, la télémétrie d\'humidité du sol et la météo agricole à 7 jours.'
        : 'Essential digital subscription offering interactive parcel mapping, real-time soil moisture telemetry, and precision agricultural weather.',
      features: [
        isAr ? 'خريطة رقمية تفاعلية لتحديد وتتبع قطع وأحواض الضيعة بدقة' : isFr ? 'Cartographie interactive et découpage précis de vos parcelles' : 'Interactive parcel mapping & management for your entire farm',
        isAr ? 'عرض مؤشرات ونتائج رطوبة وحرارة التربة الحية مع سجل الفحوصات' : isFr ? 'Télémétrie en temps réel de l\'humidité et historique des mesures' : 'Live soil moisture & temperature monitoring with historical logs',
        isAr ? 'نشرة الطقس الزراعي وسرعة الرياح وتوقعات الأمطار لـ 7 أيام' : isFr ? 'Météo agricole spécialisée à 7 jours, précipitations et vent' : '7-day precision agricultural weather forecast, wind speed & rain outlook',
        isAr ? 'تنبيهات فورية عند وصول الرطوبة لمستويات الجفاف أو الحاجة للري' : isFr ? 'Alertes instantanées de stress hydrique et seuils critiques' : 'Instant smart alerts for moisture deficit and drought risk',
        isAr ? 'تحديثات سحابية مستمرة لتطبيق سقيا على الهاتف والحاسوب' : isFr ? 'Mises à jour logicielles cloud automatiques et support' : 'Continuous cloud updates for mobile & desktop with support',
      ],
      highlight: false,
    },
    {
      id: 'plan_pro',
      category: 'software',
      categoryBadge: isAr ? 'اشتراك برمجي (شهري)' : isFr ? 'Abonnement App (Mensuel)' : 'App Subscription (Monthly)',
      name: isAr ? 'الخطة الاحترافية (Pro plan)' : isFr ? 'Forfait Pro (+ Conseiller IA)' : 'Pro plan',
      price: '199',
      priceBilling: isAr ? 'درهم / شهر' : isFr ? 'MAD / mois' : 'MAD / month',
      suggestedPriceFull: isAr ? '199 درهم / شهرياً' : '199 MAD / month',
      art: <Icon3DAiAdvisor size={72} />,
      badge: isAr ? 'الأكثر طلباً واختياراً' : isFr ? 'Le Plus Populaire' : 'Most Popular Plan',
      tag: isAr ? 'مستشار الذكاء الاصطناعي' : isFr ? 'Conseiller IA' : 'AI Irrigation Advisor',
      farmerGets: isAr
        ? '+ مستشار الري بالذكاء الاصطناعي (اللترات والدقائق لكل قطعة)'
        : isFr
        ? '+ Conseiller d\'irrigation IA (litres et minutes par parcelle)'
        : '+ AI irrigation advisor (liters and minutes per parcel)',
      desc: isAr
        ? 'الذكاء الاصطناعي في خدمة محصولك! كل ميزات التطبيق مضافاً إليها مستشار الري الذكي الذي يحسب لك كمية الماء باللتر والدقائق لكل قطعة.'
        : isFr
        ? 'L\'intelligence artificielle au service de vos cultures : calcule précisément les volumes d\'eau en litres et les minutes d\'arrosage par parcelle.'
        : 'Smart farming at its best: all app features plus our AI irrigation advisor calculating exact water in liters and runtime minutes per parcel.',
      features: [
        isAr ? 'جميع مميزات الخطة الأساسية (الخريطة، الرطوبة، أحوال الطقس الزراعي)' : isFr ? 'Toutes les fonctions du forfait Basic (carte, humidité, météo)' : 'All features from Basic Plan (mapping, live moisture, 7-day weather)',
        isAr ? 'مستشار الذكاء الاصطناعي لحساب كمية الماء الدقيقة باللتر لكل قطعة' : isFr ? 'Moteur IA calculant le volume exact d\'eau en litres par parcelle' : 'AI irrigation engine calculating exact water required in liters per parcel',
        isAr ? 'تحديد مدة تشغيل المضخات والصمامات بالدقائق بدقة لتجنب الهدر' : isFr ? 'Durée de fonctionnement des vannes calculée en minutes précises' : 'Automated runtime schedules calculated in minutes per irrigation valve',
        isAr ? 'توصيات ري مخصصة حسب نوع المحصول (طماطم، حمضيات، زيتون، فصة)' : isFr ? 'Conseils hydriques adaptés par variété et stade de croissance' : 'Crop-tailored recommendations (citrus, tomatoes, olives, alfalfa, vegetables)',
        isAr ? 'تقارير بيانية شهرية لتوفير المياه والكهرباء ومعدل نمو المحصول' : isFr ? 'Rapports d\'économies d\'eau et optimisation de la facture d\'énergie' : 'Monthly water and energy savings analytics and crop health reports',
        isAr ? 'أولوية قصوى في الاستشارات الزراعية والدعم التقني المباشر' : isFr ? 'Support agronomique et technique prioritaire par téléphone' : 'Priority agronomic advisory hotline & dedicated technical support',
      ],
      highlight: true, // Recommended Highlight Card
    },
    {
      id: 'plan_coop',
      category: 'software',
      categoryBadge: isAr ? 'اشتراك برمجي (شهري)' : isFr ? 'Abonnement App (Mensuel)' : 'App Subscription (Monthly)',
      name: isAr ? 'خطة التعاونيات (Cooperative plan)' : isFr ? 'Forfait Coopérative (Multi-Fermes)' : 'Cooperative plan',
      price: '399',
      priceBilling: isAr ? 'درهم / شهر' : isFr ? 'MAD / mois' : 'MAD / month',
      suggestedPriceFull: isAr ? '399 درهم / شهرياً' : '399 MAD / month',
      art: <Icon3DCooperative size={72} />,
      badge: isAr ? 'للتعاونيات والمزارع الكبرى' : isFr ? 'Coopératives & Multi-Domaines' : 'For Multi-Farm Cooperatives',
      tag: isAr ? 'ضيعات ومستخدمون متعددون' : isFr ? 'Multi-Utilisateurs' : 'Multi-Farm & Users',
      farmerGets: isAr
        ? 'مخصص للتعاونيات: ضيعات متعددة ومستخدمون متعددون'
        : isFr
        ? 'Pour coopératives : plusieurs fermes et plusieurs utilisateurs'
        : 'For cooperatives: several farms and several users',
      desc: isAr
        ? 'الحل الشامل للتعاونيات والمجموعات الفلاحية: إدارة عدة ضيعات ومزارع، صلاحيات لمستخدمين متعددين، ومقارنة استهلاك المياه.'
        : isFr
        ? 'La formule collaborative pour coopératives : gestion de multiples fermes, accès multi-utilisateurs et tableaux comparatifs de consommation.'
        : 'The complete collective solution for agricultural cooperatives: multi-farm management, multi-user role assignments, and aggregated water analytics.',
      features: [
        isAr ? 'إدارة مركزية موحدة لعدة ضيعات ومزارع تابعة للتعاونية' : isFr ? 'Supervision centralisée de plusieurs exploitations agricoles' : 'Centralized multi-farm management across all cooperative member estates',
        isAr ? 'حسابات متعددة مع صلاحيات مخصصة لكل مسير وفلاح وعامل' : isFr ? 'Comptes d\'accès multiples avec gestion des rôles et droits' : 'Multi-user roles and permissions (coop manager, agronomist, farm operators)',
        isAr ? 'مقارنة استهلاك المياه وكفاءة الإنتاجية بين مختلف الضيعات' : isFr ? 'Benchmarking hydrique et comparatif des rendements entre fermes' : 'Cross-farm benchmarking of water consumption and crop efficiency',
        isAr ? 'تصدير تقارير مجمعة (PDF / Excel) لعرضها على مكتب التعاونية' : isFr ? 'Exportation de rapports consolidés prêts pour les assemblées générales' : 'Consolidated executive reports (PDF / Excel) for cooperative boards',
        isAr ? 'ربط أسطول متكامل من روبوتات سقيا مع لوحة تتبع مركزية' : isFr ? 'Supervision d\'une flotte de plusieurs robots connectés' : 'Multi-robot fleet connectivity with central live status telemetry',
        isAr ? 'مستشار زراعي وتقني مخصص لمواكبة التعاونية وتدريب الفلاحين' : isFr ? 'Agronome dédié pour animer et accompagner les membres de la coopérative' : 'Dedicated agronomist advisor for member training and field follow-ups',
      ],
      highlight: false,
    },
  ], [isAr, isFr]);

  // Filtered offers by switcher
  const filteredOffers = useMemo(() => {
    if (activeCategory === 'hardware') {
      return ALL_OFFERS.filter((o) => o.category === 'hardware');
    }
    if (activeCategory === 'software') {
      return ALL_OFFERS.filter((o) => o.category === 'software');
    }
    return ALL_OFFERS;
  }, [ALL_OFFERS, activeCategory]);

  // Check the exact status of a specific plan for the current farmer
  const getPlanStatus = (planId) => {
    const cleanId = planId.replace('pack_', '').replace('plan_', '');
    const matching = allSubscriptions.find((s) => {
      const matchPack = s.packId === planId || s.packId === cleanId;
      if (!matchPack) return false;
      // Scoped to this user
      if (user && user.id !== 'guest-user') {
        return (
          s.customerId === user.id ||
          s.userId === user.id ||
          (user.email && s.customerEmail === user.email) ||
          !s.customerId // Global seeds
        );
      }
      return true;
    });

    if (!matching) return { status: 'none', sub: null };
    return { status: matching.status || 'pending', sub: matching };
  };

  const handleOpenBooking = (plan) => {
    setSelectedPlan(plan);
    setBookingSuccess(false);
    setFormError('');
  };

  const handleCloseModal = () => {
    setSelectedPlan(null);
    setBookingSuccess(false);
    setFormError('');
  };

  const handleConfirmBooking = (e) => {
    if (e) e.preventDefault();
    setIsSubmitting(true);
    setFormError('');

    const finalFullName =
      orderForm.fullName.trim() ||
      user?.user_metadata?.full_name ||
      (user?.email ? user.email.split('@')[0] : 'محمد أوعلي (فلاح سُقيا)');
    const finalFarmName =
      orderForm.farmName.trim() ||
      user?.user_metadata?.farm_name ||
      'ضيعة سُقيا النموذجية';
    let cleanPhone = orderForm.phone.trim();
    let customerEmail = user?.email || '';
    if (cleanPhone.includes('@')) {
      customerEmail = cleanPhone;
      cleanPhone = user?.user_metadata?.phone || '0661234567';
    } else if (!cleanPhone) {
      cleanPhone = user?.user_metadata?.phone || '0661234567';
    }
    const finalPhone = cleanPhone;

    try {
      const newSub = storageService.savePackSubscription({
        packId: selectedPlan.id,
        packName: selectedPlan.name,
        packTitle: selectedPlan.name,
        category: selectedPlan.category,
        billingCycle: selectedPlan.category === 'hardware' ? 'oneTime' : 'monthly',
        price: selectedPlan.price,
        customerId: user?.id || 'guest-user',
        customerEmail: customerEmail,
        customerName: finalFullName,
        farmName: finalFarmName,
        phone: cleanPhone,
        province: orderForm.province || 'سوس ماسة (أكادير / تارودانت)',
        notes: orderForm.notes.trim() || (isAr ? `طلب ${selectedPlan.name}` : `Demande pour ${selectedPlan.name}`),
        status: 'pending',
        date: new Date().toISOString(),
      });

      // Dispatch global window event so any open Admin tabs or components immediately update
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('saqya_pack_subscription_created', { detail: newSub }));
      }

      // 1. Notify Farmer
      addNotification({
        category: 'order',
        title: isAr
          ? `تم استلام طلبك في [${selectedPlan.name}]`
          : `Demande reçue pour [${selectedPlan.name}]`,
        message: isAr
          ? `طلبك قيد المراجعة والتدقيق الإداري. سيتواصل معك فريق سُقيا على الرقم (${finalPhone}) لتأكيد موعد المعاينة والتركيب أو تفعيل التطبيق.`
          : `Votre demande est en cours de validation. Notre équipe vous contactera au (${finalPhone}).`,
        timestamp: new Date().toISOString(),
        link: '/plans',
      });

      // 2. Notify Admin
      if (typeof sendNotificationToAdmin === 'function') {
        sendNotificationToAdmin({
          category: 'pack',
          title: `طلب باقة فلاحي جديد: ${selectedPlan.name}`,
          message: `أرسل الفلاح (${finalFullName}) طلباً للاشتراك في [${selectedPlan.name}] (${selectedPlan.priceBilling}) — ${finalFarmName} (${orderForm.province})، هاتف: ${finalPhone}`,
          timestamp: new Date().toISOString(),
          link: '/admin?tab=pack_requests',
          conditionKey: newSub.id,
        });
      }

      setActiveSubscription(newSub);
      setAllSubscriptions(storageService.getPackSubscriptions());
      setIsSubmitting(false);
      setBookingSuccess(true);
      showToast(
        isAr
          ? `تم إرسال طلب ${selectedPlan.name} بنجاح! طلبك قيد المراجعة والمصادقة من طرف الإدارة.`
          : `Votre commande pour ${selectedPlan.name} est en attente de validation par l'administration.`,
        'success'
      );
    } catch (err) {
      console.error('Subscription error:', err);
      setIsSubmitting(false);
      setFormError(isAr ? 'حدث خطأ أثناء معالجة الطلب.' : 'Erreur lors de la réservation.');
    }
  };

  return (
    <div className="saqya-grow-page farm-plans-page" dir={isAr ? 'rtl' : 'ltr'}>
      {/* 1. Header Section */}
      <header className="grow-hero">
        <div className="grow-hero__tag">
          <span className="grow-hero__dot" />
          <span className="grow-hero__label">
            {isAr ? 'باقات سُقيا الذكية للري والروبوت' : isFr ? 'SAQYA SMART IRRIGATION & ROBOTIQUE' : 'SAQYA SMART IRRIGATION & ROBOTICS'}
          </span>
        </div>

        <h1 className="grow-hero__title">
          {t('plans.title', isAr ? 'باقات واشتراكات سقيا الذكية' : 'Packs & Abonnements SAQYA Smart Farming')}
        </h1>

        <p className="grow-hero__subtitle">
          {t('plans.subtitle', isAr
            ? 'اختر العرض المناسب لضيعتك — عتاد روبوت اقتصادي واشتراكات برمجية ذكية لتوفير المياه ومضاعفة المحصول.'
            : 'Choisissez la formule idéale pour votre exploitation — matériel robotique accessible et abonnements logiciels intelligents pour économiser l\'eau.')}
        </p>

        {/* ═══ Top Strategy Banner (Quoting the user's concept image) ═══ */}
        <div className="plans-strategy-banner">
          <div className="plans-strategy-badge">
            <Sparkles size={16} />
            <span>{t('plans.strategyAuthor', isAr ? 'فلسفة التسعير الذكي لسُقيا' : 'Modèle économique intelligent SAQYA')}</span>
          </div>
          <blockquote className="plans-strategy-quote">
            "{t('plans.strategyQuote', isAr
              ? 'ما نقترحه: روبوت بسعر اقتصادي في المتناول مع اشتراك شهري مرن. الفلاح يدفع تكلفة بسيطة في البداية، وتستفيد الضيعة من متابعة ذكية وتوفير دائم للماء والمصاريف.'
              : 'What I\'d suggest: a cheaper robot plus a small monthly subscription. Farmers pay little at the start, and you get regular income every month.')}"
          </blockquote>
        </div>

        {/* Active / Pending / Rejected Subscription Status Banner */}
        {activeSubscription && (
          <div className={`farm-sub-status-banner ${activeSubscription.status === 'approved' ? 'approved' : activeSubscription.status === 'rejected' ? 'rejected' : 'pending'}`}>
            <Clock size={16} />
            <span>
              {activeSubscription.status === 'approved' ? (
                <>
                  {isAr ? 'باقتك المعتمدة والمفعلة لضيعتك:' : 'Pack actif :'}{' '}
                  <strong>{activeSubscription.packName}</strong> (
                  <CheckCircle2 size={14} style={{ display: 'inline', color: '#10B981', marginInlineStart: 4 }} />{' '}
                  {isAr ? 'مصادق عليه ومفعل من طرف الإدارة' : 'Approuvé par l\'administration'})
                </>
              ) : activeSubscription.status === 'rejected' ? (
                <>
                  {isAr ? 'إشعار إداري حول طلب باقة' : 'Information sur la demande :'}{' '}
                  <strong>{activeSubscription.packName}</strong> —{' '}
                  <span style={{ color: '#DC2626', fontWeight: 700 }}>
                    {isAr ? 'تم رفض الطلب' : 'Demande refusée'}{' '}
                    {activeSubscription.adminNotes ? `(السبب: ${activeSubscription.adminNotes})` : ''}
                  </span>. {isAr ? 'يمكنك تقديم طلب جديد وتعديل المعطيات.' : 'Vous pouvez soumettre une nouvelle demande.'}
                </>
              ) : (
                <>
                  {isAr ? 'طلب اشتراكك في' : 'Demande en cours :'}{' '}
                  <strong>{activeSubscription.packName}</strong>{' '}
                  {isAr ? 'قيد المراجعة والتدقيق الإداري (في انتظار المصادقة والتفعيل)' : '(En attente de validation par l\'administration)'}
                </>
              )}
            </span>
          </div>
        )}

        {/* Trust Badges Strip */}
        <div className="farm-trust-strip">
          <div className="farm-trust-item">
            <Truck size={15} />
            <span>{isAr ? 'تغطية شاملة لكافة أقاليم المغرب' : 'Couverture nationale au Maroc'}</span>
          </div>
          <div className="farm-trust-item">
            <Award size={15} />
            <span>{isAr ? 'تقنيون وأخصائيون معتمدون' : 'Techniciens certifiés'}</span>
          </div>
          <div className="farm-trust-item">
            <Phone size={15} />
            <span>{isAr ? 'مواكبة هاتفية وواتساب 7/7' : 'Support direct 7j/7'}</span>
          </div>
          <div className="farm-trust-item">
            <ShieldCheck size={15} />
            <span>{isAr ? 'ضمان أصلي لقطع الغيار والصيانة' : 'Garantie constructeur'}</span>
          </div>
        </div>

        {/* ═══ 3 Category Filter Switcher Tabs (All / Hardware / Software) ═══ */}
        <div className="plans-filter-switcher-wrap" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'all'}
            className={`plans-filter-tab ${activeCategory === 'all' ? 'active' : ''}`}
            onClick={() => setActiveCategory('all')}
          >
            <Layers size={16} />
            <span>{t('plans.categoryFilters.all', isAr ? 'جميع العروض (5)' : isFr ? 'Toutes les offres (5)' : 'All Offers (5)')}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'hardware'}
            className={`plans-filter-tab ${activeCategory === 'hardware' ? 'active' : ''}`}
            onClick={() => setActiveCategory('hardware')}
          >
            <Bot size={16} />
            <span>{t('plans.categoryFilters.hardware', isAr ? 'عتاد الروبوت — دفعة واحدة (2)' : isFr ? 'Matériel Robot — Achat unique (2)' : 'Robot Hardware — One-Time (2)')}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'software'}
            className={`plans-filter-tab ${activeCategory === 'software' ? 'active' : ''}`}
            onClick={() => setActiveCategory('software')}
          >
            <Cpu size={16} />
            <span>{t('plans.categoryFilters.software', isAr ? 'اشتراكات التطبيق — شهرياً (3)' : isFr ? 'Abonnements App — Mensuel (3)' : 'App Subscriptions — Monthly (3)')}</span>
          </button>
        </div>
      </header>

      {/* 2. Offers Cards Grid (The 5 items from the user's table) */}
      <section className="grow-cards-grid farm-offers-5-grid">
        {filteredOffers.map((plan) => {
          const planStatusInfo = getPlanStatus(plan.id);
          const isPlanPending = planStatusInfo.status === 'pending' || planStatusInfo.status === 'pending_confirmation';
          const isPlanApproved = planStatusInfo.status === 'approved';
          const isPlanRejected = planStatusInfo.status === 'rejected';

          return (
            <div
              key={plan.id}
              className={`grow-card ${plan.highlight ? 'grow-card--pro' : ''} ${plan.category === 'hardware' ? 'grow-card--hardware' : 'grow-card--software'} ${isPlanApproved ? 'grow-card--active-plan' : ''} ${isPlanPending ? 'grow-card--pending-plan' : ''}`}
            >
              {/* Dynamic Status Ribbon: Active / Pending / Recommended */}
              {isPlanApproved ? (
                <div className="grow-active-ribbon">
                  <Award size={13} />
                  <span>{isAr ? 'باقتك المعتمدة والمفعلة' : 'Formule Active'}</span>
                </div>
              ) : isPlanPending ? (
                <div className="grow-pending-ribbon">
                  <Clock size={13} />
                  <span>{isAr ? 'طلبك قيد المراجعة الإدارية' : 'Demande en cours'}</span>
                </div>
              ) : plan.highlight ? (
                <div className="grow-recommended-ribbon">
                  <Sparkles size={12} />
                  <span>{plan.badge}</span>
                </div>
              ) : null}

              {/* 3D Tactile Icon Container */}
              <div className="grow-card__art-wrap">
                {plan.art}
              </div>

              <div className="grow-card__header">
                <div className="grow-card__tier-row">
                  <span className={`grow-tier-tag ${plan.category === 'hardware' ? 'grow-tier-tag--hardware' : 'grow-tier-tag--software'}`}>
                    {plan.categoryBadge}
                  </span>
                  <span className="grow-plan-tag-pill">{plan.tag}</span>
                </div>

                <h2 className="farm-card-plan-title">{plan.name}</h2>
                <p className="grow-card__short-desc">{plan.desc}</p>
              </div>

              {/* Highlighted Box: What the farmer gets (Ce que l'agriculteur obtient) */}
              <div className={`farmer-gets-box ${plan.highlight ? 'farmer-gets-box--pro' : ''}`}>
                <div className="farmer-gets-header">
                  <CheckCircle2 size={15} />
                  <strong>{t('plans.farmerGetsHeader', isAr ? 'ما يحصل عليه الفلاح:' : isFr ? 'Ce que l\'agriculteur obtient :' : 'What the farmer gets:')}</strong>
                </div>
                <p className="farmer-gets-text">{plan.farmerGets}</p>
              </div>

              {/* Status Alert notice inside card */}
              {isPlanPending && (
                <div className="plan-pending-alert">
                  <Clock size={15} style={{ flexShrink: 0 }} />
                  <span>{isAr ? 'طلبك لهذه الباقة قيد التدقيق وسيتم الرد عليك قريباً.' : 'Votre demande pour cette formule est en cours de validation.'}</span>
                </div>
              )}

              {isPlanRejected && (
                <div className="plan-rejected-notice">
                  <CloseIcon size={14} style={{ flexShrink: 0 }} />
                  <span>
                    {isAr
                      ? `تم رفض الطلب السابق (${planStatusInfo.sub?.adminNotes || 'عدم استيفاء الشروط'}). يمكنك تقديم طلب جديد الآن:`
                      : `Demande précédente refusée (${planStatusInfo.sub?.adminNotes || ''}). Vous pouvez commander à nouveau :`}
                  </span>
                </div>
              )}

              <div className="grow-card__pricing">
                <div className="grow-card__price-row">
                  <span className="grow-card__amount">{plan.price}</span>
                  <span className="grow-card__currency">{plan.priceBilling}</span>
                </div>
              </div>

              <div className="grow-card__features-wrap">
                <ul className="grow-card__features-list">
                  {plan.features.map((feature, fIdx) => (
                    <li key={fIdx}>
                      <Check
                        size={16}
                        className={`feature-check ${plan.highlight ? 'feature-check--pro' : ''}`}
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Button: Disabled if Pending, Active if Approved, Enabled if Rejected or None */}
              {isPlanApproved ? (
                <button
                  type="button"
                  className="grow-card__cta grow-card__cta--active"
                  disabled
                >
                  <Award size={16} />
                  <span>{isAr ? 'باقتك المفعلة حالياً' : 'Offre Active & Déployée'}</span>
                </button>
              ) : isPlanPending ? (
                <button
                  type="button"
                  className="grow-card__cta grow-card__cta--pending"
                  disabled
                  title={isAr ? 'طلبك قيد المراجعة الإدارية' : 'Demande en cours d\'examen'}
                >
                  <Clock size={16} />
                  <span>{isAr ? 'طلبك قيد المراجعة الإدارية' : 'En attente de validation'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  className={`grow-card__cta ${plan.highlight ? 'grow-card__cta--pro' : ''}`}
                  onClick={() => handleOpenBooking(plan)}
                >
                  <span>{isPlanRejected ? (isAr ? `إعادة طلب ${plan.name}` : `Commander à nouveau`) : (isAr ? `طلب ${plan.name}` : `Commander ${plan.name}`)}</span>
                  <ArrowIcon size={16} />
                </button>
              )}
            </div>
          );
        })}
      </section>

      {/* 3. Detailed Comparison Matrix Table matching the user's table */}
      <section className="grow-comparison-section">
        <div className="grow-section-header">
          <h2 className="grow-section-title">
            {isAr ? 'جدول مقارنة عروض وخدمات سقيا الذكية' : isFr ? 'Tableau récapitulatif des offres SAQYA' : 'Summary Comparison of SAQYA Offers'}
          </h2>
          <p className="grow-section-subtitle">
            {isAr
              ? 'مقارنة شاملة توضح السعر المقترح وما يحصل عليه الفلاح في كل عرض (عتاد فيزيائي أو اشتراك برمجي)'
              : isFr
              ? 'Comparatif clair des prix suggérés et des livrables pour chaque offre (matériel ou abonnement)'
              : 'Clear comparison of suggested prices and deliverables for each offer'}
          </p>
        </div>

        <div className="grow-table-wrap">
          <table className="grow-comparison-table farm-pricing-summary-table">
            <thead>
              <tr>
                <th className="th-offer-name">{isAr ? 'العرض (Offer)' : 'Offer'}</th>
                <th className="th-price">{isAr ? 'السعر المقترح (Suggested price)' : 'Suggested price'}</th>
                <th className="th-type">{isAr ? 'النوع والتصنيف' : 'Type'}</th>
                <th className="th-farmer-gets">{isAr ? 'ما يحصل عليه الفلاح (What the farmer gets)' : 'What the farmer gets'}</th>
                <th className="th-action">{isAr ? 'الطلب' : 'Action'}</th>
              </tr>
            </thead>
            <tbody>
              {ALL_OFFERS.map((offer) => (
                <tr key={offer.id} className={offer.highlight ? 'row-highlight' : ''}>
                  <td className="td-offer-title">
                    <div className="table-offer-name-cell">
                      <strong>{offer.name}</strong>
                      {offer.highlight && (
                        <span className="table-popular-tag">
                          {isAr ? 'الأكثر طلباً' : 'Populaire'}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="td-price-cell">
                    <strong>{offer.suggestedPriceFull}</strong>
                  </td>
                  <td>
                    <span className={`table-category-pill ${offer.category === 'hardware' ? 'pill-hardware' : 'pill-software'}`}>
                      {offer.categoryBadge}
                    </span>
                  </td>
                  <td className="td-farmer-gets-cell">
                    <span>{offer.farmerGets}</span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="table-order-btn"
                      onClick={() => handleOpenBooking(offer)}
                    >
                      <span>{isAr ? 'طلب' : 'Choisir'}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Interactive Booking Modal */}
      {selectedPlan && (
        <div className="grow-modal-overlay" onClick={handleCloseModal}>
          <div className="grow-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <button
              type="button"
              className="grow-modal-close"
              onClick={handleCloseModal}
              aria-label={t('common.close', 'إغلاق')}
            >
              <CloseIcon size={20} />
            </button>

            {!bookingSuccess ? (
              <>
                <div className="grow-modal-header">
                  <div className="grow-modal-icon-badge">
                    <Tractor size={24} />
                  </div>
                  <div>
                    <h3 className="grow-modal-title">
                      {isAr ? 'طلب وحجز باقة سقيا' : 'Commander votre pack SAQYA'}
                    </h3>
                    <p className="grow-modal-subtitle">
                      {isAr
                        ? 'أدخل بيانات ضيعتك وسيتواصل معك مستشارنا الفلاحي لتنسيق التوصيل والتركيب أو تفعيل التطبيق.'
                        : 'Renseignez vos coordonnées pour organiser la livraison et l\'activation.'}
                    </p>
                  </div>
                </div>

                <div className="grow-modal-pack-card">
                  <div className="grow-modal-pack-info">
                    <span className="modal-label">{isAr ? 'العرض المختار' : 'Formule sélectionnée'}</span>
                    <strong className="modal-pack-name">{selectedPlan.name}</strong>
                    <span className="modal-pack-quota">
                      <ShieldCheck size={14} style={{ display: 'inline', marginInlineEnd: 4 }} />
                      {selectedPlan.categoryBadge}
                    </span>
                  </div>
                  <div className="grow-modal-pack-price">
                    <span className="modal-price-num">{selectedPlan.price}</span>
                    <small>{selectedPlan.priceBilling}</small>
                  </div>
                </div>

                {/* Farmer gets recap inside modal */}
                <div className="modal-farmer-gets-recap">
                  <CheckCircle2 size={14} color="#10B981" />
                  <span><strong>{isAr ? 'ما ستحصل عليه:' : 'Livrable :'}</strong> {selectedPlan.farmerGets}</span>
                </div>

                {formError && (
                  <div className="grow-modal-error">
                    <CloseIcon size={16} />
                    <span>{formError}</span>
                  </div>
                )}

                <form className="grow-modal-form" onSubmit={handleConfirmBooking}>
                  <div className="form-group">
                    <label htmlFor="farmFullName">
                      <User size={14} />
                      <span>{isAr ? 'الاسم الكامل للفلاح أو المسير' : 'Nom complet'} *</span>
                    </label>
                    <input
                      id="farmFullName"
                      type="text"
                      required
                      value={orderForm.fullName}
                      onChange={(e) => setOrderForm({ ...orderForm, fullName: e.target.value })}
                      placeholder={isAr ? 'مثال: محمد العمري' : 'Ex: Mohammed El Amri'}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="farmNameField">
                      <Tractor size={14} />
                      <span>{isAr ? 'اسم الضيعة أو التعاونية' : 'Nom de la ferme / coopérative'}</span>
                    </label>
                    <input
                      id="farmNameField"
                      type="text"
                      value={orderForm.farmName}
                      onChange={(e) => setOrderForm({ ...orderForm, farmName: e.target.value })}
                      placeholder={isAr ? 'مثال: ضيعة الأمل للنخيل والحوامض' : 'Ex: Domaine de l\'Olivier'}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="farmPhone">
                      <Phone size={14} />
                      <span>{isAr ? 'رقم الهاتف / واتساب' : 'Téléphone / WhatsApp'} *</span>
                    </label>
                    <input
                      id="farmPhone"
                      type="tel"
                      required
                      dir="ltr"
                      value={orderForm.phone}
                      onChange={(e) => setOrderForm({ ...orderForm, phone: e.target.value })}
                      placeholder="0661234567"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="farmProvince">
                      <MapPin size={14} />
                      <span>{isAr ? 'الإقليم أو المنطقة الفلاحية' : 'Province / Région'} *</span>
                    </label>
                    <select
                      id="farmProvince"
                      value={orderForm.province}
                      onChange={(e) => setOrderForm({ ...orderForm, province: e.target.value })}
                    >
                      <option value="سوس ماسة (أكادير / تارودانت)">سوس ماسة (أكادير / تارودانت / شتوكة)</option>
                      <option value="فاس مكناس (سايس / الحاجب)">فاس مكناس (سايس / الحاجب / صفرو)</option>
                      <option value="الرباط سلا القنيطرة (الغرب)">الرباط سلا القنيطرة (سهل الغرب / سيدي سليمان)</option>
                      <option value="بني ملال خنيفرة (تادلة / الفقيه بن صالح)">بني ملال خنيفرة (سهل تادلة / الفقيه بن صالح)</option>
                      <option value="مراكش آسفي (الحوز / قلعة السراغنة)">مراكش آسفي (الحوز / قلعة السراغنة / شيشاوة)</option>
                      <option value="الشرق (بركان / وجدة / تاوريرت)">الشرق (سهل بركان / ملوية / وجدة)</option>
                      <option value="الدار البيضاء سطات (الشاوية / دكالة)">الدار البيضاء سطات (الشاوية / دكالة / الجديدة)</option>
                      <option value="طنجة تطوان الحسيمة (العرائش / اللوكوس)">طنجة تطوان الحسيمة (اللوكوس / وزان / شفشاون)</option>
                      <option value="درعة تافيلالت (الرشيدية / زاكورة / تنغير)">درعة تافيلالت (الرشيدية / زاكورة / واحات درعة)</option>
                    </select>
                  </div>

                  <div className="grow-modal-actions">
                    <button type="button" className="btn-modal-cancel" onClick={handleCloseModal}>
                      {isAr ? 'إلغاء' : 'Annuler'}
                    </button>
                    <button type="submit" disabled={isSubmitting} className="btn-modal-confirm">
                      {isSubmitting ? (
                        <span>{isAr ? 'جاري الإرسال...' : 'Envoi en cours...'}</span>
                      ) : (
                        <>
                          <span>{isAr ? 'تأكيد طلب الباقة الآن' : 'Valider la commande du Pack'}</span>
                          <Check size={16} />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="grow-modal-success">
                <div className="success-icon-badge">
                  <CheckCircle2 size={54} color="#10B981" />
                </div>
                <h3 className="success-heading">
                  {isAr ? 'تم استلام طلبك وهو قيد المراجعة الإدارية!' : 'Demande enregistrée avec succès !'}
                </h3>
                <p className="success-sub">
                  {isAr
                    ? `شكراً لثقتك في سُقيا! تم توجيه طلبك بنجاح لإدارة المنصة للتدقيق والمصادقة (في انتظار التفعيل). سيتواصل معك مستشارنا الفلاحي والتقني على الرقم (${orderForm.phone}) لتأكيد موعد المعايرة والتركيب الميداني في ضيعتك.`
                    : `Merci pour votre confiance ! Votre demande est en cours de validation par notre administration.`}
                </p>
                <button type="button" className="btn-modal-confirm" onClick={handleCloseModal}>
                  {isAr ? 'العودة لصفحة الباقات' : 'Fermer'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
