// ==========================================================================
// SAQYA — Super Admin Dashboard (لوحة التحكم المركزية والإدارية)
// Multi-Ecosystem Control: Users, Pack Subscriptions Approval, Stores & Analytics
// 3D Tactile KPI Cards, Real-time Operations, Persistent Local & Cloud Sync
// ==========================================================================

import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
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
  ShieldAlert,
  Users,
  Store,
  DollarSign,
  Package,
  CheckCircle2,
  XCircle,
  Eye,
  BadgeCheck,
  TrendingUp,
  Activity,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Search,
  Filter,
  Check,
  Phone,
  MessageCircle,
  Download,
  Copy,
  Layers,
  ShoppingBag,
  AlertTriangle,
  Ban,
  RotateCcw,
  Plus,
  ExternalLink,
  History,
  Tag,
  Boxes,
  Clock,
  Clock3,
  Calendar,
  MapPin,
  Edit,
  Trash2,
  Tractor,
  Award,
  Zap,
  X as CloseIcon,
  ShieldCheck,
  Mail,
} from 'lucide-react';

import localDatabase from '../../services/localDatabase';
import { getSellerPack, SELLER_PACKS } from '../../data/sellerPacks';
import storageService from '../../services/storageService';
import { useNotifications } from '../../contexts/NotificationContext';
import './AdminDashboard.css';

import {
  Users3DIcon,
  PendingClock3DIcon,
  ApprovedShield3DIcon,
  LandArea3DIcon,
  RevenueVault3DIcon,
  AdminBadge3DIcon,
} from '../../components/common/Admin3DIcons';

// ==========================================================================
// Main Super Admin Dashboard Component
// ==========================================================================

export default function AdminDashboard() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language || 'ar';
  const isAr = lang.startsWith('ar');
  const isFr = lang.startsWith('fr');
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;
  const navigate = useNavigate();
  const { showToast, addNotification, sendNotificationToUser } = useNotifications();

  // Region and Farm Multilingual Helpers
  const getRegionShort = (reg) =>
    isAr
      ? (reg?.shortNameAr || reg?.shortName)
      : isFr
      ? (reg?.shortNameFr || reg?.shortNameEn || reg?.shortName)
      : (reg?.shortNameEn || reg?.shortNameFr || reg?.shortName);

  const getRegionFull = (reg) =>
    isAr
      ? (reg?.nameAr || reg?.name)
      : isFr
      ? (reg?.nameFr || reg?.nameEn || reg?.name)
      : (reg?.nameEn || reg?.nameFr || reg?.name);

  const getFarmName = (farm) =>
    isAr
      ? (farm?.nameAr || farm?.name)
      : isFr
      ? (farm?.nameFr || farm?.nameEn || farm?.name)
      : (farm?.nameEn || farm?.nameFr || farm?.name);

  const getFarmCrop = (farm) =>
    isAr
      ? (farm?.cropAr || farm?.crop)
      : isFr
      ? (farm?.cropFr || farm?.cropEn || farm?.crop)
      : (farm?.cropEn || farm?.cropFr || farm?.crop);

  const getFarmMoisture = (farm) =>
    isAr
      ? (farm?.moistureAr || farm?.moisture)
      : isFr
      ? (farm?.moistureFr || farm?.moistureEn || farm?.moisture)
      : (farm?.moistureEn || farm?.moistureFr || farm?.moisture);

  const getFarmSensor = (farm) =>
    isAr
      ? (farm?.sensorAr || farm?.sensor)
      : isFr
      ? (farm?.sensorFr || farm?.sensorEn || farm?.sensor)
      : (farm?.sensorEn || farm?.sensorFr || farm?.sensor);

  const getFarmLastCheck = (farm) =>
    isAr
      ? (farm?.lastCheckAr || farm?.lastCheck)
      : isFr
      ? (farm?.lastCheckFr || farm?.lastCheckEn || farm?.lastCheck)
      : (farm?.lastCheckEn || farm?.lastCheckFr || farm?.lastCheck);

  const formatProvince = (prov) => {
    if (!prov || prov === 'المغرب' || prov === 'Maroc' || prov === 'Morocco') {
      return isAr ? 'المغرب' : isFr ? 'Maroc' : 'Morocco';
    }
    if (isAr) return prov;
    if (prov.includes('سوس') || prov.includes('Souss') || prov.includes('أكادير') || prov.includes('تارودانت') || prov.includes('Agadir') || prov.includes('Taroudant')) return 'Souss-Massa';
    if (prov.includes('فاس') || prov.includes('Fes') || prov.includes('مكناس') || prov.includes('Meknes')) return isFr ? 'Fès-Meknès' : 'Fes-Meknes';
    if (prov.includes('الغرب') || prov.includes('Rabat') || prov.includes('الرباط') || prov.includes('القنيطرة') || prov.includes('Kenitra')) return isFr ? 'Rabat-Salé-Kénitra' : 'Rabat-Sale-Kenitra';
    if (prov.includes('تادلة') || prov.includes('Beni') || prov.includes('بني ملال') || prov.includes('خنيفرة')) return isFr ? 'Béni Mellal-Khénifra' : 'Beni Mellal-Khenifra';
    if (prov.includes('الشرق') || prov.includes('بركان') || prov.includes('وجدة') || prov.includes('Oujda') || prov.includes('Berkane')) return isFr ? "Région de l'Oriental" : 'Oriental Region';
    if (prov.includes('مراكش') || prov.includes('Marrakech') || prov.includes('آسفي') || prov.includes('Safi')) return 'Marrakech-Safi';
    if (prov.includes('درعة') || prov.includes('Draa') || prov.includes('ورزازات') || prov.includes('الرشيدية')) return isFr ? 'Drâa-Tafilalet' : 'Draa-Tafilalet';
    if (prov.includes('الدار') || prov.includes('Casa') || prov.includes('سطات') || prov.includes('الجديدة')) return isFr ? 'Casablanca-Settat' : 'Casablanca-Settat';
    if (prov.includes('طنجة') || prov.includes('تطوان') || prov.includes('الحسيمة') || prov.includes('Tanger')) return isFr ? 'Tanger-Tétouan-Al Hoceïma' : 'Tangier-Tetouan-Al Hoceima';
    if (prov.includes('العيون') || prov.includes('الساقية') || prov.includes('Laayoune')) return 'Laâyoune-Sakia El Hamra';
    if (prov.includes('الداخلة') || prov.includes('واد الذهب') || prov.includes('Dakhla')) return 'Dakhla-Oued Ed-Dahab';
    if (prov.includes('كلميم') || prov.includes('واد نون') || prov.includes('Guelmim')) return 'Guelmim-Oued Noun';
    return prov;
  };

  const getPackDisplayName = (sub) => {
    const pId = (sub?.packId || '').toLowerCase();
    const pName = (sub?.packName || sub?.packTitle || '').toLowerCase();
    if (pId.includes('diy') || pName.includes('autonomie') || pName.includes('الاستقلالية') || pName.includes('self-install')) {
      return isAr ? 'باقة الاستقلالية الذاتية' : isFr ? 'Pack Autonomie (DIY)' : 'Self-Install DIY Pack';
    }
    if (pId.includes('pro') || pName.includes('pro') || pName.includes('الاحترافية') || pName.includes('expert terrain')) {
      return isAr ? 'الباقة الاحترافية — تقني ميداني' : isFr ? 'Pack Pro — Expert Terrain' : 'Pro Field Technician Pack';
    }
    if (pId.includes('vip') || pName.includes('vip') || pName.includes('المواكبة') || pName.includes('comprehensive')) {
      return isAr ? 'باقة المواكبة الشاملة — دقة دقة' : isFr ? 'Pack VIP — Accompagnement Global' : 'Comprehensive VIP Partner';
    }
    return isAr ? (sub?.packName || sub?.packTitle || 'باقة سُقيا الفلاحية') : isFr ? 'Pack Agricole SAQYA' : 'SAQYA Farm Pack';
  };

  const parseDateSafe = (val) => {
    if (!val) return new Date();
    const d = new Date(val);
    return isNaN(d.getTime()) ? new Date() : d;
  };

  const formatFarmerName = (name) => {
    if (!name || isAr) return name;
    const nameMap = {
      'الحاج إبراهيم السوسي': isFr ? 'Hadj Brahim Soussi' : 'Haj Brahim Soussi',
      'عمر أوعسو': 'Omar Ouassou',
      'الحاج إدريس بناني': isFr ? 'Hadj Driss Bennani' : 'Haj Driss Bennani',
      'محمد التازي': 'Mohamed Tazi',
      'محمد أوعلي': 'Mohamed Ouali',
      'عبد الرحيم الفيلالي': 'Abderrahim Filali',
      'فاطمة الزهراء الشاوي': 'Fatima-Zahra Chaoui',
      'فلاح سُقيا': isFr ? 'Agriculteur SAQYA' : 'SAQYA Farmer',
    };
    return nameMap[name] || name;
  };

  const formatFarmName = (name) => {
    if (!name || isAr) return name;
    let res = name;
    if (isFr) {
      res = res
        .replace(/^ضيعة\s+/, 'Domaine ')
        .replace(/^تعاونية\s+/, 'Coopérative ')
        .replace(/^مزرعة\s+/, 'Exploitation ');
    } else {
      res = res
        .replace(/^ضيعة\s+/, 'Farm ')
        .replace(/^تعاونية\s+/, 'Cooperative ')
        .replace(/^مزرعة\s+/, 'Estate ');
    }
    return res;
  };

  const formatLogAction = (action) => {
    switch (action) {
      case 'PACK_SUBSCRIPTION_DELETE':
        return isAr ? 'حذف طلب باقة' : isFr ? 'Suppression Demande Pack' : 'Delete Pack Request';
      case 'PACK_SUBSCRIPTION_UPDATE':
        return isAr ? 'تحديث طلب باقة' : isFr ? 'Mise à jour Pack' : 'Update Pack Request';
      case 'APPROVE_STORE':
        return isAr ? 'اعتماد متجر' : isFr ? 'Approbation Boutique' : 'Approve Store';
      case 'REJECT_STORE':
        return isAr ? 'رفض متجر' : isFr ? 'Rejet Boutique' : 'Reject Store';
      case 'SUSPEND_STORE':
        return isAr ? 'تجميد متجر' : isFr ? 'Suspension Boutique' : 'Suspend Store';
      case 'RESTORE_STORE':
        return isAr ? 'تنشيط متجر' : isFr ? 'Réactivation Boutique' : 'Restore Store';
      case 'ASSIGN_PACK':
        return isAr ? 'ترقية باقة متجر' : isFr ? 'Attribution Pack' : 'Assign Store Pack';
      case 'TOGGLE_VERIFY_STORE':
        return isAr ? 'توثيق متجر' : isFr ? 'Vérification Boutique' : 'Store Verification';
      case 'UPDATE_USER':
        return isAr ? 'تعديل مستخدم' : isFr ? 'Mise à jour Utilisateur' : 'Update User';
      case 'DELETE_USER':
        return isAr ? 'حذف مستخدم' : isFr ? 'Suppression Utilisateur' : 'Delete User';
      case 'SUSPEND_USER':
        return isAr ? 'تجميد حساب' : isFr ? 'Suspension Compte' : 'Suspend Account';
      case 'RESTORE_USER':
        return isAr ? 'تنشيط حساب' : isFr ? 'Réactivation Compte' : 'Restore Account';
      default:
        return action;
    }
  };

  const formatLogTarget = (log) => {
    const target = (log?.targetEntity || log?.targetType || '').toLowerCase();
    if (target.includes('sub') || target.includes('pack')) {
      return isAr ? 'اشتراكات الباقات' : isFr ? 'Abonnements Packs' : 'Pack Subscriptions';
    }
    if (target.includes('store')) {
      return isAr ? 'المتاجر الفلاحية' : isFr ? 'Boutiques Agricoles' : 'Farm Stores';
    }
    if (target.includes('user')) {
      return isAr ? 'المستخدمين والفلاحين' : isFr ? 'Agriculteurs & Comptes' : 'Farmers & Accounts';
    }
    if (target.includes('prod')) {
      return isAr ? 'منتجات السوق' : isFr ? 'Produits du Marché' : 'Market Products';
    }
    return log?.targetEntity || log?.targetType || (isAr ? 'النظام المركزي' : isFr ? 'Système Central' : 'Central System');
  };

  const formatLogDetails = (log) => {
    const raw = log?.details || '';
    if (isAr) return raw;

    if (log?.action === 'PACK_SUBSCRIPTION_DELETE' || raw.includes('حذف طلب الباقة')) {
      const id = log?.targetId || raw.replace(/[^a-zA-Z0-9_-]/g, '').trim();
      return isFr
        ? `Suppression de la demande d'abonnement au pack ${id}`
        : `Deleted pack subscription request ${id}`;
    }

    if (log?.action === 'PACK_SUBSCRIPTION_UPDATE' || raw.includes('تحديث حالة طلب باقة')) {
      const matchPack = raw.match(/\[(.*?)\]/);
      const rawPack = matchPack ? matchPack[1] : (log?.targetId || '');
      const packName = getPackDisplayName({ packName: rawPack, packId: rawPack });
      const isApproved = raw.includes('approved');
      const isRejected = raw.includes('rejected');
      const statusLabel = isApproved
        ? (isFr ? 'Approuvé & Activé' : 'Approved & Active')
        : isRejected
        ? (isFr ? 'Refusé' : 'Rejected')
        : (isFr ? 'En cours' : 'Pending');

      const matchNotes = raw.match(/ملاحظات:\s*(.*)/);
      const notes = matchNotes ? matchNotes[1] : '';

      return isFr
        ? `Statut de la demande de pack [${packName}] mis à jour vers [${statusLabel}].${notes ? ` Notes : ${notes}` : ''}`
        : `Pack request [${packName}] status updated to [${statusLabel}].${notes ? ` Notes: ${notes}` : ''}`;
    }

    if (log?.action === 'APPROVE_STORE') {
      return isFr
        ? 'Approbation de la boutique et activation sur le marché avec badge vérifié.'
        : 'Store application approved and activated on marketplace with verified badge.';
    }
    if (log?.action === 'REJECT_STORE') {
      return isFr ? 'Demande de boutique refusée.' : 'Store application rejected.';
    }
    if (log?.action === 'SUSPEND_STORE') {
      return isFr ? 'Boutique suspendue temporairement.' : 'Store temporarily suspended.';
    }
    if (log?.action === 'RESTORE_STORE') {
      return isFr ? 'Boutique réactivée avec succès.' : 'Store reactivated successfully.';
    }

    return raw;
  };

  // Platform Data
  const [stats, setStats] = useState(null);
  const [chartsData, setChartsData] = useState(null);
  const [stores, setStores] = useState([]);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [banners, setBanners] = useState([]);
  const [sellerOrders, setSellerOrders] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [packSubscriptions, setPackSubscriptions] = useState([]);
  const [farmsSummary, setFarmsSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  // URL Tab Query Sync ('overview' | 'pack_requests' | 'users' | 'farms' | 'logs')
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTabParam = searchParams.get('tab');
  const activeTab = currentTabParam || 'overview';

  const handleTabChange = (key) => {
    if (key === 'overview') {
      setSearchParams({});
    } else {
      setSearchParams({ tab: key });
    }
  };

  // Interactive Region Selection for Land Monitoring
  const [selectedRegionId, setSelectedRegionId] = useState('souss');

  // Filters & Searches
  const [packSubFilter, setPackSubFilter] = useState('all'); // all, pending, approved, rejected
  const [packSubSearch, setPackSubSearch] = useState('');
  const [userSearchTerm, setUserSearchTerm] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState('all'); // all, active, suspended
  const [storeFilter, setStoreFilter] = useState('all'); // all, pending, approved, suspended
  const [storeSearchTerm, setStoreSearchTerm] = useState('');
  const [productFilter, setProductFilter] = useState('all');
  const [productSearchTerm, setProductSearchTerm] = useState('');

  // Action Notice Toast
  const [actionNotice, setActionNotice] = useState('');

  // Edit User Modal State
  const [editingUser, setEditingUser] = useState(null);
  const [editUserForm, setEditUserForm] = useState({
    fullName: '',
    phone: '',
    province: '',
    farmName: '',
    role: 'farmer',
  });

  // Rejection Modal for Pack Subscriptions
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectingSub, setRejectingSub] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const REJECT_PRESETS = useMemo(() => [
    {
      labelAr: 'عدم توفر التغطية التقنية الميدانية حالياً بالإقليم',
      labelFr: 'Zone hors couverture technique actuelle',
      labelEn: 'Area outside current field technical coverage',
    },
    {
      labelAr: 'تعذر التواصل الهاتفي لتأكيد موعد المعاينة والتركيب',
      labelFr: 'Impossible de joindre le client par téléphone',
      labelEn: 'Unable to reach farmer by phone to confirm visit',
    },
    {
      labelAr: 'المعطيات الطوبوغرافية أو مصدر مياه السقي غير مكتمل',
      labelFr: 'Données parcellaires ou source d\'eau incomplètes',
      labelEn: 'Field plot or water source specifications incomplete',
    },
    {
      labelAr: 'عدم تطابق نوع التربة أو المحصول مع مواصفات الروبوت',
      labelFr: 'Incompatibilité sol/culture avec le robot',
      labelEn: 'Soil/crop specifications not matching robot capabilities',
    },
  ], []);

  // Banner Modal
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

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const results = await Promise.allSettled([
        localDatabase.getPlatformStats(),
        localDatabase.getAdminAnalyticsCharts(),
        localDatabase.getStores(),
        localDatabase.getUsersWithDetails(),
        localDatabase.getStoreProducts(),
        localDatabase.getSponsoredBanners(),
        localDatabase.getSellerOrders(),
        localDatabase.getAuditLogs(),
        localDatabase.getPackSubscriptions(),
        localDatabase.getFarmsSummary(),
      ]);

      const [
        statsData,
        charts,
        storesList,
        usersList,
        prodsList,
        bannersList,
        sellerOrdersList,
        logsList,
        subsList,
        farmsData,
      ] = results;

      if (statsData.status === 'fulfilled' && statsData.value) setStats(statsData.value);
      if (charts.status === 'fulfilled' && charts.value) setChartsData(charts.value);
      if (storesList.status === 'fulfilled' && Array.isArray(storesList.value)) setStores(storesList.value);
      
      // Users with direct fallback
      if (usersList.status === 'fulfilled' && Array.isArray(usersList.value) && usersList.value.length > 0) {
        setUsers(usersList.value);
      } else {
        const directUsers = await localDatabase.getAllUsers();
        if (Array.isArray(directUsers) && directUsers.length > 0) {
          setUsers(
            directUsers.map((u) => ({
              id: u.id,
              email: u.email || 'user@saqya.ma',
              username: u.user_metadata?.username || (u.email ? u.email.split('@')[0] : 'farmer'),
              fullName: u.user_metadata?.full_name || (isAr ? 'فلاح سُقيا' : isFr ? 'Agriculteur SAQYA' : 'SAQYA Farmer'),
              phone: u.user_metadata?.phone || '0661234567',
              province: formatProvince(u.user_metadata?.province),
              farmName: u.user_metadata?.farm_name || (isAr ? 'ضيعة سُقيا' : isFr ? 'Exploitation SAQYA' : 'SAQYA Farm'),
              role: u.user_metadata?.role || 'farmer',
              accountStatus: u.user_metadata?.account_status || 'active',
            }))
          );
        }
      }

      if (prodsList.status === 'fulfilled' && Array.isArray(prodsList.value)) setProducts(prodsList.value);
      if (bannersList.status === 'fulfilled' && Array.isArray(bannersList.value)) setBanners(bannersList.value);
      if (sellerOrdersList.status === 'fulfilled' && Array.isArray(sellerOrdersList.value)) setSellerOrders(sellerOrdersList.value);
      if (logsList.status === 'fulfilled' && Array.isArray(logsList.value)) setAuditLogs(logsList.value);

      // Pack Subscriptions with live fallback
      if (subsList.status === 'fulfilled' && Array.isArray(subsList.value) && subsList.value.length > 0) {
        setPackSubscriptions(subsList.value);
      } else {
        const directSubs = storageService.getPackSubscriptions();
        if (Array.isArray(directSubs) && directSubs.length > 0) {
          setPackSubscriptions(directSubs);
        }
      }

      if (farmsData.status === 'fulfilled' && farmsData.value) setFarmsSummary(farmsData.value);
    } catch (err) {
      console.error('Failed loading admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Live Auto-Sync on Tab Change and Storage Events
  useEffect(() => {
    loadAdminData();
  }, [currentTabParam]);

  useEffect(() => {
    let syncing = false;
    const handleSync = async () => {
      if (syncing) return;
      syncing = true;
      try {
        await loadAdminData();
      } finally {
        syncing = false;
      }
    };

    window.addEventListener('saqya_pack_subscription_created', handleSync);
    window.addEventListener('storage', handleSync);

    return () => {
      window.removeEventListener('saqya_pack_subscription_created', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const handleCreateDemoPackOrder = async () => {
    const DEMO_FARMS = [
      { name: 'محمد أوعلي', farm: 'ضيعة أوعلي للحوامض والزيتون', phone: '0661987654', province: 'سوس ماسة (تارودانت)' },
      { name: 'عبد الرحيم الفيلالي', farm: 'مزرعة النخيل الهيدرولوجية', phone: '0662123456', province: 'درعة تافيلالت (الرشيدية)' },
      { name: 'فاطمة الزهراء الشاوي', farm: 'تعاونية الشاوية للحبوب الذكية', phone: '0663789012', province: 'الدار البيضاء سطات (الشاوية)' },
    ];
    const pick = DEMO_FARMS[Math.floor(Math.random() * DEMO_FARMS.length)];
    const newDemo = storageService.savePackSubscription({
      packId: 'pack_pro',
      packName: isAr ? 'الباقة الاحترافية — تقني ميداني' : isFr ? 'Pack Pro — Expert Terrain' : 'Pro Field Technician Pack',
      packTitle: isAr ? 'طلب تركيب عتاد الروبوت ومستشعرات الرطوبة' : isFr ? 'Installation matériel robot & capteurs' : 'Robot hardware & sensors installation',
      price: '7,900',
      billingCycle: 'oneTime',
      customerId: `usr_demo_${Date.now()}`,
      customerEmail: 'farmer.demo@saqya.ma',
      customerName: pick.name,
      farmName: pick.farm,
      phone: pick.phone,
      province: pick.province,
      notes: isAr ? 'أحتاج برمجة روبوت سُقيا وتركيب صمامات كهرومغناطيسية' : isFr ? 'Installation robot et capteurs' : 'Robot setup and irrigation valves',
      status: 'pending',
      date: new Date().toISOString(),
    });

    showToast(
      isAr
        ? `تم إنشاء طلب تجريبي جديد للفلاح (${pick.name}) بنجاح`
        : isFr
        ? `Nouvelle demande de démonstration créée (${pick.name})`
        : `New demo request created for (${pick.name})`,
      'success'
    );
    await loadAdminData();
  };

  const showNotice = (msg) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(''), 4500);
  };

  // --------------------------------------------------------------------------
  // PACK SUBSCRIPTION APPROVAL & CONTROL
  // --------------------------------------------------------------------------

  const pendingPackSubsCount = useMemo(() => {
    return packSubscriptions.filter(
      (s) => s.status === 'pending' || s.status === 'pending_confirmation' || !s.status
    ).length;
  }, [packSubscriptions]);

  const approvedPackSubsCount = useMemo(() => {
    return packSubscriptions.filter((s) => s.status === 'approved').length;
  }, [packSubscriptions]);

  const handleApprovePackSubscription = async (sub) => {
    try {
      // Instant optimistic UI update
      setPackSubscriptions((prev) =>
        prev.map((s) =>
          s.id === sub.id || String(s.id) === String(sub.id)
            ? { ...s, status: 'approved', approvedAt: new Date().toISOString() }
            : s
        )
      );

      await localDatabase.adminUpdatePackSubscription(
        sub.id,
        'approved',
        isAr ? 'تمت الموافقة والمصادقة الميدانية من طرف الإدارة' : isFr ? 'Approuvé par l\'administration' : 'Approved by administration'
      );
      
      // Dispatch notification specifically to the farmer
      try {
        if (typeof sendNotificationToUser === 'function') {
          const targetUserId = sub.customerId || sub.userId || sub.customerEmail;
          sendNotificationToUser(targetUserId, {
            category: 'pack',
            title: isAr
              ? `تهانينا! تمت المصادقة وتفعيل باقة ${sub.packName}`
              : isFr
              ? `Félicitations ! Votre pack ${sub.packName} est validé !`
              : `Congratulations! Your pack ${sub.packName} has been approved!`,
            message: isAr
              ? `وافقت إدارة سُقيا على طلبك. تم تفعيل باقة [${sub.packName}] لضيعتك (${sub.farmName || ''}) رسمياً.`
              : isFr
              ? `L'administration SAQYA a approuvé votre demande. Le pack [${sub.packName}] est maintenant actif pour votre exploitation.`
              : `SAQYA administration has approved your request. The pack [${sub.packName}] is now active for your farm.`,
            timestamp: new Date().toISOString(),
            link: '/plans',
          });
        }
      } catch (notifErr) {
        console.warn('Notification dispatch error:', notifErr);
      }

      showToast(
        isAr
          ? `تمت الموافقة وتفعيل ${sub.packName} للفلاح (${sub.customerName || ''}) بنجاح`
          : isFr
          ? `Pack ${sub.packName} approuvé et activé pour (${sub.customerName || ''})`
          : `Pack ${sub.packName} approved and activated for (${sub.customerName || ''})`,
        'success'
      );
      showNotice(
        isAr
          ? `تم اعتماد طلب (${sub.customerName || ''}) وتفعيل الباقة رسمياً.`
          : isFr
          ? `Demande de (${sub.customerName || ''}) validée et pack activé.`
          : `Order for (${sub.customerName || ''}) approved and pack activated.`
      );
      await loadAdminData();
    } catch (err) {
      console.error('Approve error:', err);
      showToast(err.message || (isAr ? 'حدث خطأ أثناء المصادقة على الباقة' : isFr ? 'Erreur lors de la validation' : 'Error approving pack'), 'error');
    }
  };

  const handleQuickReject = async (sub) => {
    const defaultReason = isAr
      ? 'لم يتم استيفاء شروط التركيب الميداني حالياً'
      : isFr
      ? 'Conditions de déploiement non remplies'
      : 'Deployment requirements not met';

    try {
      setPackSubscriptions((prev) =>
        prev.map((s) =>
          s.id === sub.id || String(s.id) === String(sub.id)
            ? { ...s, status: 'rejected', adminNotes: defaultReason }
            : s
        )
      );

      await localDatabase.adminUpdatePackSubscription(sub.id, 'rejected', defaultReason);

      try {
        if (typeof sendNotificationToUser === 'function') {
          const targetUserId = sub.customerId || sub.userId || sub.customerEmail;
          sendNotificationToUser(targetUserId, {
            category: 'pack',
            title: isAr
              ? `إشعار إداري حول طلب باقة ${sub.packName}`
              : isFr
              ? `Information sur votre demande de pack ${sub.packName}`
              : `Administrative update on pack ${sub.packName}`,
            message: isAr
              ? `نأسف، لم تتم الموافقة على طلبك للباقة حالياً. سبب الإدارة: [${defaultReason}].`
              : isFr
              ? `Votre demande n'a pas été retenue pour le moment. Motif : [${defaultReason}].`
              : `Your request was not approved at this time. Reason: [${defaultReason}].`,
            timestamp: new Date().toISOString(),
            link: '/plans',
          });
        }
      } catch (e) {}

      showToast(isAr ? 'تم رفض الطلب بنجاح' : isFr ? 'Demande refusée' : 'Request rejected', 'info');
      showNotice(isAr ? 'تم توثيق الرفض وإشعار الفلاح بالسبب.' : isFr ? 'Rejet consigné et client notifié.' : 'Rejection recorded and farmer notified.');
      await loadAdminData();
    } catch (err) {
      console.error('Quick reject error:', err);
      showToast(err.message || (isAr ? 'حدث خطأ أثناء تسجيل الرفض' : isFr ? 'Erreur lors du rejet' : 'Error rejecting request'), 'error');
    }
  };

  const handleRejectPackSubscription = (sub) => {
    setRejectingSub(sub);
    setRejectReason(
      isAr
        ? 'عدم توفر التغطية التقنية الميدانية حالياً بالإقليم'
        : isFr
        ? 'Zone hors couverture technique actuelle'
        : 'Area outside current field technical coverage'
    );
    setRejectModalOpen(true);
  };

  const handleConfirmReject = async () => {
    if (!rejectingSub) return;
    const finalReason =
      rejectReason.trim() ||
      (isAr ? 'لم يتم استيفاء شروط التركيب الميداني' : isFr ? 'Conditions de déploiement non remplies' : 'Deployment requirements not met');

    try {
      // Instant optimistic UI update
      setPackSubscriptions((prev) =>
        prev.map((s) =>
          s.id === rejectingSub.id || String(s.id) === String(rejectingSub.id)
            ? { ...s, status: 'rejected', adminNotes: finalReason }
            : s
        )
      );

      await localDatabase.adminUpdatePackSubscription(rejectingSub.id, 'rejected', finalReason);

      // Dispatch notification specifically to the farmer with rejection reason
      try {
        if (typeof sendNotificationToUser === 'function') {
          const targetUserId = rejectingSub.customerId || rejectingSub.userId || rejectingSub.customerEmail;
          sendNotificationToUser(targetUserId, {
            category: 'pack',
            title: isAr
              ? `إشعار إداري حول طلب باقة ${rejectingSub.packName}`
              : isFr
              ? `Information sur votre demande de pack ${rejectingSub.packName}`
              : `Administrative update on pack ${rejectingSub.packName}`,
            message: isAr
              ? `نأسف، لم تتم الموافقة على طلبك للباقة حالياً. سبب الإدارة: [${finalReason}]. يمكنك تعديل المعطيات وإعادة تقديم الطلب من صفحة الباقات.`
              : isFr
              ? `Votre demande n'a pas été retenue pour le moment. Motif : [${finalReason}]. Vous pouvez soumettre une nouvelle demande.`
              : `Your pack request was not approved at this time. Reason: [${finalReason}]. You can review and resubmit from the plans page.`,
            timestamp: new Date().toISOString(),
            link: '/plans',
          });
        }
      } catch (notifErr) {
        console.warn('Could not dispatch user notification:', notifErr);
      }

      showToast(isAr ? 'تم رفض الطلب وإرسال سبب الرفض للفلاح في إشعاراته بنجاح' : isFr ? 'Demande refusée et motif envoyé au client' : 'Request rejected and reason sent to farmer', 'info');
      showNotice(isAr ? 'تم توثيق الرفض وإشعار الفلاح بالسبب.' : isFr ? 'Rejet consigné et client notifié.' : 'Rejection recorded and farmer notified.');
      setRejectModalOpen(false);
      setRejectingSub(null);
      setRejectReason('');
      await loadAdminData();
    } catch (err) {
      console.error('Reject error:', err);
      showToast(err.message || (isAr ? 'حدث خطأ أثناء تسجيل الرفض' : isFr ? 'Erreur lors du rejet' : 'Error recording rejection'), 'error');
    }
  };

  const handleDeletePackSubscription = async (subId) => {
    if (window.confirm(isAr ? 'هل أنت متأكد من حذف هذا السجل نهائياً؟' : isFr ? 'Confirmer la suppression de cette demande ?' : 'Are you sure you want to delete this record?')) {
      try {
        await localDatabase.adminDeletePackSubscription(subId);
        showToast(isAr ? 'تم حذف سجل الطلب بنجاح' : isFr ? 'Demande supprimée avec succès' : 'Order record deleted successfully', 'info');
        showNotice(isAr ? 'تم حذف سجل طلب الباقة بنجاح.' : isFr ? 'Demande de pack supprimée.' : 'Pack request record deleted.');
        await loadAdminData();
      } catch (err) {
        alert(err.message || (isAr ? 'حدث خطأ أثناء حذف السجل' : isFr ? 'Erreur lors de la suppression' : 'Error deleting record'));
      }
    }
  };

  // --------------------------------------------------------------------------
  // USER (FARMER) MANAGEMENT: EDIT, SUSPEND, DELETE
  // --------------------------------------------------------------------------

  const handleOpenEditUser = (u) => {
    setEditingUser(u);
    setEditUserForm({
      fullName: u.fullName || '',
      phone: u.phone !== '—' ? u.phone : '',
      province: u.province || '',
      farmName: u.farmName || '',
      role: u.role || 'farmer',
    });
  };

  const handleSaveEditUser = async (e) => {
    e.preventDefault();
    if (!editingUser) return;

    try {
      await localDatabase.adminUpdateUser(editingUser.id, {
        full_name: editUserForm.fullName.trim(),
        phone: editUserForm.phone.trim(),
        province: editUserForm.province.trim(),
        farm_name: editUserForm.farmName.trim(),
        role: editUserForm.role,
      });

      showToast(
        isAr
          ? `تم تعديل بيانات المستخدم (${editUserForm.fullName}) بنجاح`
          : isFr
          ? `Données de l'utilisateur (${editUserForm.fullName}) mises à jour avec succès`
          : `User (${editUserForm.fullName}) updated successfully`,
        'success'
      );
      showNotice(
        isAr
          ? 'تم حفظ تعديلات المستخدم.'
          : isFr
          ? 'Modifications de l\'utilisateur enregistrées.'
          : 'User changes saved successfully.'
      );
      setEditingUser(null);
      await loadAdminData();
    } catch (err) {
      alert(err.message || (isAr ? 'فشل حفظ التعديلات' : isFr ? 'Échec de la sauvegarde' : 'Failed to save changes'));
    }
  };

  const handleDeleteUser = async (u) => {
    if (u.role === 'admin' || u.email === 'admin@saqya.ma') {
      alert(isAr ? 'لا يمكن حذف الحساب الإداري الرئيسي للمنصة.' : isFr ? 'Impossible de supprimer le compte administrateur principal.' : 'Cannot delete primary platform administrator account.');
      return;
    }

    const conf = window.confirm(
      isAr
        ? `تحذير أمني: هل أنت متأكد من الحذف النهائي لحساب الفلاح (${u.fullName})؟\nسيتم حذف حسابه وكافة معطيات ضيعته بشكل لا رجعة فيه.`
        : isFr
        ? `Avertissement de sécurité : Êtes-vous sûr de supprimer définitivement le compte de (${u.fullName}) ?`
        : `Security warning: Are you sure you want to permanently delete the account of (${u.fullName})?`
    );
    if (conf) {
      await localDatabase.adminDeleteUser(u.id);
      showToast(
        isAr
          ? `تم حذف حساب المستخدم (${u.fullName}) نهائياً من النظام.`
          : isFr
          ? `Compte de (${u.fullName}) supprimé définitivement.`
          : `User account (${u.fullName}) deleted permanently.`,
        'warning'
      );
      showNotice(
        isAr
          ? `تم حذف المستخدم (${u.fullName}) بنجاح.`
          : isFr
          ? `Utilisateur (${u.fullName}) supprimé avec succès.`
          : `User (${u.fullName}) deleted successfully.`
      );
      await loadAdminData();
    }
  };

  const handleToggleUserStatus = async (user) => {
    const isSuspended = user.accountStatus === 'suspended';
    if (isSuspended) {
      await localDatabase.adminSetUserStatus(user.id, 'active');
      showNotice(
        isAr
          ? `تمت إعادة تنشيط حساب الفلاح (${user.fullName}) بنجاح.`
          : isFr
          ? `Compte de (${user.fullName}) réactivé.`
          : `Account of (${user.fullName}) reactivated.`
      );
    } else {
      const promptText = isAr
        ? `سبب تجميد حساب (${user.fullName}):`
        : isFr
        ? `Motif de suspension du compte (${user.fullName}) :`
        : `Suspension reason for (${user.fullName}):`;
      const defaultReason = isAr
        ? 'مخالفة سياسة المنصة والتعامل الفلاحي'
        : isFr
        ? 'Non-respect des conditions d\'utilisation'
        : 'Platform policy violation';
      const reason = window.prompt(promptText, defaultReason);
      if (reason !== null) {
        await localDatabase.adminSetUserStatus(user.id, 'suspended', reason);
        showNotice(
          isAr
            ? `تم تجميد حساب (${user.fullName}) وحظر تسجيل الدخول.`
            : isFr
            ? `Compte (${user.fullName}) suspendu.`
            : `Account (${user.fullName}) suspended.`
        );
      }
    }
    await loadAdminData();
  };

  // --------------------------------------------------------------------------
  // STORE & PACK ASSIGNMENT ACTIONS
  // --------------------------------------------------------------------------

  const handleAssignPack = async (storeId, newPackId) => {
    await localDatabase.adminSetStorePack(storeId, newPackId);
    const pack = getSellerPack(newPackId);
    showNotice(
      isAr
        ? `تمت ترقية المتجر بنجاح إلى (${pack?.nameAr || newPackId})`
        : isFr
        ? `Boutique mise à niveau vers (${pack?.nameFr || pack?.nameAr || newPackId})`
        : `Store upgraded to (${pack?.nameEn || pack?.nameAr || newPackId})`
    );
    await loadAdminData();
  };

  const handleApproveStore = async (storeId) => {
    await localDatabase.approveStore(storeId);
    showNotice(
      isAr
        ? 'تمت الموافقة على المتجر وتفعيله بالسوق'
        : isFr
        ? 'Boutique approuvée et activée sur le marché'
        : 'Store approved and activated on marketplace'
    );
    await loadAdminData();
  };

  const handleRejectStore = async (storeId) => {
    const promptText = isAr
      ? 'سبب رفض طلب المتجر (اختياري، سيصل إلى التاجر):'
      : isFr
      ? 'Motif de refus de la boutique (optionnel) :'
      : 'Store rejection reason (optional):';
    const defaultReason = isAr
      ? 'عدم استيفاء شروط التسجيل'
      : isFr
      ? 'Conditions non remplies'
      : 'Registration requirements not met';
    const reason = window.prompt(promptText, defaultReason);
    if (reason !== null) {
      await localDatabase.rejectStore(storeId, reason);
      showNotice(
        isAr
          ? 'تم رفض طلب المتجر وتوثيق السبب في السجل الرقابي.'
          : isFr
          ? 'Demande de boutique refusée et motif enregistré.'
          : 'Store request rejected and reason logged.'
      );
      await loadAdminData();
    }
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
        ? (isAr
            ? `تم منح شارة التوثيق VIP للمتجر [${store.storeName}]`
            : isFr
            ? `Badge VIP attribué à la boutique [${store.storeName}]`
            : `VIP badge granted to store [${store.storeName}]`)
        : (isAr
            ? `تم إلغاء شارة التوثيق عن [${store.storeName}]`
            : isFr
            ? `Badge VIP retiré de la boutique [${store.storeName}]`
            : `VIP badge removed from store [${store.storeName}]`)
    );
    await loadAdminData();
  };

  // Export Users CSV
  const handleExportUsersCSV = async () => {
    const csvData = await localDatabase.exportUsersCSV();
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `saqya_farmers_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showNotice(
      isAr
        ? 'تم تصدير قاعدة بيانات الفلاحين بنجاح'
        : isFr
        ? 'Base de données exportée avec succès'
        : 'Farmers database exported successfully'
    );
  };

  // Filtered Lists
  const filteredPackSubs = useMemo(() => {
    return packSubscriptions.filter((s) => {
      const status = s.status || 'pending';
      if (packSubFilter === 'pending' && status !== 'pending' && status !== 'pending_confirmation') return false;
      if (packSubFilter === 'approved' && status !== 'approved') return false;
      if (packSubFilter === 'rejected' && status !== 'rejected') return false;
      if (packSubSearch.trim()) {
        const q = packSubSearch.toLowerCase();
        return (
          s.customerName?.toLowerCase().includes(q) ||
          s.farmName?.toLowerCase().includes(q) ||
          s.phone?.toLowerCase().includes(q) ||
          s.packName?.toLowerCase().includes(q) ||
          s.province?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [packSubscriptions, packSubFilter, packSubSearch]);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (userStatusFilter === 'active' && u.accountStatus === 'suspended') return false;
      if (userStatusFilter === 'suspended' && u.accountStatus !== 'suspended') return false;
      if (userSearchTerm.trim()) {
        const q = userSearchTerm.toLowerCase();
        return (
          u.fullName?.toLowerCase().includes(q) ||
          u.email?.toLowerCase().includes(q) ||
          u.phone?.toLowerCase().includes(q) ||
          u.province?.toLowerCase().includes(q) ||
          u.username?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [users, userStatusFilter, userSearchTerm]);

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

  return (
    <div className="admin-page" dir={isAr ? 'rtl' : 'ltr'}>
      {/* 1. Sleek Minimal Header Bar */}
      <div className="admin-header-row">
        <div className="admin-brand-wrap">
          <div className="admin-badge-icon" style={{ background: 'transparent', border: 'none', padding: 0, width: 'auto', height: 'auto' }}>
            <AdminBadge3DIcon size={52} />
          </div>
          <div>
            <h1 className="admin-title">{t('admin.title', 'SAQYA ADMIN')}</h1>
            <p className="admin-subtitle">
              {t('admin.subtitleFarm', 'لوحة التحكم الفلاحية المركزية وإدارة المنظومة')}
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

      {/* 2. Four 3D Tactile KPI Cards for Farm IoT Ecosystem */}
      <div className="admin-kpi-grid">
        {/* KPI 1: Registered Farmers / Users */}
        <div className="admin-kpi-card users" onClick={() => handleTabChange('users')} style={{ cursor: 'pointer' }}>
          <div className="admin-kpi-3d-wrap">
            <Users3DIcon size={48} />
          </div>
          <div className="admin-kpi-info">
            <span className="admin-kpi-label">{t('admin.kpiTotalFarmers', 'إجمالي الفلاحين والمسجلين')}</span>
            <span className="admin-kpi-value">{users.length}</span>
            <span className="admin-kpi-sub">
              {users.filter((u) => u.accountStatus !== 'suspended').length} {t('admin.active', 'نشط')} • {users.filter((u) => u.accountStatus === 'suspended').length} {t('admin.suspended', 'مجمد')}
            </span>
          </div>
        </div>

        {/* KPI 2: Pending Pack Requests (Highlighted) */}
        <div className="admin-kpi-card pending-card" onClick={() => handleTabChange('pack_requests')} style={{ cursor: 'pointer' }}>
          <div className="admin-kpi-3d-wrap">
            <PendingClock3DIcon size={48} />
          </div>
          <div className="admin-kpi-info">
            <span className="admin-kpi-label">{t('admin.kpiPendingPacks', 'طلبات الباقات قيد الانتظار')}</span>
            <span className="admin-kpi-value text-amber">{pendingPackSubsCount}</span>
            <span className="admin-kpi-sub">{t('admin.pendingNotice', 'تتطلب تدقيق ومصادقة الإدارة')}</span>
          </div>
        </div>

        {/* KPI 3: Approved Subscriptions */}
        <div className="admin-kpi-card approved-card" onClick={() => handleTabChange('pack_requests')} style={{ cursor: 'pointer' }}>
          <div className="admin-kpi-3d-wrap">
            <ApprovedShield3DIcon size={48} />
          </div>
          <div className="admin-kpi-info">
            <span className="admin-kpi-label">{t('admin.kpiApprovedPacks', 'الاشتراكات الفلاحية المعتمدة')}</span>
            <span className="admin-kpi-value text-emerald">{approvedPackSubsCount}</span>
            <span className="admin-kpi-sub">{t('admin.approvedNotice', 'باقات مفعلة ميدانياً للضيعات')}</span>
          </div>
        </div>

        {/* KPI 4: Verified Land Area */}
        <div className="admin-kpi-card" onClick={() => handleTabChange('farms')} style={{ cursor: 'pointer' }}>
          <div className="admin-kpi-3d-wrap">
            <LandArea3DIcon size={48} />
          </div>
          <div className="admin-kpi-info">
            <span className="admin-kpi-label">{t('admin.kpiMonitoredArea', 'المساحة الفلاحية المرصودة')}</span>
            <span className="admin-kpi-value text-emerald">
              {farmsSummary?.totalAreaHa || 1059}{' '}
              <span className="admin-unit">{t('admin.hectare', 'هكتار')}</span>
            </span>
            <span className="admin-kpi-sub">
              {farmsSummary?.totalIotUnits || 162} {t('admin.iotSensorsLabel', 'مستشعر رطوبة متصل بالمغرب')}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Primary Admin Tabs Navigation (Clean, No (0) Clutter) */}
      <div className="admin-tabs-row" role="tablist">
        {/* TAB 0: Overview */}
        <button
          type="button"
          className={`admin-tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => handleTabChange('overview')}
        >
          <ShieldAlert size={18} />
          <span>{t('admin.navFarmOverview', 'لوحة التحكم الفلاحية')}</span>
        </button>

        {/* TAB 1: Pack Requests */}
        <button
          type="button"
          className={`admin-tab-btn ${activeTab === 'pack_requests' ? 'active' : ''}`}
          onClick={() => handleTabChange('pack_requests')}
        >
          <Sparkles size={18} />
          <span>{t('admin.navPackRequests', 'طلبات الباقات والمصادقة')}</span>
          {pendingPackSubsCount > 0 && (
            <span className="admin-pending-counter">{pendingPackSubsCount} {t('admin.newBadge', 'جديد')}</span>
          )}
        </button>

        {/* TAB 2: Users & Farmers */}
        <button
          type="button"
          className={`admin-tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => handleTabChange('users')}
        >
          <Users size={18} />
          <span>{t('admin.navUsers', 'قاعدة بيانات الفلاحين')}</span>
        </button>

        {/* TAB 3: Farms & Land Telemetry */}
        <button
          type="button"
          className={`admin-tab-btn ${activeTab === 'farms' ? 'active' : ''}`}
          onClick={() => handleTabChange('farms')}
        >
          <MapPin size={18} />
          <span>{t('admin.navFarms', 'مراقبة الضيعات والأراضي')}</span>
        </button>

        {/* TAB 4: Audit Logs */}
        <button
          type="button"
          className={`admin-tab-btn ${activeTab === 'logs' ? 'active' : ''}`}
          onClick={() => handleTabChange('logs')}
        >
          <History size={18} />
          <span>{t('admin.navLogs', 'سجل العمليات والرقابة')}</span>
        </button>
      </div>

      {/* ==================================================================== */}
      {/* TAB 0: OVERVIEW (لوحة التحكم الفلاحية المركزية)                       */}
      {/* ==================================================================== */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          {/* Quick Pending Approvals Card */}
          <div className="admin-section-box">
            <div className="admin-section-header-row">
              <div>
                <h2 className="admin-sec-title">{t('admin.quickPendingTitle', 'الطلبات الفلاحية قيد الانتظار والمصادقة')}</h2>
                <p className="admin-sec-subtitle">{t('admin.quickPendingSubtitle', 'مراجعة وتفعيل باقات العتاد والروبوت لضيعات الفلاحين')}</p>
              </div>
              <button
                type="button"
                className="admin-tab-btn active"
                style={{ borderRadius: 8, padding: '6px 14px', fontSize: '0.85rem' }}
                onClick={() => handleTabChange('pack_requests')}
              >
                <span>{t('admin.viewAllRequests', 'عرض كافة الطلبات ←')}</span>
              </button>
            </div>

            {packSubscriptions.filter((s) => s.status === 'pending' || s.status === 'pending_confirmation' || !s.status).length === 0 ? (
              <div className="admin-empty-state" style={{ padding: '24px' }}>
                <CheckCircle2 size={36} color="#10B981" />
                <h3 style={{ marginTop: 8, fontSize: '1.05rem' }}>{t('admin.allProcessedTitle', 'كافة طلبات الباقات تمت معالجتها بنجاح')}</h3>
                <p style={{ margin: 0, fontSize: '0.88rem' }}>{t('admin.allProcessedDesc', 'لا توجد طلبات معلقة حالياً في قائمة الانتظار.')}</p>
              </div>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>{t('admin.colFarmerFarm', 'الفلاح والضيعة')}</th>
                      <th>{t('admin.colRequestedPack', 'الباقة المطلوبة')}</th>
                      <th>{t('admin.colPrice', 'المبلغ')}</th>
                      <th>{t('admin.colPhoneRegion', 'الهاتف')}</th>
                      <th>{t('admin.province', 'الإقليم')}</th>
                      <th>{t('admin.quickApproval', 'المصادقة السريعة')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {packSubscriptions
                      .filter((s) => s.status === 'pending' || s.status === 'pending_confirmation' || !s.status)
                      .slice(0, 5)
                      .map((sub) => {
                        const rawContact = String(sub.phone || '').trim();
                        const isEmailOnly = rawContact.includes('@');
                        const phoneDigits = rawContact.replace(/\D/g, '');
                        const hasValidPhone = !isEmailOnly && phoneDigits.length >= 8;
                        const cleanWa = phoneDigits.replace(/^0/, '');
                        const displayEmail = isEmailOnly ? rawContact : sub.customerEmail;

                        return (
                          <tr key={sub.id} className="row-highlight-pending">
                            <td>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', minWidth: '130px' }}>
                                <strong style={{ fontSize: '0.9rem', whiteSpace: 'nowrap' }}>{formatFarmerName(sub.customerName) || t('admin.saqyaFarmer', 'فلاح سُقيا')}</strong>
                                {sub.farmName && (
                                  <span style={{ fontSize: '0.78rem', color: '#059669', display: 'inline-flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap' }}>
                                    <Tractor size={12} />
                                    <span>{formatFarmName(sub.farmName)}</span>
                                  </span>
                                )}
                              </div>
                            </td>
                            <td>
                              <strong className="sub-pack-title" style={{ fontSize: '0.88rem' }}>
                                {getPackDisplayName(sub)}
                              </strong>
                            </td>
                            <td>
                              <strong style={{ fontSize: '0.9rem' }}>
                                {sub.price} {isAr ? t('admin.currencyMad', 'درهم') : 'MAD'}
                              </strong>
                            </td>
                            <td>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', minWidth: '150px' }}>
                                {hasValidPhone && (
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'nowrap' }}>
                                    <span dir="ltr" style={{ fontWeight: 600, fontSize: '0.84rem', whiteSpace: 'nowrap' }}>
                                      {rawContact}
                                    </span>
                                    <a
                                      href={`https://wa.me/212${cleanWa}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '3px',
                                        background: '#25D366',
                                        color: '#FFFFFF',
                                        padding: '2px 6px',
                                        borderRadius: '5px',
                                        fontSize: '0.7rem',
                                        fontWeight: 700,
                                        textDecoration: 'none',
                                        whiteSpace: 'nowrap',
                                      }}
                                      title="WhatsApp"
                                    >
                                      <MessageCircle size={10} />
                                      <span>WhatsApp</span>
                                    </a>
                                  </div>
                                )}
                                {displayEmail && (
                                  <span style={{ fontSize: '0.76rem', color: '#64748B', display: 'inline-flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap' }}>
                                    <Mail size={11} color="#059669" />
                                    <span dir="ltr">{displayEmail}</span>
                                  </span>
                                )}
                                {!hasValidPhone && !displayEmail && (
                                  <span style={{ fontSize: '0.8rem', color: '#94A3B8' }}>—</span>
                                )}
                              </div>
                            </td>
                            <td>
                              <span className="sub-province-badge" style={{ fontSize: '0.78rem' }}>
                                {formatProvince(sub.province)}
                              </span>
                            </td>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap' }}>
                                <button
                                  type="button"
                                  className="btn-approve-sub"
                                  style={{ padding: '5px 10px', fontSize: '0.8rem' }}
                                  onClick={() => handleApprovePackSubscription(sub)}
                                >
                                  <Check size={13} />
                                  <span>{isAr ? 'قبول وتفعيل' : isFr ? 'Approuver' : 'Approve'}</span>
                                </button>
                                <button
                                  type="button"
                                  className="btn-reject-sub"
                                  style={{ padding: '5px 10px', fontSize: '0.8rem' }}
                                  onClick={() => handleRejectPackSubscription(sub)}
                                >
                                  <XCircle size={13} />
                                  <span>{isAr ? 'رفض' : isFr ? 'Refuser' : 'Reject'}</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Morocco Regional Coverage Quick Grid */}
          <div className="admin-section-box">
            <div className="admin-section-header-row">
              <div>
                <h2 className="admin-sec-title">{t('admin.regionalCoverageTitle', 'التغطية الميدانية للضيعات ومستشعرات IoT بالمغرب')}</h2>
                <p className="admin-sec-subtitle">{t('admin.regionalCoverageSubtitle', 'توزيع الأراضي الفلاحية المرصودة حسب أقاليم وجهات المملكة')}</p>
              </div>
              <button
                type="button"
                className="admin-tab-btn active"
                style={{ borderRadius: 8, padding: '6px 14px', fontSize: '0.85rem' }}
                onClick={() => handleTabChange('farms')}
              >
                <span>{t('admin.viewFarmsMap', 'استعراض خريطة الأراضي ←')}</span>
              </button>
            </div>

            <div className="overview-regions-grid">
              {(farmsSummary?.regions || []).map((reg) => (
                <div
                  key={reg.id}
                  className="overview-region-card"
                  onClick={() => {
                    setSelectedRegionId(reg.id);
                    handleTabChange('farms');
                  }}
                >
                  <div className="overview-region-header">
                    <span className="overview-region-title">{getRegionShort(reg)}</span>
                    <span className="moisture-pill optimal">{reg.soilHealth} {t('admin.moisture', 'رطوبة')}</span>
                  </div>
                  <div className="overview-region-stats-row">
                    <span>{t('admin.areaLabel', 'المساحة:')} <strong>{reg.areaHa} {t('admin.hectare', 'هكتار')}</strong></span>
                    <span>{t('admin.farmsCountLabel', 'الضيعات:')} <strong>{reg.farmsCount}</strong></span>
                    <span>{t('admin.iotConnectedLabel', 'IoT:')} <strong>{reg.iotConnected}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 1: PACK SUBSCRIPTIONS & APPROVAL CONTROL                         */}
      {/* ==================================================================== */}
      {activeTab === 'pack_requests' && (
        <div className="admin-section-box">
          <div className="admin-section-header-row">
            <div>
              <h2 className="admin-sec-title">{t('admin.packRequestsTitle', 'طلبات باقات سُقيا والمصادقة الإدارية')}</h2>
              <p className="admin-sec-subtitle">{t('admin.packRequestsSubtitle', 'مراجعة طلبات الاشتراكات واعتماد تركيب العتاد والروبوت')}</p>
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <button
                type="button"
                className="admin-tab-btn active"
                style={{ borderRadius: 8, padding: '6px 12px', fontSize: '0.84rem' }}
                onClick={() => {
                  loadAdminData();
                  showNotice(isAr ? 'تم تحديث سجلات الطلبات بنجاح' : isFr ? 'Données actualisées' : 'Order records updated successfully');
                }}
                title={isAr ? 'تحديث السجلات المباشرة' : isFr ? 'Actualiser les données' : 'Refresh live records'}
              >
                <RotateCcw size={14} />
                <span>{isAr ? 'تحديث' : isFr ? 'Actualiser' : 'Refresh'}</span>
              </button>
              <button
                type="button"
                className="admin-tab-btn"
                style={{ borderRadius: 8, padding: '6px 12px', fontSize: '0.84rem', background: '#10B981', color: '#fff', border: 'none' }}
                onClick={handleCreateDemoPackOrder}
                title={isAr ? 'إنشاء طلب تجريبي فوري لاختبار القبول والرفض' : isFr ? 'Créer une commande test' : 'Create demo order'}
              >
                <Plus size={14} />
                <span>{isAr ? '+ تجربة طلب فلاح' : isFr ? '+ Demande Test' : '+ Demo Order'}</span>
              </button>
            </div>
          </div>

          <div className="admin-data-actions-bar">
            <div className="admin-search-wrap">
              <Search size={18} />
              <input
                type="text"
                placeholder={t('admin.searchPacksPlaceholder', 'ابحث باسم الفلاح، اسم الضيعة، الهاتف، أو الباقة...')}
                value={packSubSearch}
                onChange={(e) => setPackSubSearch(e.target.value)}
              />
            </div>

            <div className="admin-filter-pills">
              <button
                type="button"
                className={`filter-pill ${packSubFilter === 'all' ? 'active' : ''}`}
                onClick={() => setPackSubFilter('all')}
              >
                {t('admin.filterAll', 'الكل')}
              </button>
              <button
                type="button"
                className={`filter-pill pending ${packSubFilter === 'pending' ? 'active' : ''}`}
                onClick={() => setPackSubFilter('pending')}
              >
                {t('admin.filterPending', 'في الانتظار')}
              </button>
              <button
                type="button"
                className={`filter-pill approved ${packSubFilter === 'approved' ? 'active' : ''}`}
                onClick={() => setPackSubFilter('approved')}
              >
                {t('admin.filterApproved', 'المقبولة والمفعلة')}
              </button>
              <button
                type="button"
                className={`filter-pill rejected ${packSubFilter === 'rejected' ? 'active' : ''}`}
                onClick={() => setPackSubFilter('rejected')}
              >
                {t('admin.filterRejected', 'المرفوضة')}
              </button>
            </div>
          </div>

          {filteredPackSubs.length === 0 ? (
            <div className="admin-empty-state">
              <Sparkles size={44} color="#94A3B8" />
              <h3>{t('admin.emptyPacksTitle', 'لا توجد طلبات باقات مطابقة')}</h3>
              <p>{t('admin.emptyPacksDesc', 'عندما يقوم أي فلاح بطلب باقة من صفحة الباقات والاشتراكات، سيظهر طلبه هنا فوراً للمراجعة والمصادقة.')}</p>
              <div style={{ marginTop: '14px', display: 'flex', gap: '10px', justifyContent: 'center' }}>
                <button
                  type="button"
                  className="admin-tab-btn active"
                  style={{ borderRadius: 8, padding: '7px 14px', fontSize: '0.86rem' }}
                  onClick={() => {
                    loadAdminData();
                    showNotice(isAr ? 'تم تحديث السجلات' : isFr ? 'Données actualisées' : 'Records updated');
                  }}
                >
                  <RotateCcw size={14} style={{ display: 'inline', marginInlineEnd: 6 }} />
                  <span>{isAr ? 'إعادة تحميل السجلات' : isFr ? 'Recharger' : 'Reload'}</span>
                </button>
                <button
                  type="button"
                  className="admin-tab-btn"
                  style={{ borderRadius: 8, padding: '7px 14px', fontSize: '0.86rem', background: '#10B981', color: '#fff', border: 'none' }}
                  onClick={handleCreateDemoPackOrder}
                >
                  <Plus size={14} style={{ display: 'inline', marginInlineEnd: 6 }} />
                  <span>{isAr ? '+ إنشاء طلب تجريبي فوري' : isFr ? '+ Créer un test' : '+ Create Demo Order'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>{t('admin.colFarmerFarm', 'الفلاح والضيعة')}</th>
                    <th>{t('admin.colRequestedPack', 'الباقة المطلوبة')}</th>
                    <th>{t('admin.colPrice', 'نوع الأداء والمبلغ')}</th>
                    <th>{isAr ? 'الهاتف والتواصل' : 'Contact & WhatsApp'}</th>
                    <th>{t('admin.province', 'الإقليم / المنطقة')}</th>
                    <th>{t('admin.colRequestDate', 'تاريخ الطلب')}</th>
                    <th>{t('admin.colStatus', 'الحالة')}</th>
                    <th>{t('admin.colActions', 'المصادقة والإجراءات')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPackSubs.map((sub) => {
                    const status = sub.status || 'pending';
                    const isPending = status === 'pending' || status === 'pending_confirmation';
                    const isApproved = status === 'approved';

                    // Clean phone and WhatsApp resolution
                    const rawContact = String(sub.phone || '').trim();
                    const isEmailOnly = rawContact.includes('@');
                    const phoneDigits = rawContact.replace(/\D/g, '');
                    const hasValidPhone = !isEmailOnly && phoneDigits.length >= 8;
                    const cleanWa = phoneDigits.replace(/^0/, '');
                    const displayEmail = isEmailOnly ? rawContact : sub.customerEmail;

                    return (
                      <tr key={sub.id} className={isPending ? 'row-highlight-pending' : ''}>
                        {/* 1. Farmer & Farm Column */}
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '140px' }}>
                            <strong style={{ fontSize: '0.92rem', color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                              {formatFarmerName(sub.customerName) || t('admin.saqyaFarmer', 'فلاح سُقيا')}
                            </strong>
                            {sub.farmName && (
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  fontSize: '0.78rem',
                                  color: '#059669',
                                  background: 'rgba(5, 150, 105, 0.08)',
                                  padding: '2px 7px',
                                  borderRadius: '5px',
                                  width: 'fit-content',
                                  fontWeight: 600,
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                <Tractor size={12} />
                                <span>{formatFarmName(sub.farmName)}</span>
                              </span>
                            )}
                          </div>
                        </td>

                        {/* 2. Requested Pack Column */}
                        <td>
                          <div className="sub-pack-info-cell" style={{ display: 'flex', flexDirection: 'column', gap: '3px', minWidth: '150px' }}>
                            <strong className="sub-pack-title" style={{ fontSize: '0.9rem' }}>
                              {getPackDisplayName(sub)}
                            </strong>
                            {sub.notes && (
                              <small className="sub-notes" style={{ color: '#64748B', fontSize: '0.76rem' }}>
                                {t('admin.noteLabel', 'ملاحظة:')} {sub.notes}
                              </small>
                            )}
                            {status === 'rejected' && sub.adminNotes && (
                              <small
                                className="sub-notes"
                                style={{
                                  display: 'block',
                                  marginTop: '3px',
                                  color: '#DC2626',
                                  fontWeight: 600,
                                  fontSize: '0.78rem',
                                }}
                              >
                                {t('admin.rejectionReasonNotice', 'سبب الرفض:')} {sub.adminNotes}
                              </small>
                            )}
                          </div>
                        </td>

                        {/* 3. Price & Billing Cycle */}
                        <td>
                          <div className="sub-price-col" style={{ display: 'flex', flexDirection: 'column', gap: '3px', minWidth: '95px' }}>
                            <strong style={{ fontSize: '0.92rem' }}>
                              {sub.price} {isAr ? t('admin.currencyMad', 'درهم') : 'MAD'}
                            </strong>
                            <span className="sub-cycle-tag" style={{ fontSize: '0.74rem' }}>
                              {sub.billingCycle === 'oneTime'
                                ? isAr ? 'شراء العتاد' : isFr ? 'Achat Matériel' : 'Hardware Purchase'
                                : isAr ? 'اشتراك سنوي' : isFr ? 'Abonnement Annuel' : 'Annual Subscription'}
                            </span>
                          </div>
                        </td>

                        {/* 4. Phone & Contact Column (Clean, side-by-side WhatsApp) */}
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '160px' }}>
                            {hasValidPhone && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'nowrap' }}>
                                <span dir="ltr" style={{ fontWeight: 600, fontSize: '0.86rem', whiteSpace: 'nowrap' }}>
                                  {rawContact}
                                </span>
                                <a
                                  href={`https://wa.me/212${cleanWa}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '3px',
                                    background: '#25D366',
                                    color: '#FFFFFF',
                                    padding: '2px 7px',
                                    borderRadius: '5px',
                                    fontSize: '0.72rem',
                                    fontWeight: 700,
                                    textDecoration: 'none',
                                    lineHeight: 1.2,
                                    whiteSpace: 'nowrap',
                                  }}
                                  title={isAr ? 'مراسلة عبر واتساب' : 'Contacter sur WhatsApp'}
                                >
                                  <MessageCircle size={11} />
                                  <span>WhatsApp</span>
                                </a>
                              </div>
                            )}

                            {/* Email display underneath or as primary if no phone */}
                            {displayEmail && (
                              <span style={{ fontSize: '0.78rem', color: '#475569', display: 'inline-flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap' }}>
                                <Mail size={12} color="#059669" />
                                <span dir="ltr">{displayEmail}</span>
                              </span>
                            )}

                            {!hasValidPhone && !displayEmail && (
                              <span style={{ fontSize: '0.8rem', color: '#94A3B8' }}>—</span>
                            )}
                          </div>
                        </td>

                        {/* 5. Province / Region */}
                        <td>
                          <span
                            className="sub-province-badge"
                            style={{
                              padding: '3px 8px',
                              borderRadius: '6px',
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              background: 'var(--bg-secondary, #F1F5F9)',
                              color: 'var(--text-primary)',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {formatProvince(sub.province)}
                          </span>
                        </td>

                        {/* 6. Request Date */}
                        <td>
                          <span className="sub-date" style={{ fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                            {parseDateSafe(sub.createdAt || sub.date).toLocaleDateString(isAr ? 'ar-MA' : isFr ? 'fr-FR' : 'en-US')}
                          </span>
                        </td>

                        {/* 7. Current Status Badge */}
                        <td>
                          <span
                            className={`admin-status-badge ${
                              isApproved ? 'approved' : status === 'rejected' ? 'rejected' : 'pending'
                            }`}
                            style={{ whiteSpace: 'nowrap' }}
                          >
                            {isApproved
                              ? (isAr ? 'مقبول ومفعل' : isFr ? 'Approuvé & Actif' : 'Approved & Active')
                              : status === 'rejected'
                              ? (isAr ? 'مرفوض' : isFr ? 'Refusé' : 'Rejected')
                              : (isAr ? 'في الانتظار' : isFr ? 'En attente' : 'Pending')}
                          </span>
                        </td>

                        {/* 8. Administrative Actions (Approve, Reject, Delete horizontally aligned) */}
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: '185px', flexWrap: 'nowrap' }}>
                            {isPending && (
                              <>
                                <button
                                  type="button"
                                  className="btn-approve-sub"
                                  style={{ whiteSpace: 'nowrap', padding: '6px 10px', fontSize: '0.8rem' }}
                                  title={isAr ? 'الموافقة وتفعيل الباقة' : isFr ? 'Approuver et activer' : 'Approve & Activate'}
                                  onClick={() => handleApprovePackSubscription(sub)}
                                >
                                  <Check size={14} />
                                  <span>{isAr ? 'قبول وتفعيل' : isFr ? 'Approuver' : 'Approve & Activate'}</span>
                                </button>

                                <button
                                  type="button"
                                  className="btn-reject-sub"
                                  style={{ whiteSpace: 'nowrap', padding: '6px 10px', fontSize: '0.8rem' }}
                                  title={isAr ? 'رفض الطلب' : isFr ? 'Refuser la demande' : 'Reject Request'}
                                  onClick={() => handleRejectPackSubscription(sub)}
                                >
                                  <XCircle size={14} />
                                  <span>{isAr ? 'رفض' : isFr ? 'Refuser' : 'Reject'}</span>
                                </button>
                              </>
                            )}

                            {isApproved && (
                              <span className="sub-activated-pill" style={{ whiteSpace: 'nowrap', padding: '5px 10px', fontSize: '0.8rem' }}>
                                <ShieldCheck size={14} />
                                <span>{isAr ? 'مفعلة' : isFr ? 'Activé' : 'Active'}</span>
                              </span>
                            )}

                            {status === 'rejected' && (
                              <button
                                type="button"
                                className="btn-approve-sub"
                                style={{ background: '#F1F5F9', color: '#334155', borderColor: '#CBD5E1', whiteSpace: 'nowrap', padding: '6px 10px', fontSize: '0.8rem' }}
                                title={isAr ? 'إعادة النظر والمصادقة' : isFr ? 'Réactiver' : 'Reactivate'}
                                onClick={() => handleApprovePackSubscription(sub)}
                              >
                                <RotateCcw size={13} />
                                <span>{isAr ? 'إعادة تفعيل' : isFr ? 'Réactiver' : 'Reactivate'}</span>
                              </button>
                            )}

                            <button
                              type="button"
                              className="btn-delete-row"
                              style={{
                                padding: '6px',
                                borderRadius: '6px',
                                color: '#94A3B8',
                                border: 'none',
                                background: 'transparent',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                              title={isAr ? 'حذف هذا السجل' : isFr ? 'Supprimer' : 'Delete'}
                              onClick={() => handleDeletePackSubscription(sub.id)}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: USERS & FARMERS DATABASE (FULL CONTROL: EDIT & DELETE)        */}
      {/* ==================================================================== */}
      {activeTab === 'users' && (
        <div className="admin-section-box">
          <div className="admin-section-header-row">
            <div>
              <h2 className="admin-sec-title">{t('admin.usersTitle', 'قاعدة بيانات الفلاحين والمستخدمين')}</h2>
              <p className="admin-sec-subtitle">
                {t('admin.usersSubtitle', 'معاينة الحسابات، تعديل البيانات، التجميد أو التنشيط، وتصدير السجلات')}
              </p>
            </div>
          </div>

          <div className="admin-data-actions-bar">
            <div className="admin-search-wrap">
              <Search size={18} />
              <input
                type="text"
                placeholder={t('admin.searchUsersPlaceholder', 'ابحث بالاسم، @username، الإيميل، الهاتف، أو الإقليم...')}
                value={userSearchTerm}
                onChange={(e) => setUserSearchTerm(e.target.value)}
              />
            </div>

            <div className="admin-filter-pills">
              <button
                type="button"
                className={`filter-pill ${userStatusFilter === 'all' ? 'active' : ''}`}
                onClick={() => setUserStatusFilter('all')}
              >
                {t('admin.filterAll', 'الكل')}
              </button>
              <button
                type="button"
                className={`filter-pill approved ${userStatusFilter === 'active' ? 'active' : ''}`}
                onClick={() => setUserStatusFilter('active')}
              >
                {t('admin.filterActive', 'النشطون')}
              </button>
              <button
                type="button"
                className={`filter-pill pending ${userStatusFilter === 'suspended' ? 'active' : ''}`}
                onClick={() => setUserStatusFilter('suspended')}
              >
                {t('admin.filterSuspended', 'المجمدون')}
              </button>
            </div>

            <div className="admin-export-btns">
              <button
                type="button"
                className="admin-export-btn primary"
                onClick={handleExportUsersCSV}
                title={t('admin.actionExportCSV', 'تصدير قاعدة البيانات (CSV)')}
              >
                <Download size={16} />
                <span>{t('admin.actionExportCSV', 'تصدير (CSV)')}</span>
              </button>
            </div>
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t('admin.colFullName', 'الفلاح / المستخدم')}</th>
                  <th>{t('admin.colUsername', 'اسم المستخدم')}</th>
                  <th>{t('admin.colEmail', 'البريد الإلكتروني')}</th>
                  <th>{t('admin.colPhoneRegion', 'الهاتف')}</th>
                  <th>{t('admin.colFarmName', 'المدينة / الضيعة')}</th>
                  <th>{t('admin.colRole', 'الصفة')}</th>
                  <th>{t('admin.colStatus', 'الحالة')}</th>
                  <th>{t('admin.colActions', 'الإجراءات والتحكم')}</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id} className={u.accountStatus === 'suspended' ? 'row-suspended' : ''}>
                    <td>
                      <div className="admin-user-title-cell">
                        <strong>{formatFarmerName(u.fullName)}</strong>
                        {u.role === 'admin' && (
                          <span className="admin-pill-tag admin">{t('admin.rolePlatformAdmin', 'مدير المنصة')}</span>
                        )}
                      </div>
                    </td>

                    <td>
                      <span className="admin-username-pill">@{u.username}</span>
                    </td>

                    <td>
                      <span className="admin-user-email">{u.email}</span>
                    </td>

                    <td>
                      <div className="admin-contact-col">
                        <span dir="ltr">{u.phone}</span>
                        {u.phone && u.phone !== '—' && (
                          <a
                            href={`https://wa.me/212${u.phone.replace(/\D/g, '').replace(/^0/, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="admin-wa-link"
                          >
                            <MessageCircle size={13} />
                            <span>{t('admin.whatsapp', 'واتساب')}</span>
                          </a>
                        )}
                      </div>
                    </td>

                    <td>
                      <div>{formatProvince(u.province)}</div>
                      <span className="admin-farm-name">{formatFarmName(u.farmName) || (isAr ? 'ضيعة سُقيا' : isFr ? 'Exploitation SAQYA' : 'SAQYA Farm')}</span>
                    </td>

                    <td>
                      <span className={`user-role-badge ${u.role === 'admin' ? 'admin' : u.hasStore ? 'seller' : 'farmer'}`}>
                        {u.role === 'admin' ? t('admin.roleAdmin', 'مدير') : u.hasStore ? t('admin.roleSeller', 'تاجر بائع') : t('admin.roleFarmer', 'فلاح')}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`admin-status-badge ${
                          u.accountStatus === 'suspended' ? 'rejected' : 'approved'
                        }`}
                      >
                        {u.accountStatus === 'suspended' ? t('admin.suspended', 'مجمد') : t('admin.active', 'نشط')}
                      </span>
                    </td>

                    <td>
                      <div className="admin-user-control-btns">
                        {/* Edit User Button */}
                        <button
                          type="button"
                          className="btn-edit-user"
                          title={t('admin.actionEdit', 'تعديل بيانات المستخدم')}
                          onClick={() => handleOpenEditUser(u)}
                        >
                          <Edit size={14} />
                          <span>{t('admin.actionEdit', 'تعديل')}</span>
                        </button>

                        {/* Suspend / Activate Button */}
                        {u.role !== 'admin' && (
                          <button
                            type="button"
                            className={`admin-status-btn ${
                              u.accountStatus === 'suspended' ? 'activate' : 'suspend'
                            }`}
                            onClick={() => handleToggleUserStatus(u)}
                          >
                            {u.accountStatus === 'suspended' ? t('admin.actionReactivate', 'تنشيط') : t('admin.actionSuspend', 'تجميد')}
                          </button>
                        )}

                        {/* Delete User Button */}
                        {u.role !== 'admin' && u.email !== 'admin@saqya.ma' && (
                          <button
                            type="button"
                            className="btn-delete-user"
                            title={t('admin.actionDelete', 'حذف المستخدم نهائياً')}
                            onClick={() => handleDeleteUser(u)}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: INTERACTIVE REGIONAL FARMS & LAND TELEMETRY MONITORING        */}
      {/* ==================================================================== */}
      {activeTab === 'farms' && (() => {
        const selectedRegion =
          (farmsSummary?.regions || []).find((r) => r.id === selectedRegionId) ||
          farmsSummary?.regions?.[0] || {
            name: 'جهة سوس ماسة',
            nameAr: 'جهة سوس ماسة',
            nameFr: 'Région Souss-Massa',
            nameEn: 'Souss-Massa Region',
            shortName: 'سوس ماسة',
            shortNameAr: 'سوس ماسة',
            shortNameFr: 'Souss-Massa',
            shortNameEn: 'Souss-Massa',
            areaHa: 185.4,
            farmsCount: 42,
            iotConnected: 38,
            soilHealth: '94%',
            farms: [],
          };

        return (
          <div className="admin-section-box">
            <div className="admin-section-header-row">
              <div>
                <h2 className="admin-sec-title">{t('admin.farmsTitle', 'مراقبة الضيعات والأراضي حسب الأقاليم والجهات')}</h2>
                <p className="admin-sec-subtitle">
                  {t('admin.farmsSubtitle', 'اختر الجهة الفلاحية لمعاينة الأراضي التابعة لها، مستشعرات الرطوبة، ومؤشرات الري الذكي')}
                </p>
              </div>
              <div className="admin-export-btns">
                <span
                  className="sub-province-badge"
                  style={{
                    background: 'rgba(16, 185, 129, 0.15)',
                    color: '#059669',
                    fontSize: '0.9rem',
                    fontWeight: 700,
                  }}
                >
                  {t('admin.totalKingdomArea', 'إجمالي المملكة:')} {farmsSummary?.totalAreaHa || 1059} {t('admin.hectare', 'هكتار')}
                </span>
              </div>
            </div>

            {/* Interactive Moroccan Region Selector Chips */}
            <div className="admin-regions-selector">
              {(farmsSummary?.regions || []).map((reg) => (
                <button
                  key={reg.id}
                  type="button"
                  className={`admin-region-chip ${selectedRegionId === reg.id ? 'active' : ''}`}
                  onClick={() => setSelectedRegionId(reg.id)}
                >
                  <MapPin size={16} />
                  <span>{getRegionShort(reg)}</span>
                </button>
              ))}
            </div>

            {/* Selected Region Metric Summary Banner */}
            <div className="admin-region-summary-banner">
              <div className="admin-region-stat-item">
                <span className="admin-region-stat-label">{t('admin.lblSelectedRegion', 'الجهة الفلاحية المحددة')}</span>
                <span className="admin-region-stat-value" style={{ fontSize: '1.15rem' }}>
                  {getRegionShort(selectedRegion)}
                </span>
              </div>
              <div className="admin-region-stat-item">
                <span className="admin-region-stat-label">{t('admin.lblRegionArea', 'المساحة المرصودة بالجهة')}</span>
                <span className="admin-region-stat-value text-emerald">
                  {selectedRegion.areaHa} {t('admin.hectare', 'هكتار')}
                </span>
              </div>
              <div className="admin-region-stat-item">
                <span className="admin-region-stat-label">{t('admin.lblRegionFarms', 'الضيعات المسجلة بالجهة')}</span>
                <span className="admin-region-stat-value">
                  {selectedRegion.farmsCount} {t('admin.farmsCountUnit', 'ضيعة')}
                </span>
              </div>
              <div className="admin-region-stat-item">
                <span className="admin-region-stat-label">{t('admin.lblRegionIot', 'محطات ومستشعرات IoT المتصلة')}</span>
                <span className="admin-region-stat-value">
                  {selectedRegion.iotConnected} {t('admin.activeStationsUnit', 'محطة نشطة')}
                </span>
              </div>
              <div className="admin-region-stat-item">
                <span className="admin-region-stat-label">{t('admin.lblSoilHealth', 'مؤشر رطوبة وسلامة التربة')}</span>
                <span className="admin-region-stat-value text-emerald">
                  {selectedRegion.soilHealth}
                </span>
              </div>
            </div>

            {/* Table of Farms Belonging to the Selected Region */}
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>{t('admin.colFarmOwner', 'اسم الضيعة والفلاح')}</th>
                    <th>{t('admin.colCrop', 'المحصول الفلاحي')}</th>
                    <th>{t('admin.colArea', 'المساحة')}</th>
                    <th>{t('admin.colMoisture', 'نسبة رطوبة التربة')}</th>
                    <th>{t('admin.colSensor', 'العتاد ومستشعر IoT')}</th>
                    <th>{t('admin.colLastTelemetry', 'آخر فحص تيليميتري')}</th>
                    <th>{t('admin.colMonitoringStatus', 'حالة الرقابة')}</th>
                  </tr>
                </thead>
                <tbody>
                  {(selectedRegion.farms || []).length === 0 ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '24px' }}>
                        {t('admin.noFarmsInRegion', 'لا توجد ضيعات إضافية مسجلة في هذه الجهة حالياً')}
                      </td>
                    </tr>
                  ) : (
                    (selectedRegion.farms || []).map((farm) => (
                      <tr key={farm.id}>
                        <td>
                          <div className="admin-user-title-cell">
                            <strong>{getFarmName(farm)}</strong>
                            <span className="admin-sub-text">
                              <Tractor size={12} style={{ display: 'inline', marginInlineEnd: 4 }} />
                              {t('admin.farmerLabel', 'الفلاح:')} {farm.owner}
                            </span>
                          </div>
                        </td>

                        <td>
                          <span className="sub-pack-title">{getFarmCrop(farm)}</span>
                        </td>

                        <td>
                          <strong>{farm.areaHa ? `${farm.areaHa} ${t('admin.hectare', 'هكتار')}` : farm.area}</strong>
                        </td>

                        <td>
                          <span className={`moisture-pill ${farm.status || 'optimal'}`}>
                            {getFarmMoisture(farm)}
                          </span>
                        </td>

                        <td>
                          <div className="admin-contact-col">
                            <strong>{getFarmSensor(farm)}</strong>
                            <span className="admin-sub-text">{t('admin.saqyaRobotAi', 'روبوت سُقيا والذكاء الاصطناعي')}</span>
                          </div>
                        </td>

                        <td>
                          <span className="sub-date">{getFarmLastCheck(farm)}</span>
                        </td>

                        <td>
                          <span className="admin-status-badge approved">
                            {t('admin.aiMonitored', 'مراقب بالذكاء الاصطناعي')}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}

      {/* ==================================================================== */}
      {/* TAB 4: AUDIT LOGS & PLATFORM INTEGRITY                                */}
      {/* ==================================================================== */}
      {activeTab === 'logs' && (
        <div className="admin-section-box">
          <div className="admin-section-header-row">
            <div>
              <h2 className="admin-sec-title">{t('admin.navLogs', 'سجل العمليات والرقابة')}</h2>
              <p className="admin-sec-subtitle">{t('admin.logsSubtitle', 'توثيق رسمي لكافة العمليات والإجراءات الإدارية المنجزة')}</p>
            </div>
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t('admin.colLogAction', 'نوع الإجراء')}</th>
                  <th>{t('admin.colLogTarget', 'القسم / الهدف')}</th>
                  <th>{t('admin.colLogDetails', 'تفاصيل العملية والملاحظات')}</th>
                  <th>{t('admin.colLogTimestamp', 'التوقيت والمسؤول')}</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td>
                      <span className="admin-log-action-badge">{formatLogAction(log.action)}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <strong style={{ fontSize: '0.85rem' }}>{formatLogTarget(log)}</strong>
                        {log.targetId && (
                          <code style={{ fontSize: '0.74rem', color: '#64748B' }}>{log.targetId}</code>
                        )}
                      </div>
                    </td>
                    <td style={{ maxWidth: '340px' }}>
                      <span style={{ fontSize: '0.85rem', lineHeight: '1.4' }}>{formatLogDetails(log)}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <span className="admin-log-time" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                          {parseDateSafe(log.createdAt || log.timestamp).toLocaleString(
                            isAr ? 'ar-MA' : isFr ? 'fr-FR' : 'en-US',
                            { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
                          )}
                        </span>
                        <span className="admin-sub-text" style={{ fontSize: '0.74rem', color: '#94A3B8' }}>
                          {log.adminId || 'admin@saqya.ma'}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL: EDIT USER (FARMER) DETAILS                                    */}
      {/* ==================================================================== */}
      {editingUser && (
        <div className="admin-modal-overlay" onClick={() => setEditingUser(null)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="admin-modal-header">
              <div className="admin-modal-icon-badge">
                <Edit size={22} />
              </div>
              <div>
                <h3>{t('admin.modalEditUserTitle', 'تعديل بيانات المستخدم والفلاح')}</h3>
                <p>{t('admin.modalEditUserDesc', 'تحديث اسم المستخدم، الهاتف، الإقليم، اسم الضيعة، والصلاحيات')}</p>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setEditingUser(null)}
              >
                <CloseIcon size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEditUser} className="admin-modal-form">
              <div className="admin-form-group">
                <label>{t('admin.lblFullName', 'الاسم الكامل للفلاح:')}</label>
                <input
                  type="text"
                  required
                  value={editUserForm.fullName}
                  onChange={(e) => setEditUserForm({ ...editUserForm, fullName: e.target.value })}
                />
              </div>

              <div className="admin-form-group">
                <label>{t('admin.lblPhone', 'رقم الهاتف / واتساب:')}</label>
                <input
                  type="tel"
                  dir="ltr"
                  value={editUserForm.phone}
                  onChange={(e) => setEditUserForm({ ...editUserForm, phone: e.target.value })}
                />
              </div>

              <div className="admin-form-group">
                <label>{t('admin.lblProvince', 'المدينة أو الإقليم الفلاحي:')}</label>
                <input
                  type="text"
                  value={editUserForm.province}
                  onChange={(e) => setEditUserForm({ ...editUserForm, province: e.target.value })}
                />
              </div>

              <div className="admin-form-group">
                <label>{t('admin.lblFarmName', 'اسم الضيعة الفلاحية:')}</label>
                <input
                  type="text"
                  value={editUserForm.farmName}
                  onChange={(e) => setEditUserForm({ ...editUserForm, farmName: e.target.value })}
                />
              </div>

              <div className="admin-form-group">
                <label>{t('admin.lblRole', 'صلاحيات ونوع الحساب:')}</label>
                <select
                  value={editUserForm.role}
                  onChange={(e) => setEditUserForm({ ...editUserForm, role: e.target.value })}
                >
                  <option value="farmer">{t('admin.roleOptionFarmer', 'فلاح (Farmer)')}</option>
                  <option value="seller">{t('admin.roleOptionSeller', 'تاجر بائع (Seller)')}</option>
                  <option value="admin">{t('admin.roleOptionAdmin', 'مدير المنصة (Admin)')}</option>
                </select>
              </div>

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setEditingUser(null)}
                >
                  {t('admin.actionCancel', 'إلغاء')}
                </button>
                <button type="submit" className="btn-submit">
                  <span>{t('admin.actionSave', 'حفظ التعديلات')}</span>
                  <Check size={16} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL: REJECT PACK SUBSCRIPTION WITH REASON                          */}
      {/* ==================================================================== */}
      {rejectModalOpen && rejectingSub && (
        <div className="admin-modal-overlay" onClick={() => setRejectModalOpen(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="admin-modal-header">
              <div className="admin-modal-icon-badge" style={{ background: '#FEE2E2', color: '#DC2626' }}>
                <XCircle size={22} />
              </div>
              <div>
                <h3>{t('admin.rejectSubModalTitle', 'رفض طلب باقة سُقيا وتوثيق السبب')}</h3>
                <p>
                  {t('admin.rejectSubModalDesc', 'سيصل إشعار فوري للفلاح في حسابه بسبب الرفض ليتمكن من تصحيح المعطيات وإعادة الطلب.')}
                </p>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setRejectModalOpen(false)}
              >
                <CloseIcon size={18} />
              </button>
            </div>

            <div className="admin-modal-form" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div
                style={{
                  background: 'var(--color-bg-secondary, #F8FAFC)',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  border: '1px solid var(--color-border, #E2E8F0)',
                }}
              >
                <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--color-text-primary, #0F172A)' }}>
                  {rejectingSub.packName} — {rejectingSub.customerName}
                </div>
                <div style={{ fontSize: '0.82rem', color: '#64748B', marginTop: '3px' }}>
                  {rejectingSub.farmName ? `${rejectingSub.farmName} • ` : ''}
                  {rejectingSub.province || ''} • {rejectingSub.phone || ''}
                </div>
              </div>

              <div className="admin-form-group">
                <label style={{ fontWeight: 600, marginBottom: '8px', display: 'block', fontSize: '0.88rem' }}>
                  {t('admin.selectQuickReason', 'اختيار سبب جاهز أو كتابة سبب مخصص:')}
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
                  {REJECT_PRESETS.map((preset, idx) => {
                    const presetText = isAr ? preset.labelAr : isFr ? preset.labelFr : preset.labelEn;
                    const isSelected = rejectReason === presetText;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setRejectReason(presetText)}
                        style={{
                          textAlign: isAr ? 'right' : 'left',
                          padding: '8px 12px',
                          borderRadius: '6px',
                          border: isSelected ? '1.5px solid #DC2626' : '1px solid var(--color-border, #CBD5E1)',
                          background: isSelected ? 'rgba(239, 68, 68, 0.08)' : 'transparent',
                          color: isSelected ? '#DC2626' : 'inherit',
                          fontSize: '0.84rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        <span
                          style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            background: isSelected ? '#DC2626' : '#94A3B8',
                          }}
                        />
                        <span>{presetText}</span>
                      </button>
                    );
                  })}
                </div>

                <label style={{ fontWeight: 600, marginBottom: '4px', display: 'block', fontSize: '0.88rem' }}>
                  {t('admin.customReasonLabel', 'نص سبب الرفض المرسل للفلاح:')}
                </label>
                <textarea
                  rows={3}
                  required
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder={t(
                    'admin.rejectReasonPlaceholder',
                    'اكتب هنا سبب الرفض بدقة (مثلاً: تعذر التواصل، خارج التغطية، نقص معطيات)...'
                  )}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid var(--color-border, #CBD5E1)',
                    fontFamily: 'inherit',
                    fontSize: '0.88rem',
                    resize: 'vertical',
                  }}
                />
              </div>

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setRejectModalOpen(false)}
                >
                  {t('admin.actionCancel', 'إلغاء')}
                </button>
                <button
                  type="button"
                  onClick={handleConfirmReject}
                  className="btn-submit"
                  style={{ background: '#DC2626', borderColor: '#DC2626', color: '#FFFFFF' }}
                >
                  <XCircle size={16} />
                  <span>{t('admin.confirmRejectBtn', 'تأكيد الرفض وإشعار الفلاح')}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
