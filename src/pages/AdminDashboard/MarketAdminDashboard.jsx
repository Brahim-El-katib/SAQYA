// ==========================================================================
// SAQYA — Market & Community Admin Dashboard (لوحة إدارة سُقيا ماركت والمجتمع)
// Dedicated App 2 Admin: Stores Moderation, Products, SAQYA Ads & Community
// 3D Tactile KPI Cards, Blue Checkmark VIP Verification & Financial Analytics
// ==========================================================================

import { useState, useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import {
  Store,
  ShoppingBag,
  Package,
  Megaphone,
  MessageSquare,
  BarChart3,
  Search,
  Check,
  XCircle,
  CheckCircle2,
  AlertTriangle,
  BadgeCheck,
  Tractor,
  Phone,
  MessageCircle,
  Plus,
  Trash2,
  Eye,
  ExternalLink,
  ShieldCheck,
  ShieldAlert,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Layers,
  RotateCcw,
  Ban,
  Clock,
  Calendar,
  X,
  Send,
  Upload,
} from 'lucide-react';

import localDatabase from '../../services/localDatabase';
import InstagramVerifiedBadge from '../../components/common/InstagramVerifiedBadge';
import {
  Store3DIcon,
  Products3DIcon,
  RevenueVault3DIcon,
  AdsMegaphone3DIcon,
} from '../../components/common/Admin3DIcons';
import Market3DLogo from '../../components/common/Market3DLogo';
import { getSellerPack, SELLER_PACKS } from '../../data/sellerPacks';
import './AdminDashboard.css';

const formatCity = (city, lang = 'ar') => {
  if (!city) return '';
  if (lang.startsWith('ar')) return city;
  const map = {
    'سوس ماسة': 'Souss-Massa',
    'سوس ماسة (تارودانت)': 'Souss-Massa (Taroudant)',
    'سوس ماسة (هوارة)': 'Souss-Massa (Houara)',
    'الجهة الشرقية': 'L\'Oriental',
    'الجهة الشرقية (بركان)': 'L\'Oriental (Berkane)',
    'بني ملال خنيفرة': 'Béni Mellal-Khénifra',
    'بني ملال خنيفرة (تادلة)': 'Béni Mellal-Khénifra (Tadla)',
    'الرباط سلا القنيطرة': 'Rabat-Salé-Kénitra',
    'الرباط (المركز)': 'Rabat (Centre)',
    'الدار البيضاء سطات': 'Casablanca-Settat',
    'مراكش آسفي': 'Marrakech-Safi',
    'فاس مكناس': 'Fès-Meknès',
    'فاس مكناس (صفرو)': 'Fès-Meknès (Séfrou)',
    'طنجة تطوان الحسيمة': 'Tanger-Tétouan-Al Hoceïma',
    'درعة تافيلالت': 'Drâa-Tafilalet',
    'كلميم واد نون': 'Guelmim-Oued Noun',
    'العيون الساقية الحمراء': 'Laâyoune-Sakia El Hamra',
    'الداخلة وادي الذهب': 'Dakhla-Oued Ed-Dahab',
    'دكالة (سيدي بنور)': 'Doukkala (Sidi Bennour)',
    'الغرب (سيدي قاسم)': 'Gharb (Sidi Kacem)',
    'المغرب': 'Maroc',
  };
  return map[city] || city;
};

const formatDuration = (req, lang = 'ar') => {
  const days = req.durationDays || (req.duration && parseInt(req.duration, 10)) || 30;
  if (lang.startsWith('ar')) {
    if (days === 1) return 'يوم واحد';
    if (days === 7) return '7 أيام';
    if (days === 30) return '30 يوماً';
    return `${days} يوم`;
  }
  if (lang.startsWith('fr')) {
    if (days === 1) return '1 jour';
    return `${days} jours`;
  }
  if (days === 1) return '1 day';
  return `${days} days`;
};

const getOfferTitle = (req, lang = 'ar') => {
  if (lang.startsWith('ar')) {
    return req.offerTitleAr || req.offerTitleFr || req.offerKey;
  }
  if (lang.startsWith('fr')) {
    if (req.offerKey === 'mega_vip_combo' || req.offerKey === 'mega_vip') {
      return 'Offre Royale Tout-en-Un (Mega VIP Combo)';
    }
    if (req.offerKey === 'ads_1d') return 'Annonce Carrousel (1 Jour)';
    if (req.offerKey === 'ads_7d') return 'Annonce Carrousel (7 Jours)';
    if (req.offerKey === 'ads_30d') return 'Grand Billboard Carrousel (30 Jours)';
    if (req.offerKey === 'starter') return 'Pack Vendeur Débutant (Starter)';
    if (req.offerKey === 'pro') return 'Pack Vendeur Pro';
    if (req.offerKey === 'vip') return 'Pack Vendeur VIP';
    return req.offerTitleFr || req.offerTitleAr || req.offerKey;
  }
  if (req.offerKey === 'mega_vip_combo' || req.offerKey === 'mega_vip') {
    return 'Royal All-in-One Offer (Mega VIP Combo)';
  }
  if (req.offerKey === 'ads_1d') return 'Carousel Billboard Ad (1 Day)';
  if (req.offerKey === 'ads_7d') return 'Carousel Billboard Ad (7 Days)';
  if (req.offerKey === 'ads_30d') return 'Grand Billboard Carousel Ad (30 Days)';
  if (req.offerKey === 'starter') return 'Starter Seller Pack';
  if (req.offerKey === 'pro') return 'Pro Seller Pack';
  if (req.offerKey === 'vip') return 'VIP Merchant Pack';
  return req.offerTitleEn || req.offerTitleFr || req.offerTitleAr || req.offerKey;
};

export default function MarketAdminDashboard() {
  const { t, i18n } = useTranslation();
  const isAr = (i18n.language || 'ar').startsWith('ar');
  const isFr = (i18n.language || '').startsWith('fr');
  const isEn = (i18n.language || '').startsWith('en');

  // Core Data
  const [stats, setStats] = useState(null);
  const [chartsData, setChartsData] = useState(null);
  const [stores, setStores] = useState([]);
  const [products, setProducts] = useState([]);
  const [banners, setBanners] = useState([]);
  const [communityPosts, setCommunityPosts] = useState([]);
  const [offerRequests, setOfferRequests] = useState([]);
  const [offerFilter, setOfferFilter] = useState('all'); // all | pending | approved | rejected
  const [loading, setLoading] = useState(true);

  // URL Tab Query Sync ('stores' | 'products' | 'banners' | 'community' | 'analytics')
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTabParam = searchParams.get('tab');
  const activeTab = currentTabParam || 'stores';

  const handleTabChange = (key) => {
    if (key === 'stores') {
      setSearchParams({});
    } else {
      setSearchParams({ tab: key });
    }
  };

  // Filters & Searches
  const [storeFilter, setStoreFilter] = useState('all'); // all, pending, approved, suspended
  const [storeSearchTerm, setStoreSearchTerm] = useState('');
  const [productFilter, setProductFilter] = useState('all');
  const [productStatusFilter, setProductStatusFilter] = useState('all'); // all, pending, approved, rejected
  const [productSearchTerm, setProductSearchTerm] = useState('');
  const [postSearchTerm, setPostSearchTerm] = useState('');
  const [offerSearchTerm, setOfferSearchTerm] = useState('');

  // Toast / Alert Notice
  const [actionNotice, setActionNotice] = useState('');

  // New Banner Modal
  const [showAddBannerModal, setShowAddBannerModal] = useState(false);
  const [newBanner, setNewBanner] = useState({
    titleAr: '',
    titleFr: '',
    subtitleAr: '',
    subtitleFr: '',
    image: '',
    badgeAr: 'عرض حصري',
    badgeFr: 'Offre Exclusive',
    link: '/market',
  });

  // Official Admin Platform Announcement Studio State
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementBio, setAnnouncementBio] = useState('');
  const [announcementContent, setAnnouncementContent] = useState('');
  const [announcementCategory, setAnnouncementCategory] = useState('advice');
  const [announcementImage, setAnnouncementImage] = useState('');
  const [isPublishingAnnouncement, setIsPublishingAnnouncement] = useState(false);
  const announcementFileInputRef = useRef(null);

  const handleAnnouncementImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 8 * 1024 * 1024) {
        showNotice(isAr ? 'حجم الصورة كبير جداً (الأقصى 8 ميغابايت)' : 'Fichier trop volumineux (max 8 Mo)');
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        setAnnouncementImage(ev.target?.result || '');
      };
      reader.readAsDataURL(file);
    }
  };

  const loadMarketAdminData = async () => {
    setLoading(true);
    try {
      const [
        statsData,
        charts,
        storesList,
        prodsList,
        bannersList,
        postsList,
        requestsList,
      ] = await Promise.all([
        localDatabase.getPlatformStats(),
        localDatabase.getAdminAnalyticsCharts(),
        localDatabase.getStores(),
        localDatabase.getStoreProducts(),
        localDatabase.getSponsoredBanners(),
        localDatabase.getCommunityPosts('all'),
        localDatabase.getMarketOfferRequests(),
      ]);

      setStats(statsData);
      setChartsData(charts);
      setStores(storesList);
      setProducts(prodsList);
      setBanners(bannersList);
      setCommunityPosts(postsList || []);
      setOfferRequests(requestsList || []);
    } catch (err) {
      console.error('Failed loading market admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMarketAdminData();
  }, []);

  const showNotice = (msg) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(''), 4500);
  };

  // --------------------------------------------------------------------------
  // STORE ACTIONS
  // --------------------------------------------------------------------------

  const handleApproveStore = async (storeId) => {
    // Instant optimistic UI update
    setStores((prev) =>
      prev.map((s) => (s.id === storeId ? { ...s, status: 'approved' } : s))
    );
    await localDatabase.approveStore(storeId);
    showNotice(isAr ? 'تمت الموافقة على المتجر وتفعيله رسمياً في السوق الفلاحي' : isFr ? 'Boutique approuvée et activée' : 'Store approved and activated');
    await loadMarketAdminData();
  };

  const handleRejectStore = async (storeId, customReason) => {
    const reason = customReason || (isAr ? 'عدم استيفاء شروط ومعايير المتجر المعتمد' : 'Critères non conformes');
    // Instant optimistic UI update
    setStores((prev) =>
      prev.map((s) => (s.id === storeId ? { ...s, status: 'suspended' } : s))
    );
    await localDatabase.rejectStore(storeId, reason);
    showNotice(isAr ? 'تم رفض أو تعليق المتجر وتوثيقه في السجل الرقابي' : isFr ? 'Boutique suspendue / refusée' : 'Store suspended / rejected');
    await loadMarketAdminData();
  };

  const handleToggleVerification = async (store) => {
    const nextState = !store.isVerified;
    await localDatabase.updateStore(store.id, { isVerified: nextState });
    await localDatabase.createAuditLog(
      'TOGGLE_VERIFICATION',
      'stores',
      store.id,
      nextState ? `منح شارة التوثيق للمتجر [${store.storeName}]` : `سحب شارة التوثيق من [${store.storeName}]`
    );
    showNotice(
      nextState
        ? (isAr ? `تم منح شارة التوثيق الرسمية VIP للمتجر [${store.storeName}]` : isFr ? `Badge officiel VIP attribué à [${store.storeName}]` : `Official VIP badge granted to [${store.storeName}]`)
        : (isAr ? `تم إلغاء شارة التوثيق عن [${store.storeName}]` : isFr ? `Badge retiré de [${store.storeName}]` : `Badge removed from [${store.storeName}]`)
    );
    await loadMarketAdminData();
  };

  const handleAssignStorePack = async (storeId, packId) => {
    await localDatabase.upgradeStorePack(storeId, packId);
    showNotice(isAr ? `تم تعديل باقة المتجر بنجاح إلى [${getSellerPack(packId)?.nameAr || packId}]` : isFr ? `Pack de boutique modifié vers [${getSellerPack(packId)?.nameFr || packId}]` : `Store pack updated to [${getSellerPack(packId)?.nameEn || packId}]`);
    await loadMarketAdminData();
  };

  // --------------------------------------------------------------------------
  // PRODUCT & OFFER ACTIONS (قبول ورفض العروض والمنتجات)
  // --------------------------------------------------------------------------

  const handleApproveProduct = async (prodId, prodTitle) => {
    // Instant optimistic UI update
    setProducts((prev) =>
      prev.map((p) => (p.id === prodId ? { ...p, moderationStatus: 'approved' } : p))
    );
    await localDatabase.adminSetProductStatus(
      prodId,
      'approved',
      isAr ? 'تمت المصادقة على جودة العرض والموافقة عليه' : 'Offre validée par l\'administration'
    );
    showNotice(isAr ? `تمت الموافقة على عرض (${prodTitle || ''}) وتفعيله في السوق بنجاح` : isFr ? `Offre approuvée (${prodTitle || ''})` : `Offer approved (${prodTitle || ''})`);
    await loadMarketAdminData();
  };

  const handleRejectProduct = async (prodId, prodTitle, customReason) => {
    const finalReason = customReason || (isAr ? 'لم يستوفِ معايير الجودة والأسعار الفلاحية المعتمدة' : 'Critères de qualité non remplis');
    // Instant optimistic UI update
    setProducts((prev) =>
      prev.map((p) => (p.id === prodId ? { ...p, moderationStatus: 'rejected', moderationNotes: finalReason } : p))
    );
    await localDatabase.adminSetProductStatus(prodId, 'rejected', finalReason);
    showNotice(isAr ? `تم رفض العرض (${prodTitle || ''}) وحجبه عن السوق` : isFr ? `Offre refusée (${prodTitle || ''})` : `Offer rejected (${prodTitle || ''})`);
    await loadMarketAdminData();
  };

  const handleDeleteProduct = async (prodId, prodTitle) => {
    if (window.confirm(`هل أنت متأكد من حذف المنتج (${prodTitle}) نهائياً من السوق؟`)) {
      setProducts((prev) => prev.filter((p) => p.id !== prodId));
      await localDatabase.deleteStoreProduct(prodId);
      showNotice(isAr ? 'تم حذف المنتج من قاعدة بيانات السوق.' : isFr ? 'Produit supprimé de la base de données.' : 'Product deleted from database.');
      await loadMarketAdminData();
    }
  };

  // --------------------------------------------------------------------------
  // BANNER (SAQYA ADS) ACTIONS
  // --------------------------------------------------------------------------

  const handleSaveBanner = async (e) => {
    e.preventDefault();
    if (!newBanner.titleAr.trim() || !newBanner.image.trim()) {
      alert(isAr ? 'يرجى إدخال عنوان البانر ورابط الصورة' : 'Veuillez saisir le titre et le lien de l\'image');
      return;
    }

    try {
      await localDatabase.addSponsoredBanner({
        titleAr: newBanner.titleAr.trim(),
        titleFr: newBanner.titleFr.trim() || newBanner.titleAr.trim(),
        subtitleAr: newBanner.subtitleAr.trim(),
        subtitleFr: newBanner.subtitleFr.trim() || newBanner.subtitleAr.trim(),
        image: newBanner.image.trim(),
        badgeAr: newBanner.badgeAr.trim(),
        badgeFr: newBanner.badgeFr.trim(),
        link: newBanner.link.trim() || '/market',
      });

      showNotice(isAr ? 'تم نشر البانر الإعلاني الممول في واجهة سُقيا ماركت بنجاح' : isFr ? 'Bannière sponsorisée publiée avec succès' : 'Sponsored banner published successfully');
      setShowAddBannerModal(false);
      setNewBanner({
        titleAr: '',
        titleFr: '',
        subtitleAr: '',
        subtitleFr: '',
        image: '',
        badgeAr: 'عرض حصري',
        badgeFr: 'Offre Exclusive',
        link: '/market',
      });
      await loadMarketAdminData();
    } catch (err) {
      alert(err.message || 'فشل حفظ البانر');
    }
  };

  const handleDeleteBanner = async (bannerId) => {
    if (window.confirm('هل أنت متأكد من حذف هذا البانر الإعلاني؟')) {
      await localDatabase.deleteSponsoredBanner(bannerId);
      showNotice('تم حذف البانر الإعلاني بنجاح.');
      await loadMarketAdminData();
    }
  };

  // --------------------------------------------------------------------------
  // COMMUNITY MODERATION ACTIONS
  // --------------------------------------------------------------------------

  const handleDeleteCommunityPost = async (postId, authorName) => {
    if (window.confirm(`هل أنت متأكد من حذف منشور الفلاح (${authorName}) لحماية جودة المجتمع؟`)) {
      await localDatabase.deleteCommunityPost(postId, 'admin', true);
      showNotice('تم حذف المنشور المخالف من مجتمع الفلاحين.');
      await loadMarketAdminData();
    }
  };

  const handlePublishOfficialAnnouncement = async (e) => {
    e.preventDefault();
    if (!announcementContent.trim()) {
      showNotice(isAr ? 'يرجى كتابة نص البلاغ أو الإعلان الرسمي' : 'Veuillez saisir le contenu du communiqué');
      return;
    }
    setIsPublishingAnnouncement(true);
    try {
      await localDatabase.createOfficialAdminAnnouncement({
        title: announcementTitle.trim(),
        bio: announcementBio.trim() || (isAr ? 'منصة سُقيا المركزية بالمغرب' : 'Plateforme Agricole Officielle SAQYA'),
        content: announcementContent.trim(),
        image: announcementImage,
        category: announcementCategory,
      });
      setAnnouncementTitle('');
      setAnnouncementBio('');
      setAnnouncementContent('');
      setAnnouncementImage('');
      if (announcementFileInputRef.current) announcementFileInputRef.current.value = '';
      showNotice(
        isAr
          ? 'تم تثبيت ونشر الإعلان الرسمي في صدارة مجتمع الفلاحين باسم سُقيا ماركت مع الشارة الزرقاء'
          : 'Communiqué officiel publié et épinglé en tête du flux communautaire sous le nom SAQYA MARKET'
      );
      await loadMarketAdminData();
    } catch (err) {
      showNotice(err.message || 'حدث خطأ');
    } finally {
      setIsPublishingAnnouncement(false);
    }
  };

  const handleApproveBannerCreative = async (requestId) => {
    try {
      await localDatabase.adminApproveAdsCampaignCreative(requestId);
      showNotice(isAr ? 'تمت المصادقة على البانر الإعلاني ونشره لايف في الكاروسيل وبدء العد التنازلي' : 'Bannière validée et activée dans le carrousel');
      await loadMarketAdminData();
    } catch (err) {
      showNotice(err.message || 'حدث خطأ أثناء المصادقة');
    }
  };

  const handleRejectBannerCreative = async (requestId) => {
    try {
      await localDatabase.adminRejectAdsCampaignCreative(requestId);
      showNotice(isAr ? 'تم إشعار التاجر برفض التصميم وطلب إرسال بانر جديد' : 'Bannière rejetée');
      await loadMarketAdminData();
    } catch (err) {
      showNotice(err.message || 'حدث خطأ');
    }
  };

  // --------------------------------------------------------------------------
  // OFFER REQUESTS ACTIONS (طلبات الباقات وإعلانات الكاروسيل)
  // --------------------------------------------------------------------------

  const handleApproveOffer = async (requestId, offerTitle) => {
    setOfferRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? { ...r, status: 'approved', approvedAt: new Date().toISOString() }
          : r
      )
    );
    await localDatabase.approveMarketOfferRequest(requestId);
    showNotice(
      isAr
        ? `تمت الموافقة وتفعيل العرض (${offerTitle || ''}) بنجاح!`
        : isFr
        ? `Offre approuvée et activée avec succès (${offerTitle || ''})`
        : `Offer approved and activated successfully (${offerTitle || ''})`
    );
    await loadMarketAdminData();
  };

  const handleRejectOffer = async (requestId, offerTitle, customReason) => {
    const finalReason =
      customReason ||
      (isAr
        ? 'عدم استيفاء الشروط والمعايير التقنية أو المالية'
        : isFr
        ? 'Critères non conformes'
        : 'Criteria not met');
    setOfferRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? { ...r, status: 'rejected', rejectReason: finalReason }
          : r
      )
    );
    await localDatabase.rejectMarketOfferRequest(requestId, finalReason);
    showNotice(
      isAr
        ? `تم رفض الطلب (${offerTitle || ''}) وتوثيقه في السجل الرقابي`
        : isFr
        ? `Demande refusée (${offerTitle || ''})`
        : `Request rejected (${offerTitle || ''})`
    );
    await loadMarketAdminData();
  };

  // Filtered Stores
  const filteredStores = useMemo(() => {
    return stores.filter((s) => {
      if (storeFilter === 'pending' && s.status !== 'pending') return false;
      if (storeFilter === 'approved' && s.status !== 'approved') return false;
      if (storeFilter === 'suspended' && s.status !== 'suspended') return false;
      if (storeSearchTerm.trim()) {
        const q = storeSearchTerm.toLowerCase();
        return (
          s.storeName?.toLowerCase().includes(q) ||
          s.ownerName?.toLowerCase().includes(q) ||
          s.city?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [stores, storeFilter, storeSearchTerm]);

  // Filtered Products (مراقبة العروض والمنتجات)
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const status = p.moderationStatus || 'approved';
      if (productStatusFilter === 'pending' && status !== 'pending') return false;
      if (productStatusFilter === 'approved' && status !== 'approved') return false;
      if (productStatusFilter === 'rejected' && status !== 'rejected') return false;
      if (productFilter !== 'all' && p.category !== productFilter) return false;
      if (productSearchTerm.trim()) {
        const q = productSearchTerm.toLowerCase();
        return (
          p.nameAr?.toLowerCase().includes(q) ||
          p.nameFr?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, productFilter, productStatusFilter, productSearchTerm]);

  // Filtered Posts
  const filteredPosts = useMemo(() => {
    if (!postSearchTerm.trim()) return communityPosts;
    const q = postSearchTerm.toLowerCase();
    return communityPosts.filter(
      (p) =>
        p.authorName?.toLowerCase().includes(q) ||
        p.content?.toLowerCase().includes(q) ||
        p.authorFarm?.toLowerCase().includes(q)
    );
  }, [communityPosts, postSearchTerm]);

  // Filtered Offer Requests (طلبات الباقات والإعلانات)
  const filteredOfferRequests = useMemo(() => {
    return offerRequests.filter((r) => {
      if (offerFilter === 'pending' && r.status !== 'pending') return false;
      if (offerFilter === 'approved' && r.status !== 'approved') return false;
      if (offerFilter === 'rejected' && r.status !== 'rejected') return false;
      if (offerFilter === 'seller_pack' && r.type !== 'seller_pack') return false;
      if (offerFilter === 'carousel_ads' && r.type !== 'carousel_ads') return false;
      if (offerSearchTerm.trim()) {
        const q = offerSearchTerm.toLowerCase();
        return (
          r.id?.toLowerCase().includes(q) ||
          r.storeName?.toLowerCase().includes(q) ||
          r.requesterName?.toLowerCase().includes(q) ||
          r.offerTitleAr?.toLowerCase().includes(q) ||
          r.offerTitleFr?.toLowerCase().includes(q) ||
          r.city?.toLowerCase().includes(q) ||
          r.phone?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [offerRequests, offerFilter, offerSearchTerm]);

  return (
    <div className="admin-page" dir={isAr ? 'rtl' : 'ltr'}>
      {/* 1. Header Row */}
      <div className="admin-header-row">
        <div className="admin-brand-wrap">
          <div className="admin-badge-icon" style={{ background: 'transparent', border: 'none', padding: 0, width: 'auto', height: 'auto' }}>
            <Market3DLogo size={46} />
          </div>
          <div>
            <h1 className="admin-title">
              {isAr ? 'سُقيا ماركت — الإدارة الفلاحية' : (isFr ? 'SAQYA MARKET ADMIN' : 'SAQYA MARKET ADMIN')}
            </h1>
            <p className="admin-subtitle">
              {isAr
                ? 'لوحة إدارة سُقيا ماركت، مراقبة المتاجر، المنتجات، الإعلانات الممولة ومجتمع الفلاحين'
                : isFr
                ? 'Administration SAQYA MARKET, modération des boutiques, produits, annonces et communauté'
                : 'SAQYA MARKET Admin: Store approvals, product moderation, sponsored ads, and community feed'}
            </p>
          </div>
        </div>
      </div>

      {/* Action Notification Alert */}
      {actionNotice && (
        <div className="admin-action-notice">
          <CheckCircle2 size={18} />
          <span>{actionNotice}</span>
        </div>
      )}

      {/* 2. Four 3D Tactile KPI Cards for Market Ecosystem */}
      <div className="admin-kpi-grid">
        {/* KPI 1: Registered Stores */}
        <div className="admin-kpi-card approved-card" onClick={() => handleTabChange('stores')} style={{ cursor: 'pointer' }}>
          <div className="admin-kpi-3d-wrap">
            <Store3DIcon size={48} />
          </div>
          <div className="admin-kpi-info">
            <span className="admin-kpi-label">{t('admin.kpiTotalStores', 'المتاجر الفلاحية المسجلة')}</span>
            <span className="admin-kpi-value text-emerald">{stores.length}</span>
            <span className="admin-kpi-sub">
              {stores.filter((s) => s.status === 'approved').length} {t('admin.active', 'نشط')} • {stores.filter((s) => s.isVerified).length} VIP
            </span>
          </div>
        </div>

        {/* KPI 2: Products Listed */}
        <div className="admin-kpi-card pending-card" onClick={() => handleTabChange('products')} style={{ cursor: 'pointer' }}>
          <div className="admin-kpi-3d-wrap">
            <Products3DIcon size={48} />
          </div>
          <div className="admin-kpi-info">
            <span className="admin-kpi-label">{t('admin.kpiActiveProducts', 'إجمالي المنتجات في السوق')}</span>
            <span className="admin-kpi-value text-amber">{products.length}</span>
            <span className="admin-kpi-sub">ري، أسمدة، بذور، ومعدات زراعية</span>
          </div>
        </div>

        {/* KPI 3: Total Marketplace Volume */}
        <div className="admin-kpi-card revenue" onClick={() => handleTabChange('analytics')} style={{ cursor: 'pointer' }}>
          <div className="admin-kpi-3d-wrap">
            <RevenueVault3DIcon size={48} />
          </div>
          <div className="admin-kpi-info">
            <span className="admin-kpi-label">{t('admin.kpiMarketRevenue', 'حجم مبيعات ومعاملات المنصة')}</span>
            <span className="admin-kpi-value">
              {stats?.totalSalesVolumeMAD?.toLocaleString() || 0}{' '}
              <span className="admin-unit">درهم</span>
            </span>
            <span className="admin-kpi-sub">إجمالي المبيعات المؤكدة للمتاجر</span>
          </div>
        </div>

        {/* KPI 4: Sponsored Ads & Banners */}
        <div className="admin-kpi-card" onClick={() => handleTabChange('banners')} style={{ cursor: 'pointer' }}>
          <div className="admin-kpi-3d-wrap">
            <AdsMegaphone3DIcon size={48} />
          </div>
          <div className="admin-kpi-info">
            <span className="admin-kpi-label">{t('admin.navBanners', 'إعلانات سُقيا والبنرات')}</span>
            <span className="admin-kpi-value">{banners.length}</span>
            <span className="admin-kpi-sub">حملات دعائية نشطة في واجهة السوق</span>
          </div>
        </div>
      </div>

      {/* 3. Primary Market Admin Tabs Navigation (Clean, No (0) Clutter) */}
      <div className="admin-tabs-row" role="tablist">
        {/* Tab 1: Stores */}
        <button
          type="button"
          className={`admin-tab-btn ${activeTab === 'stores' ? 'active' : ''}`}
          onClick={() => handleTabChange('stores')}
        >
          <Store size={18} />
          <span>{t('admin.navStores', 'المتاجر الفلاحية والبائعين')}</span>
          {stores.filter((s) => s.status === 'pending').length > 0 && (
            <span className="admin-pending-counter">
              {stores.filter((s) => s.status === 'pending').length} {t('admin.newBadge', 'جديد')}
            </span>
          )}
        </button>

        {/* Tab 2: Offer & Ads Requests */}
        <button
          type="button"
          className={`admin-tab-btn ${activeTab === 'requests' ? 'active' : ''}`}
          onClick={() => handleTabChange('requests')}
        >
          <Layers size={18} />
          <span>{isAr ? 'طلبات الباقات والإعلانات' : isFr ? 'Demandes de Packs & Ads' : 'Pack & Ad Requests'}</span>
          {offerRequests.filter((r) => r.status === 'pending').length > 0 && (
            <span className="admin-pending-counter">
              {offerRequests.filter((r) => r.status === 'pending').length} {t('admin.newBadge', 'جديد')}
            </span>
          )}
        </button>

        {/* Tab 3: Products */}
        <button
          type="button"
          className={`admin-tab-btn ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => handleTabChange('products')}
        >
          <Package size={18} />
          <span>{t('admin.navProducts', 'المنتجات ومراقبة العروض')}</span>
        </button>

        {/* Tab 3: Banners & Ads */}
        <button
          type="button"
          className={`admin-tab-btn ${activeTab === 'banners' ? 'active' : ''}`}
          onClick={() => handleTabChange('banners')}
        >
          <Megaphone size={18} />
          <span>{t('admin.navBanners', 'إعلانات سُقيا والبنرات')}</span>
        </button>

        {/* Tab 4: Community Posts */}
        <button
          type="button"
          className={`admin-tab-btn ${activeTab === 'community' ? 'active' : ''}`}
          onClick={() => handleTabChange('community')}
        >
          <MessageSquare size={18} />
          <span>{t('admin.navCommunityMod', 'رقابة مجتمع الفلاحين')}</span>
        </button>

        {/* Tab 5: Analytics */}
        <button
          type="button"
          className={`admin-tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => handleTabChange('analytics')}
        >
          <BarChart3 size={18} />
          <span>{t('admin.navAnalytics', 'التحليلات والمبيعات المالية')}</span>
        </button>
      </div>

      {/* ==================================================================== */}
      {/* TAB 1: STORES MANAGEMENT & VIP VERIFICATION                         */}
      {/* ==================================================================== */}
      {activeTab === 'stores' && (
        <div className="admin-section-box">
          <div className="admin-section-header-row">
            <div>
              <h2 className="admin-sec-title">{t('admin.marketStoresTitle', 'إدارة المتاجر الفلاحية وتوثيق البائعين')}</h2>
              <p className="admin-sec-subtitle">
                {t('admin.marketStoresSubtitle', 'المصادقة على طلبات المتاجر، منح شارة التوثيق الرسمية الزرقاء، وضبط باقات الاشتراكات')}
              </p>
            </div>
          </div>

          <div className="admin-data-actions-bar">
            <div className="admin-search-wrap">
              <Search size={18} />
              <input
                type="text"
                placeholder={t('admin.searchStoresPlaceholder', 'ابحث باسم المتجر، صاحب المتجر، أو المدينة...')}
                value={storeSearchTerm}
                onChange={(e) => setStoreSearchTerm(e.target.value)}
              />
            </div>

            <div className="admin-filter-pills">
              <button
                type="button"
                className={`filter-pill ${storeFilter === 'all' ? 'active' : ''}`}
                onClick={() => setStoreFilter('all')}
              >
                {t('admin.filterAll', 'الكل')}
              </button>
              <button
                type="button"
                className={`filter-pill pending ${storeFilter === 'pending' ? 'active' : ''}`}
                onClick={() => setStoreFilter('pending')}
              >
                {t('admin.filterPending', 'في الانتظار')}
              </button>
              <button
                type="button"
                className={`filter-pill approved ${storeFilter === 'approved' ? 'active' : ''}`}
                onClick={() => setStoreFilter('approved')}
              >
                {t('admin.filterApprovedStores', 'المعتمدة والنشطة')}
              </button>
              <button
                type="button"
                className={`filter-pill rejected ${storeFilter === 'suspended' ? 'active' : ''}`}
                onClick={() => setStoreFilter('suspended')}
              >
                {t('admin.filterSuspended', 'المجمدة')}
              </button>
            </div>
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t('admin.colStoreLogo', 'المتجر والشعار')}</th>
                  <th>{t('admin.colStoreOwner', 'صاحب المتجر')}</th>
                  <th>{t('admin.colStoreCity', 'المدينة / الإقليم')}</th>
                  <th>{t('admin.colStorePack', 'باقة الاشتراك')}</th>
                  <th>{t('admin.colStoreVerified', 'التوثيق VIP')}</th>
                  <th>{t('admin.colStoreSales', 'المبيعات')}</th>
                  <th>{t('admin.colStatus', 'الحالة')}</th>
                  <th>{t('admin.colActions', 'الإجراءات والتحكم')}</th>
                </tr>
              </thead>
              <tbody>
                {filteredStores.map((st) => {
                  const currentPack = getSellerPack(st.packId);
                  return (
                    <tr key={st.id} className={st.status === 'pending' ? 'row-highlight-pending' : ''}>
                      <td>
                        <div className="admin-store-brand-cell">
                          <img
                            src={st.logo || '/assets/logo/saqya-logo.svg'}
                            alt=""
                            className="admin-store-thumb"
                            onError={(e) => {
                              e.target.src = 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=100&q=80';
                            }}
                          />
                          <div>
                            <div className="admin-store-name-row">
                              <strong>{st.storeName}</strong>
                              {st.isVerified && (
                                <InstagramVerifiedBadge size={16} title="متجر موثق رسمياً" />
                              )}
                            </div>
                            <span className="admin-sub-text">{st.category}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="admin-user-title-cell">
                          <span>{st.ownerName}</span>
                          <span className="admin-sub-text" dir="ltr">{st.phone}</span>
                        </div>
                      </td>

                      <td>
                        <span>{st.city}</span>
                      </td>

                      <td>
                        <select
                          className="admin-pack-select"
                          value={st.packId || 'free'}
                          onChange={(e) => handleAssignStorePack(st.id, e.target.value)}
                        >
                          {SELLER_PACKS.map((pk) => (
                            <option key={pk.id} value={pk.id}>
                              {isAr ? pk.nameAr : pk.nameFr || pk.nameAr} ({pk.priceMAD} {t('admin.currencyMad', 'د.م')})
                            </option>
                          ))}
                        </select>
                      </td>

                      <td>
                        <button
                          type="button"
                          className={`btn-verify-toggle ${st.isVerified ? 'verified' : ''}`}
                          onClick={() => handleToggleVerification(st)}
                          title="تبديل شارة التوثيق الزرقاء"
                        >
                          <InstagramVerifiedBadge size={14} />
                          <span>{st.isVerified ? t('admin.verified', 'موثق') : t('admin.unverified', 'غير موثق')}</span>
                        </button>
                      </td>

                      <td>
                        <div className="sub-price-col">
                          <strong>{st.totalSalesMAD?.toLocaleString() || 0} {t('admin.currencyMad', 'د.م')}</strong>
                          <span className="sub-cycle-tag">{st.itemsSold || 0} {t('admin.salesCount', 'مبيعة')}</span>
                        </div>
                      </td>

                      <td>
                        <span className={`admin-status-badge ${st.status}`}>
                          {st.status === 'approved'
                            ? t('admin.approved', 'معتمد')
                            : st.status === 'pending'
                            ? t('admin.statusPending', 'في الانتظار')
                            : st.status === 'rejected'
                            ? (isAr ? 'مرفوض' : isFr ? 'Refusé' : 'Rejected')
                            : t('admin.suspended', 'مجمد')}
                        </span>
                      </td>

                      <td>
                        <div className="admin-sub-actions-row">
                          {st.status === 'pending' && (
                            <>
                              <button
                                type="button"
                                className="btn-approve-sub"
                                onClick={() => handleApproveStore(st.id)}
                                title={t('admin.actionApprove', 'الموافقة على المتجر وتفعيله')}
                              >
                                <Check size={14} />
                                <span>{t('admin.actionApprove', 'قبول')}</span>
                              </button>
                              <button
                                type="button"
                                className="btn-reject-sub"
                                onClick={() => handleRejectStore(st.id)}
                                title={t('admin.actionReject', 'رفض المتجر')}
                              >
                                <XCircle size={14} />
                                <span>{t('admin.actionReject', 'رفض')}</span>
                              </button>
                            </>
                          )}

                          {st.status === 'approved' && (
                            <button
                              type="button"
                              className="btn-reject-sub"
                              onClick={() => handleRejectStore(st.id)}
                              title={t('admin.actionSuspend', 'تجميد المتجر')}
                            >
                              <XCircle size={14} />
                              <span>{t('admin.actionSuspend', 'تجميد')}</span>
                            </button>
                          )}

                          {(st.status === 'suspended' || st.status === 'rejected') && (
                            <button
                              type="button"
                              className="btn-approve-sub"
                              onClick={() => handleApproveStore(st.id)}
                              title={t('admin.actionReactivate', 'إعادة تنشيط المتجر')}
                            >
                              <RotateCcw size={14} />
                              <span>{t('admin.actionReactivate', 'تنشيط')}</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB: OFFER & ADS REQUESTS (طلبات الباقات وإعلانات الكاروسيل)          */}
      {/* ==================================================================== */}
      {activeTab === 'requests' && (
        <div className="admin-section-box">
          <div className="admin-section-header-row">
            <div>
              <h2 className="admin-sec-title">
                {isAr ? 'طلبات ترقية الباقات والإعلانات الممولة' : isFr ? 'Demandes de Forfaits & Publicités Carrousel' : 'Seller Pack & Sponsored Ad Requests'}
              </h2>
              <p className="admin-sec-subtitle">
                {isAr
                  ? 'مراجعة طلبات الاشتراك في باقات المتاجر (Starter, Pro, Mega VIP) وإعلانات الكاروسيل، مع المصادقة الفورية لتفعيل الشارة الزرقاء وتصدر نتائج البحث.'
                  : isFr
                  ? 'Validation des souscriptions aux packs marchands et bannières publicitaires avec activation instantanée du Badge Bleu VIP et top visibilité.'
                  : 'Review seller subscription packs and billboard ad requests with instant VIP badge activation and top search ranking.'}
              </p>
            </div>
          </div>

          <div className="admin-data-actions-bar">
            <div className="admin-search-wrap">
              <Search size={18} />
              <input
                type="text"
                placeholder={isAr ? 'ابحث برقم الطلب، المتجر، الفلاح أو الهاتف...' : 'Recherche par ID, boutique, demandeur ou tél...'}
                value={offerSearchTerm}
                onChange={(e) => setOfferSearchTerm(e.target.value)}
              />
            </div>

            <div className="admin-filter-pills" style={{ flexWrap: 'wrap', gap: '8px' }}>
              <button
                type="button"
                className={`filter-pill ${offerFilter === 'all' ? 'active' : ''}`}
                onClick={() => setOfferFilter('all')}
              >
                {isAr ? 'كافة الطلبات' : isFr ? 'Toutes' : 'All'} ({offerRequests.length})
              </button>
              <button
                type="button"
                className={`filter-pill pending ${offerFilter === 'pending' ? 'active' : ''}`}
                onClick={() => setOfferFilter('pending')}
              >
                {isAr ? 'في الانتظار' : isFr ? 'En attente' : 'Pending'} ({offerRequests.filter((r) => r.status === 'pending').length})
              </button>
              <button
                type="button"
                className={`filter-pill approved ${offerFilter === 'approved' ? 'active' : ''}`}
                onClick={() => setOfferFilter('approved')}
              >
                {isAr ? 'المصادق عليها' : isFr ? 'Approuvées' : 'Approved'} ({offerRequests.filter((r) => r.status === 'approved').length})
              </button>
              <button
                type="button"
                className={`filter-pill rejected ${offerFilter === 'rejected' ? 'active' : ''}`}
                onClick={() => setOfferFilter('rejected')}
              >
                {isAr ? 'المرفوضة' : isFr ? 'Rejetées' : 'Rejected'} ({offerRequests.filter((r) => r.status === 'rejected').length})
              </button>
              <span style={{ width: 1, height: 20, background: 'var(--border-color, #cbd5e1)', margin: '0 4px', alignSelf: 'center' }} />
              <button
                type="button"
                className={`filter-pill ${offerFilter === 'seller_pack' ? 'active' : ''}`}
                onClick={() => setOfferFilter(offerFilter === 'seller_pack' ? 'all' : 'seller_pack')}
              >
                {isAr ? 'باقات المتاجر' : isFr ? 'Packs Marchands' : 'Seller Packs'}
              </button>
              <button
                type="button"
                className={`filter-pill ${offerFilter === 'carousel_ads' ? 'active' : ''}`}
                onClick={() => setOfferFilter(offerFilter === 'carousel_ads' ? 'all' : 'carousel_ads')}
              >
                {isAr ? 'إعلانات الكاروسيل' : isFr ? 'Ads Carrousel' : 'Carousel Ads'}
              </button>
            </div>
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{isAr ? 'المتجر ومقدم الطلب' : isFr ? 'Boutique & Demandeur' : 'Store & Requester'}</th>
                  <th>{isAr ? 'العرض والباقة' : isFr ? 'Offre & Formule' : 'Offer & Plan'}</th>
                  <th>{isAr ? 'السعر والمدة' : isFr ? 'Tarif & Durée' : 'Price & Duration'}</th>
                  <th>{isAr ? 'تاريخ الطلب' : isFr ? 'Date de la demande' : 'Request Date'}</th>
                  <th>{isAr ? 'التواصل' : isFr ? 'Contact WhatsApp' : 'Contact WhatsApp'}</th>
                  <th style={{ textAlign: 'center' }}>{isAr ? 'الحالة والإجراء' : isFr ? 'Statut & Action' : 'Status & Action'}</th>
                </tr>
              </thead>
              <tbody>
                {filteredOfferRequests.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                      {isAr ? 'لا توجد طلبات مطابقة للفلتر المحدد' : isFr ? 'Aucune demande trouvée' : 'No requests found'}
                    </td>
                  </tr>
                ) : (
                  filteredOfferRequests.map((req) => {
                    const isPending = req.status === 'pending';
                    const isApproved = req.status === 'approved';
                    const isRejected = req.status === 'rejected';
                    const isPack = req.type === 'seller_pack';
                    const isCombo = req.type === 'mega_vip_combo' || req.offerKey === 'mega_vip_combo';
                    const isVip = req.offerKey === 'mega_vip' || isCombo;

                    const offerTitle = getOfferTitle(req, i18n.language || 'ar');
                    const localizedCity = formatCity(req.city, i18n.language || 'ar');
                    const localizedDuration = formatDuration(req, i18n.language || 'ar');

                    return (
                      <tr key={req.id} className={isPending ? 'row-highlight-pending' : ''}>
                        {/* 1. Store & Requester */}
                        <td>
                          <div className="admin-user-title-cell">
                            <strong style={{ fontSize: '0.94rem', color: 'var(--text-primary)' }}>{req.storeName || '—'}</strong>
                            <span className="admin-sub-text" style={{ fontSize: '0.8rem' }}>
                              {req.requesterName}{localizedCity ? ` • ${localizedCity}` : ''}
                            </span>
                          </div>
                        </td>

                        {/* 2. Offer & Formula */}
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                              <span
                                className="sub-cycle-tag"
                                style={{
                                  background: isCombo
                                    ? 'rgba(168, 85, 247, 0.12)'
                                    : isPack
                                    ? 'rgba(59, 130, 246, 0.12)'
                                    : 'rgba(245, 158, 11, 0.12)',
                                  color: isCombo ? '#7c3aed' : isPack ? '#2563eb' : '#d97706',
                                  fontWeight: 700,
                                  fontSize: '0.72rem',
                                  padding: '2px 8px',
                                  borderRadius: '6px',
                                }}
                              >
                                {isCombo
                                  ? (isAr ? 'كومبو ملكي VIP' : 'Combo VIP')
                                  : isPack
                                  ? (isAr ? 'باقة متجر' : isFr ? 'Pack Vendeur' : 'Seller Pack')
                                  : (isAr ? 'إعلان كاروسيل' : 'Ads Carrousel')}
                              </span>
                              {isVip && <InstagramVerifiedBadge size={14} title="VIP" />}
                            </div>
                            <strong style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                              {offerTitle}
                            </strong>
                          </div>
                        </td>

                        {/* 3. Price & Duration */}
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <strong className="text-emerald" style={{ fontSize: '0.94rem', fontWeight: 800 }}>
                              {Number(req.priceMAD).toLocaleString()} {isAr ? 'درهم' : 'MAD'}
                            </strong>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                              • {localizedDuration}
                            </span>
                          </div>
                        </td>

                        {/* 4. Request Date */}
                        <td>
                          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                            {req.createdAt
                              ? new Date(req.createdAt).toLocaleDateString(isAr ? 'ar-MA' : isFr ? 'fr-FR' : 'en-US', {
                                  day: 'numeric',
                                  month: 'short',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })
                              : '—'}
                          </span>
                        </td>

                        {/* 5. Contact WhatsApp */}
                        <td>
                          {req.phone ? (
                            <a
                              href={`https://wa.me/${req.phone.replace(/[^0-9]/g, '')}`}
                              target="_blank"
                              rel="noreferrer"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '5px 10px',
                                borderRadius: '8px',
                                background: 'rgba(22, 163, 74, 0.08)',
                                color: '#16a34a',
                                textDecoration: 'none',
                                fontWeight: 700,
                                fontSize: '0.8rem',
                                border: '1px solid rgba(22, 163, 74, 0.2)',
                                transition: 'all 0.2s ease',
                              }}
                              title={isAr ? 'تواصل عبر واتساب' : 'Contacter sur WhatsApp'}
                            >
                              <MessageCircle size={14} />
                              <span dir="ltr">{req.phone}</span>
                            </a>
                          ) : (
                            <span style={{ color: 'var(--text-muted)' }}>—</span>
                          )}
                        </td>

                        {/* 6. Status & Action */}
                        <td style={{ textAlign: 'center' }}>
                          {isPending ? (
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                              <button
                                type="button"
                                className="admin-btn approve"
                                onClick={() => handleApproveOffer(req.id, offerTitle)}
                                title={isAr ? 'قبول وتفعيل' : 'Approuver et activer'}
                                style={{ padding: '6px 14px', borderRadius: '8px', fontSize: '0.8rem' }}
                              >
                                <Check size={14} />
                                <span>{isAr ? 'قبول' : isFr ? 'Approuver' : 'Approve'}</span>
                              </button>
                              <button
                                type="button"
                                className="admin-btn reject"
                                onClick={() => handleRejectOffer(req.id, offerTitle)}
                                title={isAr ? 'رفض الطلب' : 'Refuser'}
                                style={{ padding: '6px 12px', borderRadius: '8px', fontSize: '0.8rem' }}
                              >
                                <X size={14} />
                                <span>{isAr ? 'رفض' : isFr ? 'Refuser' : 'Reject'}</span>
                              </button>
                            </div>
                          ) : isApproved ? (
                            <span
                              className="admin-status-badge approved"
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '5px 12px', borderRadius: '9999px', fontSize: '0.78rem', fontWeight: 700 }}
                            >
                              <CheckCircle2 size={13} />
                              <span>{isAr ? 'معتمد ومفعل' : isFr ? 'Validé & Actif' : 'Approved'}</span>
                            </span>
                          ) : (
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                              <span
                                className="admin-status-badge rejected"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '5px 12px', borderRadius: '9999px', fontSize: '0.78rem', fontWeight: 700 }}
                              >
                                <XCircle size={13} />
                                <span>{isAr ? 'مرفوض' : isFr ? 'Refusé' : 'Rejected'}</span>
                              </span>
                              <button
                                type="button"
                                className="admin-btn approve"
                                onClick={() => handleApproveOffer(req.id, offerTitle)}
                                title={isAr ? 'إعادة قبول وتفعيل الطلب' : 'Réactiver'}
                                style={{ padding: '4px 8px', borderRadius: '6px', fontSize: '0.75rem' }}
                              >
                                <RotateCcw size={12} />
                                <span>{isAr ? 'إعادة تفعيل' : 'Réactiver'}</span>
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: PRODUCTS MODERATION                                          */}
      {/* ==================================================================== */}
      {activeTab === 'products' && (
        <div className="admin-section-box">
          <div className="admin-section-header-row">
            <div>
              <h2 className="admin-sec-title">{t('admin.marketProductsTitle', 'مراقبة المنتجات والعروض الفلاحية')}</h2>
              <p className="admin-sec-subtitle">
                {t('admin.marketProductsSubtitle', 'فحص جودة المنتجات، التحقق من الأسعار بالدرهم المغربي، وحذف العروض المخالفة')}
              </p>
            </div>
          </div>

          <div className="admin-data-actions-bar">
            <div className="admin-search-wrap">
              <Search size={18} />
              <input
                type="text"
                placeholder={t('admin.searchProductsPlaceholder', 'ابحث باسم المنتج أو الصنف...')}
                value={productSearchTerm}
                onChange={(e) => setProductSearchTerm(e.target.value)}
              />
            </div>

            <div className="admin-filter-pills" style={{ flexWrap: 'wrap', gap: '8px' }}>
              <button
                type="button"
                className={`filter-pill ${productStatusFilter === 'all' && productFilter === 'all' ? 'active' : ''}`}
                onClick={() => {
                  setProductStatusFilter('all');
                  setProductFilter('all');
                }}
              >
                {t('admin.filterAll', 'كافة العروض')}
              </button>
              <button
                type="button"
                className={`filter-pill pending ${productStatusFilter === 'pending' ? 'active' : ''}`}
                onClick={() => setProductStatusFilter('pending')}
              >
                {isAr ? 'في الانتظار' : isFr ? 'En attente' : 'Pending'}
              </button>
              <button
                type="button"
                className={`filter-pill approved ${productStatusFilter === 'approved' ? 'active' : ''}`}
                onClick={() => setProductStatusFilter('approved')}
              >
                {isAr ? 'المقبولة والمفعلة' : isFr ? 'Approuvés' : 'Approved'}
              </button>
              <button
                type="button"
                className={`filter-pill rejected ${productStatusFilter === 'rejected' ? 'active' : ''}`}
                onClick={() => setProductStatusFilter('rejected')}
              >
                {isAr ? 'المرفوضة' : isFr ? 'Refusés' : 'Rejected'}
              </button>
              <span style={{ width: 1, height: 20, background: 'var(--border-color, #cbd5e1)', margin: '0 4px', alignSelf: 'center' }} />
              <button
                type="button"
                className={`filter-pill ${productFilter === 'irrigation' ? 'active' : ''}`}
                onClick={() => setProductFilter(productFilter === 'irrigation' ? 'all' : 'irrigation')}
              >
                {t('admin.filterIrrigation', 'معدات الري')}
              </button>
              <button
                type="button"
                className={`filter-pill ${productFilter === 'seeds' ? 'active' : ''}`}
                onClick={() => setProductFilter(productFilter === 'seeds' ? 'all' : 'seeds')}
              >
                {t('admin.filterSeeds', 'البذور')}
              </button>
              <button
                type="button"
                className={`filter-pill ${productFilter === 'fertilizers' ? 'active' : ''}`}
                onClick={() => setProductFilter(productFilter === 'fertilizers' ? 'all' : 'fertilizers')}
              >
                {t('admin.filterFertilizers', 'الأسمدة')}
              </button>
            </div>
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t('admin.colProduct', 'المنتج والعرض')}</th>
                  <th>{t('admin.colCategory', 'التصنيف')}</th>
                  <th>{t('admin.colPriceStock', 'السعر والمخزون')}</th>
                  <th>{t('admin.colBadgeWarranty', 'الشارة والضمان')}</th>
                  <th>{t('admin.colDateAdded', 'تاريخ الإضافة')}</th>
                  <th>{t('admin.colStatus', 'حالة العرض')}</th>
                  <th>{t('admin.colActions', 'المصادقة والإجراءات')}</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => {
                  const pStatus = p.moderationStatus || 'approved';
                  return (
                    <tr key={p.id}>
                      <td>
                        <div className="admin-store-brand-cell">
                          <img
                            src={p.image}
                            alt=""
                            className="admin-store-thumb"
                            onError={(e) => {
                              e.target.src = 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=100&q=80';
                            }}
                          />
                          <div>
                            <strong>{isAr ? (p.nameAr || p.nameFr) : (p.nameFr || p.nameAr)}</strong>
                            <span className="admin-sub-text">{p.nameFr}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="sub-province-badge">{p.category}</span>
                      </td>

                      <td>
                        <div className="sub-price-col">
                          <strong className="text-emerald">{p.price} {t('admin.currencyMad', 'درهم')}</strong>
                          <span className="sub-cycle-tag">{p.stockCount || 10} {t('admin.inStock', 'في المخزون')}</span>
                        </div>
                      </td>

                      <td>
                        <span className="sub-cycle-tag" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#059669' }}>
                          {p.badgeAr || t('admin.verifiedOffer', 'عرض معتمد')}
                        </span>
                      </td>

                      <td>
                        <span className="sub-date">
                          {p.createdAt ? new Date(p.createdAt).toLocaleDateString(isAr ? 'ar-MA' : 'fr-FR') : t('admin.recentlyAdded', 'حديثاً')}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`admin-status-badge ${
                            pStatus === 'rejected' ? 'rejected' : pStatus === 'pending' ? 'pending' : 'approved'
                          }`}
                          style={{ whiteSpace: 'nowrap' }}
                        >
                          {pStatus === 'rejected'
                            ? (isAr ? 'مرفوض' : isFr ? 'Refusé' : 'Rejected')
                            : pStatus === 'pending'
                            ? (isAr ? 'في الانتظار' : isFr ? 'En attente' : 'Pending')
                            : (isAr ? 'معتمد ومفعل' : isFr ? 'Validé' : 'Approved')}
                        </span>
                      </td>

                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap' }}>
                          {pStatus !== 'approved' && (
                            <button
                              type="button"
                              className="btn-approve-sub"
                              onClick={() => handleApproveProduct(p.id, p.nameAr)}
                              title={isAr ? 'الموافقة على العرض واعتماده في السوق' : 'Approuver l\'offre'}
                              style={{ padding: '5px 9px', fontSize: '0.8rem' }}
                            >
                              <Check size={14} />
                              <span>{isAr ? 'قبول' : 'Approuver'}</span>
                            </button>
                          )}

                          {pStatus !== 'rejected' && (
                            <button
                              type="button"
                              className="btn-reject-sub"
                              onClick={() => handleRejectProduct(p.id, p.nameAr)}
                              title={isAr ? 'رفض العرض وحجبه عن السوق' : 'Refuser l\'offre'}
                              style={{ padding: '5px 9px', fontSize: '0.8rem' }}
                            >
                              <XCircle size={14} />
                              <span>{isAr ? 'رفض' : 'Refuser'}</span>
                            </button>
                          )}

                          <button
                            type="button"
                            className="btn-delete-row"
                            onClick={() => handleDeleteProduct(p.id, p.nameAr)}
                            title={t('admin.actionDelete', 'حذف هذا المنتج')}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: SPONSORED ADS & BILLBOARD BANNERS (SAQYA ADS)                 */}
      {/* ==================================================================== */}
      {activeTab === 'banners' && (
        <div className="admin-section-box">
          <div className="admin-section-header-row">
            <div>
              <h2 className="admin-sec-title">{t('admin.marketBannersTitle', 'إعلانات سُقيا الممولة والبنرات الترويجية (SAQYA Ads)')}</h2>
              <p className="admin-sec-subtitle">
                {t('admin.marketBannersSubtitle', 'إدارة البنرات الكبيرة في واجهة السوق الفلاحي، استعراض الحملات الدعائية النشطة وإضافة عروض مروجة')}
              </p>
            </div>
            <button
              type="button"
              className="admin-export-btn primary"
              onClick={() => setShowAddBannerModal(true)}
            >
              <Plus size={16} />
              <span>{t('admin.btnAddBanner', 'إضافة بانر إعلاني ممول')}</span>
            </button>
          </div>

          {/* Merchant Submitted Creative Approvals */}
          {(() => {
            const pendingCreatives = offerRequests.filter(
              (r) => r.creativeData && (r.creativeStatus === 'pending_review' || !r.publishedBannerId)
            );
            if (pendingCreatives.length === 0) return null;
            return (
              <div style={{ marginTop: '24px', marginBottom: '24px', background: 'rgba(245, 158, 11, 0.05)', border: '1.5px solid rgba(245, 158, 11, 0.3)', borderRadius: '16px', padding: '20px' }}>
                <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', color: '#b45309', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={18} />
                  <span>{isAr ? 'تصاميم إعلانات التجار بانتظار المصادقة والنشر في الكاروسيل' : 'Bannières annonceurs en attente de validation'}</span>
                </h3>
                <p style={{ margin: '0 0 16px', fontSize: '0.82rem', color: '#64748b' }}>
                  {isAr ? 'قام أصحاب المتاجر بتصميم بانراتهم الإعلانية بعد تفعيل باقتهم. قم بمراجعة التصميم والموافقة عليه ليظهر مباشرة في واجهة السوق ويبدأ العد التنازلي للحملة.' : 'Vérifiez et publiez les visuels publicitaires soumis par les commerçants.'}
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
                  {pendingCreatives.map((r) => {
                    const c = r.creativeData || {};
                    return (
                      <div key={r.id} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '14px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ position: 'relative', height: '140px' }}>
                          <img src={c.image || r.bannerImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          <span style={{ position: 'absolute', top: '8px', right: '8px', background: 'rgba(0,0,0,0.7)', color: '#fff', fontSize: '0.72rem', padding: '3px 8px', borderRadius: '6px' }}>
                            {r.duration || `${r.durationDays || 30} يوم`}
                          </span>
                        </div>
                        <div style={{ padding: '12px', flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                            <strong style={{ fontSize: '0.92rem', color: '#0f172a' }}>{c.titleAr || r.bannerTitle}</strong>
                            <span style={{ fontSize: '0.75rem', color: '#16a34a', fontWeight: 700 }}>{r.storeName}</span>
                          </div>
                          <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>{c.subtitleAr}</p>
                          <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>الرابط: {c.link}</span>
                          <div style={{ display: 'flex', gap: '8px', marginTop: 'auto', paddingTop: '10px' }}>
                            <button
                              type="button"
                              className="btn-approve-sub"
                              onClick={() => handleApproveBannerCreative(r.id)}
                              style={{ flex: 1, padding: '7px 12px', fontSize: '0.82rem' }}
                            >
                              <Check size={14} />
                              <span>{isAr ? 'المصادقة والنشر لايف' : 'Valider & Publier'}</span>
                            </button>
                            <button
                              type="button"
                              className="btn-reject-sub"
                              onClick={() => handleRejectBannerCreative(r.id)}
                              style={{ padding: '7px 12px', fontSize: '0.82rem' }}
                            >
                              <XCircle size={14} />
                              <span>{isAr ? 'رفض التصميم' : 'Refuser'}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          <div className="admin-banners-grid">
            {banners.map((b) => (
              <div key={b.id} className="admin-banner-card">
                <div className="admin-banner-img-wrap">
                  <img src={b.image} alt={b.titleAr} />
                  <span className="admin-banner-badge">{b.badgeAr || t('admin.sponsoredBadge', 'عرض ممول')}</span>
                </div>
                <div className="admin-banner-content">
                  <h3>{isAr ? b.titleAr : (b.titleFr || b.titleAr)}</h3>
                  <p>{isAr ? b.subtitleAr : (b.subtitleFr || b.subtitleAr)}</p>
                  <div className="admin-banner-footer">
                    <span className="admin-sub-text">{t('admin.bannerLink', 'الرابط:')} {b.link}</span>
                    <button
                      type="button"
                      className="btn-delete-row"
                      onClick={() => handleDeleteBanner(b.id)}
                      title={t('admin.actionDelete', 'حذف هذا البانر')}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 4: COMMUNITY FEED MODERATION                                     */}
      {/* ==================================================================== */}
      {activeTab === 'community' && (
        <div className="admin-section-box">
          <div className="admin-section-header-row">
            <div>
              <h2 className="admin-sec-title">{t('admin.marketCommunityTitle', 'رقابة مجتمع الفلاحين والمنشورات')}</h2>
              <p className="admin-sec-subtitle">
                {t('admin.marketCommunitySubtitle', 'متابعة منشورات الفلاحين، حماية المجتمع من الإعلانات العشوائية والروابط المضللة')}
              </p>
            </div>
          </div>

          {/* Official Admin Announcement Composer (Twitter / Official Style) */}
          <div style={{ background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(59, 130, 246, 0.08) 100%)', border: '1.5px solid rgba(16, 185, 129, 0.3)', borderRadius: '16px', padding: '20px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
              <img
                src="/assets/logo/saqya-logo.svg"
                alt="SAQYA MARKET"
                style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'contain', background: '#ffffff', border: '1.5px solid #10b981', padding: '3px' }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>SAQYA MARKET</span>
                    <InstagramVerifiedBadge size={16} />
                  </h3>
                  <span style={{ fontSize: '0.72rem', background: '#fef3c7', color: '#b45309', padding: '2px 8px', borderRadius: '4px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <Sparkles size={11} color="#b45309" />
                    <span>{isAr ? 'مثبت رسمي' : 'Officiel épinglé'}</span>
                  </span>
                </div>
                <p style={{ margin: '2px 0 0 0', fontSize: '0.8rem', color: '#64748b' }}>
                  @saqyamarket • {announcementBio || (isAr ? 'منصة سُقيا المركزية بالمغرب' : 'Plateforme Agricole Officielle SAQYA')}
                </p>
              </div>
            </div>

            <form onSubmit={handlePublishOfficialAnnouncement} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                <input
                  type="text"
                  placeholder={isAr ? 'عنوان البلاغ الرسمي (اختياري)...' : 'Titre du communiqué (optionnel)...'}
                  value={announcementTitle}
                  onChange={(e) => setAnnouncementTitle(e.target.value)}
                  style={{ padding: '9px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.86rem', outline: 'none' }}
                />
                <input
                  type="text"
                  placeholder={isAr ? 'النبذة والتعريف الرسمي (الافتراضي: منصة سُقيا المركزية)...' : 'Bio / Sous-titre officiel...'}
                  value={announcementBio}
                  onChange={(e) => setAnnouncementBio(e.target.value)}
                  style={{ padding: '9px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.86rem', outline: 'none' }}
                />
                <select
                  value={announcementCategory}
                  onChange={(e) => setAnnouncementCategory(e.target.value)}
                  style={{ padding: '9px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.86rem', outline: 'none' }}
                >
                  <option value="advice">{isAr ? 'إعلان وتحديث للمنصة' : 'Mise à jour plateforme'}</option>
                  <option value="crops">{isAr ? 'عروض وتخفيضات موسمية' : 'Offres de saison'}</option>
                  <option value="question">{isAr ? 'تنبيه فلاحي هام' : 'Alerte agricole'}</option>
                </select>
              </div>

              {/* Direct Image Pick from Device (PC or Mobile) or URL */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <input
                  type="file"
                  ref={announcementFileInputRef}
                  accept="image/*"
                  onChange={handleAnnouncementImageFileChange}
                  style={{ display: 'none' }}
                />
                <button
                  type="button"
                  onClick={() => announcementFileInputRef.current?.click()}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 16px',
                    borderRadius: '10px',
                    border: '1.5px dashed #10b981',
                    background: 'rgba(16, 185, 129, 0.08)',
                    color: '#059669',
                    fontWeight: 700,
                    fontSize: '0.84rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <Upload size={16} />
                  <span>{isAr ? 'اختيار صورة من جهازك (PC أو الهاتف)' : 'Choisir une image depuis l\'appareil (PC / Mobile)'}</span>
                </button>

                <input
                  type="url"
                  placeholder={isAr ? 'أو ألصق رابط صورة (اختياري)...' : 'Ou coller une URL d\'image (optionnel)...'}
                  value={announcementImage.startsWith('data:') ? '' : announcementImage}
                  onChange={(e) => setAnnouncementImage(e.target.value)}
                  style={{ flex: 1, minWidth: '200px', padding: '9px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.86rem', outline: 'none' }}
                />
              </div>

              {/* Image Preview Thumbnail with Remove Button */}
              {announcementImage && (
                <div style={{ position: 'relative', width: 'fit-content', marginTop: '4px' }}>
                  <img
                    src={announcementImage}
                    alt="Aperçu"
                    style={{ maxHeight: '130px', borderRadius: '10px', border: '1px solid #cbd5e1', objectFit: 'cover' }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setAnnouncementImage('');
                      if (announcementFileInputRef.current) announcementFileInputRef.current.value = '';
                    }}
                    style={{
                      position: 'absolute',
                      top: '6px',
                      insetInlineEnd: '6px',
                      background: 'rgba(239, 68, 68, 0.9)',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '50%',
                      width: '24px',
                      height: '24px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                    title={isAr ? 'إزالة الصورة' : 'Supprimer l\'image'}
                  >
                    <X size={14} />
                  </button>
                </div>
              )}

              <textarea
                rows={3}
                required
                placeholder={isAr ? 'اكتب نص البلاغ أو الإعلان الرسمي هنا ليصل لجميع فلاحي وتجار سُقيا...' : 'Rédigez le texte officiel ici...'}
                value={announcementContent}
                onChange={(e) => setAnnouncementContent(e.target.value)}
                style={{ padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.88rem', outline: 'none', resize: 'vertical' }}
              />

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="submit"
                  disabled={isPublishingAnnouncement}
                  className="admin-export-btn primary"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '9px 20px' }}
                >
                  <Send size={15} />
                  <span>{isPublishingAnnouncement ? (isAr ? 'جاري النشر والتثبيت...' : 'Publication...') : (isAr ? 'تثبيت ونشر البلاغ الرسمي الآن ←' : 'Épingler & Publier le communiqué')}</span>
                </button>
              </div>
            </form>
          </div>

          <div className="admin-data-actions-bar">
            <div className="admin-search-wrap">
              <Search size={18} />
              <input
                type="text"
                placeholder={t('admin.searchPostsPlaceholder', 'ابحث باسم الفلاح أو نص المنشور...')}
                value={postSearchTerm}
                onChange={(e) => setPostSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="admin-community-posts-list">
            {filteredPosts.map((post) => (
              <div key={post.id} className="admin-post-mod-card">
                <div className="admin-post-mod-header">
                  <div className="admin-post-mod-author">
                    <img
                      src={post.authorAvatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80'}
                      alt=""
                      className="admin-post-avatar"
                    />
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <strong>{post.isOfficial ? 'SAQYA MARKET' : post.authorName}</strong>
                        {post.isOfficial && (
                          <InstagramVerifiedBadge size={14} title={isAr ? 'حساب موثق رسمياً' : 'Compte vérifié'} />
                        )}
                        {post.isOfficial && (
                          <span style={{ fontSize: '0.72rem', background: '#fef3c7', color: '#b45309', padding: '2px 8px', borderRadius: '4px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <Sparkles size={11} color="#b45309" />
                            <span>{isAr ? 'مثبت رسمي' : 'Officiel épinglé'}</span>
                          </span>
                        )}
                      </div>
                      <span className="admin-sub-text">@{post.authorUsername} • {post.authorFarm}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn-delete-user"
                    onClick={() => handleDeleteCommunityPost(post.id, post.authorName)}
                    title={t('admin.deletePost', 'حذف هذا المنشور من المجتمع')}
                  >
                    <Trash2 size={15} />
                    <span>{t('admin.deletePost', 'حذف المنشور')}</span>
                  </button>
                </div>

                <div className="admin-post-mod-body">
                  <p>{post.content}</p>
                  {post.image && (
                    <img src={post.image} alt="" className="admin-post-img-thumb" />
                  )}
                </div>

                <div className="admin-post-mod-footer">
                  <span className="sub-cycle-tag">{post.category || 'نصيحة فلاحية'}</span>
                  <span className="admin-sub-text">
                    {post.likes?.length || 0} {t('admin.likesLabel', 'إعجاب')} • {post.comments?.length || 0} {t('admin.commentsLabel', 'تعليق')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 5: FINANCIAL ANALYTICS & MARKET VOLUME                            */}
      {/* ==================================================================== */}
      {activeTab === 'analytics' && (
        <div className="admin-overview-grid">
          <div className="admin-charts-col">
            <div className="admin-chart-card">
              <div className="admin-chart-header">
                <h3>{t('admin.chartMonthlySales', 'حجم المبيعات ومعاملات السوق الشهرية (درهم)')}</h3>
                <span className="admin-chart-badge">{t('admin.chartGrowthBadge', '+34% نمو شهري')}</span>
              </div>
              <div className="admin-chart-container">
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={chartsData?.monthlyRevenue || []}>
                    <defs>
                      <linearGradient id="mktGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="month" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip />
                    <Area type="monotone" dataKey="salesMAD" stroke="#10B981" strokeWidth={2.5} fill="url(#mktGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="admin-chart-card">
              <div className="admin-chart-header">
                <h3>{t('admin.chartCategoryOrders', 'توزيع المعاملات حسب التصنيف الفلاحي')}</h3>
              </div>
              <div className="admin-chart-container">
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={chartsData?.categoryOrders || []}>
                    <XAxis dataKey="category" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip />
                    <Bar dataKey="count" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL: ADD SPONSORED BANNER                                          */}
      {/* ==================================================================== */}
      {showAddBannerModal && (
        <div className="admin-modal-overlay" onClick={() => setShowAddBannerModal(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>{t('admin.modalAddBannerTitle', 'إضافة بانر إعلاني ممول جديد (SAQYA Ads)')}</h3>
              <button
                type="button"
                className="admin-close-modal"
                onClick={() => setShowAddBannerModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveBanner} className="admin-modal-form">
              <div className="admin-form-group">
                <label>العنوان الرئيسي (بالعربية):</label>
                <input
                  type="text"
                  placeholder="مثال: خصم 25% على مضخات الطاقة الشمسية"
                  value={newBanner.titleAr}
                  onChange={(e) => setNewBanner({ ...newBanner, titleAr: e.target.value })}
                  required
                />
              </div>

              <div className="admin-form-group">
                <label>العنوان الفرعي (بالعربية):</label>
                <input
                  type="text"
                  placeholder="مثال: عرض محدود لتعاونيات سوس والغرب مع ضمان سنتين"
                  value={newBanner.subtitleAr}
                  onChange={(e) => setNewBanner({ ...newBanner, subtitleAr: e.target.value })}
                />
              </div>

              <div className="admin-form-group">
                <label>رابط الصورة (URL):</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={newBanner.image}
                  onChange={(e) => setNewBanner({ ...newBanner, image: e.target.value })}
                  required
                />
              </div>

              <div className="admin-form-group">
                <label>الشارة الترويجية:</label>
                <input
                  type="text"
                  placeholder={isAr ? 'مثال: عرض حصري' : 'Ex: Offre Exclusive'}
                  value={newBanner.badgeAr}
                  onChange={(e) => setNewBanner({ ...newBanner, badgeAr: e.target.value })}
                />
              </div>

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowAddBannerModal(false)}
                >
                  {t('admin.actionCancel', 'إلغاء')}
                </button>
                <button type="submit" className="btn-submit">
                  <span>{t('admin.actionSave', 'نشر البانر')}</span>
                  <Check size={16} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
