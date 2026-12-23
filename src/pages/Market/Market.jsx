// ==========================================================================
// SAQYA — App 2: Dedicated Agricultural Marketplace & Farmer Community Hub
// Modern commerce (Seedz, Krishify, Mekong, FarmTech style), Community Feed,
// Store Management with Interactive Customer Order Handling, & Buyer Tracking
// ==========================================================================

import { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  Droplets,
  Sprout,
  Leaf,
  Wrench,
  ShieldCheck,
  Sparkles,
  Layers,
  Cpu,
  Tractor,
  X,
  Package,
  ShoppingCart,
  Plus,
  Minus,
  Check,
  Star,
  ShoppingBag,
  Zap,
  Printer,
  Calendar,
  Clock,
  CheckCircle2,
  Truck,
  FileText,
  BadgeCheck,
  Store,
  ShieldAlert,
  MessageCircle,
  Users,
  Heart,
  Share2,
  Send,
  Image,
  Phone,
  Eye,
  Filter,
  MapPin,
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  ChevronLeft,
  TrendingUp,
  Tag,
  AlertCircle,
  Clock3,
  Ban,
  RotateCcw,
} from 'lucide-react';

import {
  DEMO_PRODUCTS,
  PRODUCT_CATEGORIES,
  PRODUCT_CATEGORIES_METADATA,
  getProductName,
  getProductDesc,
  getProductBadge,
  getProductWarranty,
  getProductImages,
  getCategoryLabel,
} from '../../data/demoProducts';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import storageService from '../../services/storageService';
import localDatabase from '../../services/localDatabase';
import { getSellerPack } from '../../data/sellerPacks';
import MarketBannersCarousel from '../../components/market/MarketBannersCarousel';
import SellerStorefrontModal from '../../components/market/SellerStorefrontModal';
import FarmerProfileModal from '../../components/market/FarmerProfileModal';
import InstagramVerifiedBadge from '../../components/common/InstagramVerifiedBadge';
import LikersModal from '../../components/market/LikersModal';
import { Users3DIcon } from '../../components/common/Admin3DIcons';
import { Kpi3DRevenue, Kpi3DOrders, Kpi3DPending, Kpi3DProducts } from '../../components/common/MarketKpi3DIcons';
import './Market.css';

const DEFAULT_STORE_LOGO = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none"><rect width="120" height="120" rx="24" fill="%231a3a2a"/><path d="M30 46h60v44a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6V46z" fill="%23236b3a"/><path d="M26 36l6-12h56l6 12H26z" fill="%2328843f"/><rect x="42" y="60" width="16" height="36" rx="2" fill="%231a3a2a"/><rect x="64" y="60" width="16" height="20" rx="2" fill="%234caf50" opacity="0.6"/></svg>`;

// Moroccan Regions with full AR/FR/EN localization
const MOROCCAN_REGIONS = [
  { id: 'all', nameAr: 'جميع الأقاليم', nameFr: 'Toutes les régions', nameEn: 'All Regions', keyword: '' },
  { id: 'souss', nameAr: 'سوس ماسة (أكادير / تارودانت)', nameFr: 'Souss-Massa (Agadir / Taroudant)', nameEn: 'Souss-Massa (Agadir / Taroudant)', keyword: 'سوس' },
  { id: 'fes', nameAr: 'فاس مكناس', nameFr: 'Fès-Meknès', nameEn: 'Fes-Meknes', keyword: 'فاس' },
  { id: 'rabat', nameAr: 'الرباط سلا القنيطرة (الغرب)', nameFr: 'Rabat-Salé-Kénitra (Gharb)', nameEn: 'Rabat-Sale-Kenitra (Gharb)', keyword: 'الرباط' },
  { id: 'tadla', nameAr: 'بني ملال خنيفرة (تادلة)', nameFr: 'Béni Mellal-Khénifra (Tadla)', nameEn: 'Beni Mellal-Khenifra (Tadla)', keyword: 'بني ملال' },
  { id: 'marrakech', nameAr: 'مراكش آسفي (الحوز)', nameFr: 'Marrakech-Safi (Al Haouz)', nameEn: 'Marrakech-Safi (Al Haouz)', keyword: 'مراكش' },
  { id: 'oriental', nameAr: 'الشرق (بركان / وجدة)', nameFr: 'L’Oriental (Berkane / Oujda)', nameEn: 'Oriental (Berkane / Oujda)', keyword: 'الشرق' },
  { id: 'casa', nameAr: 'الدار البيضاء سطات (الشاوية / دكالة)', nameFr: 'Casablanca-Settat (Chaouia / Doukkala)', nameEn: 'Casablanca-Settat (Chaouia / Doukkala)', keyword: 'الدار البيضاء' },
  { id: 'tanger', nameAr: 'طنجة تطوان الحسيمة (الشمال)', nameFr: 'Tanger-Tétouan-Al Hoceïma (Nord)', nameEn: 'Tangier-Tetouan-Al Hoceima (North)', keyword: 'طنجة' },
];

// Helper to get Lucide Category Icon
function getCategoryIcon(cat, size = 22) {
  switch (cat) {
    case 'irrigation':
      return <Droplets size={size} />;
    case 'seeds':
      return <Sprout size={size} />;
    case 'fertilizers':
      return <Leaf size={size} />;
    case 'machinery':
      return <Tractor size={size} />;
    case 'tools':
      return <Wrench size={size} />;
    case 'soil':
      return <Layers size={size} />;
    case 'sensors':
      return <Cpu size={size} />;
    case 'protection':
      return <ShieldCheck size={size} />;
    default:
      return <Package size={size} />;
  }
}

export default function Market() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language || 'ar';
  const isAr = lang.startsWith('ar');
  const isFr = lang.startsWith('fr');
  const isEn = lang.startsWith('en');
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAdmin, user, isGuest, signOut } = useAuth();
  const { addToCart, totalItems, openCart, openCheckout } = useCart();
  const { showToast, addNotification } = useNotifications();

  // Active Tab: 'market' | 'community' | 'mystore' | 'orders'
  const tabParam = searchParams.get('tab') || 'market';
  const [activeTab, setActiveTab] = useState(tabParam);

  useEffect(() => {
    const current = searchParams.get('tab') || 'market';
    setActiveTab(current);
  }, [searchParams]);

  const switchTab = (tabName) => {
    setActiveTab(tabName);
    setSearchParams(tabName === 'market' ? {} : { tab: tabName });
  };

  // Products & Stores State
  const [allProducts, setAllProducts] = useState(DEMO_PRODUCTS);
  const [myStore, setMyStore] = useState(null);
  const [myStoreProducts, setMyStoreProducts] = useState([]);
  const [myStoreOrders, setMyStoreOrders] = useState([]);
  const [sellerSubTab, setSellerSubTab] = useState('orders'); // 'orders' | 'products'

  // Community Feed State
  const [posts, setPosts] = useState([]);
  const [postCategoryFilter, setPostCategoryFilter] = useState('all');
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostCategory, setNewPostCategory] = useState('advice');
  const [newPostImage, setNewPostImage] = useState(null);
  const [newPostImagePreview, setNewPostImagePreview] = useState('');
  const [isSubmittingPost, setIsSubmittingPost] = useState(false);
  const [expandedComments, setExpandedComments] = useState({});
  const [commentInputs, setCommentInputs] = useState({});
  const [likersModalPostId, setLikersModalPostId] = useState(null);
  const [activeReplyCommId, setActiveReplyCommId] = useState(null);
  const [replyInputs, setReplyInputs] = useState({});

  // Marketplace Filters
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedRegion, setSelectedRegion] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [inStockOnly, setInStockOnly] = useState(false);

  // Buyer Tracking Orders
  const [myBuyerOrders, setMyBuyerOrders] = useState([]);

  // Modals
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [modalImageIndex, setModalImageIndex] = useState(0);
  const [modalQty, setModalQty] = useState(1);
  const [selectedStoreId, setSelectedStoreId] = useState(null);
  const [selectedFarmerProfile, setSelectedFarmerProfile] = useState(null);
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [showCreateStoreModal, setShowCreateStoreModal] = useState(false);
  const [showGrowPacksModal, setShowGrowPacksModal] = useState(false);

  // Notifications / Alert Notice
  const [actionNotice, setActionNotice] = useState('');

  // New Product Form State (with multi-image gallery support: min 1, max 10)
  const [newProd, setNewProd] = useState({
    nameAr: '',
    category: 'irrigation',
    price: '',
    stockCount: 10,
    descriptionAr: '',
    image: '',
    warrantyAr: 'ضمان سنة واحدة',
  });
  const [prodImages, setProdImages] = useState([]);
  const [primaryImageIndex, setPrimaryImageIndex] = useState(0);

  // New Store Form State
  const [newStore, setNewStore] = useState({
    storeName: '',
    city: user?.user_metadata?.province || 'سوس ماسة',
    phone: user?.user_metadata?.phone || '',
    whatsapp: user?.user_metadata?.phone ? user.user_metadata.phone.replace(/^0/, '212') : '212',
    description: '',
    logo: '',
  });

  const showNotice = (msg) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(''), 4500);
  };

  const formatDateLocale = (isoStr) => {
    if (!isoStr) return '';
    try {
      const d = new Date(isoStr);
      if (isNaN(d.getTime())) return '';
      return d.toLocaleDateString(isAr ? 'ar-MA' : (isFr ? 'fr-FR' : 'en-US'), {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return '';
    }
  };

  // --------------------------------------------------------------------------
  // Data Loading
  // --------------------------------------------------------------------------
  const loadData = async () => {
    try {
      localDatabase.recordVisit();

      // 1. Load catalog products
      const prods = await localDatabase.getAllMarketProducts();
      if (prods && prods.length > 0) {
        setAllProducts(prods);
      }

      // 2. Load community posts
      const postsList = await localDatabase.getCommunityPosts(postCategoryFilter);
      setPosts(postsList);

      // 3. Load user store if exists
      if (user?.id) {
        const store = await localDatabase.getStoreByUserId(user.id);
        setMyStore(store);
        if (store) {
          const storeProds = await localDatabase.getStoreProducts(store.id);
          const storeOrds = await localDatabase.getSellerOrders(store.id);
          setMyStoreProducts(storeProds);
          setMyStoreOrders(storeOrds);
        }

        // 4. Load buyer tracking orders
        const buyerOrds = await localDatabase.getOrdersForBuyer(user.id, user.user_metadata?.phone);
        setMyBuyerOrders(buyerOrds);
      }
    } catch (err) {
      console.error('Error loading market data:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab, postCategoryFilter]);

  // --------------------------------------------------------------------------
  // Marketplace Actions
  // --------------------------------------------------------------------------
  const handleOpenProduct = (prod) => {
    setSelectedProduct(prod);
    setModalImageIndex(0);
    setModalQty(1);
  };

  const handleWhatsAppOrder = async (prod, qty = 1) => {
    const rawNumber = prod.sellerWhatsapp || prod.sellerPhone || '212661234567';
    const cleanNumber = rawNumber.replace(/\D/g, '');
    const finalPhone = cleanNumber.startsWith('212') ? cleanNumber : `212${cleanNumber.replace(/^0/, '')}`;
    const name = prod.nameAr || prod.nameFr || prod.name || 'منتوج فلاحي';
    const totalAmount = (prod.price || 0) * qty;

    const buyerName = user?.user_metadata?.full_name || 'فلاح سُقيا';
    const buyerPhone = user?.user_metadata?.phone || '';
    const buyerCity = user?.user_metadata?.province || 'المغرب';

    // Record order in seller store database
    if (prod.storeId) {
      try {
        const createdOrder = await localDatabase.createSellerOrder({
          storeId: prod.storeId,
          productId: prod.id,
          buyerId: user?.id || null,
          productName: name,
          quantity: qty,
          totalPriceMAD: totalAmount,
          buyerName,
          buyerPhone,
          buyerCity,
          status: 'pending',
          buyerNotes: 'طلب مباشر عبر واتساب من السوق',
        });

        // Instant notification to the seller & platform
        addNotification({
          category: 'order',
          title: `طلب جديد: ${name}`,
          message: `طلب زبون (${buyerName}) كمية ${qty}x بقيمة ${totalAmount} درهم من متجر ${prod.storeName}. الهاتف: ${buyerPhone || 'واتساب'}.`,
          storeId: prod.storeId,
          orderId: createdOrder?.id,
          timestamp: new Date().toISOString(),
        });
      } catch (err) {
        console.warn('Failed recording seller order:', err);
      }
    }

    const message = encodeURIComponent(
      `السلام عليكم ورحمة الله، أنا ${buyerName} من ${buyerCity}. عجبني منتوج (${name}) في منصة سُقيا وبغيت نطلب كمية (${qty}) بثمن إجمالي (${totalAmount} درهم). المرجو تأكيد التوفر وطريقة التوصيل. شكراً.`
    );
    window.open(`https://wa.me/${finalPhone}?text=${message}`, '_blank');
    showNotice(`تم توجيه طلبك إلى ${prod.storeName} وتوثيق الطلبية في سجل مشترياتك!`);
    await loadData();
  };

  // Filtered products
  const filteredProducts = useMemo(() => {
    let prods = allProducts.filter((p) => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (inStockOnly && !p.inStock) return false;
      if (selectedRegion !== 'all') {
        const regObj = MOROCCAN_REGIONS.find((r) => r.id === selectedRegion);
        if (regObj && p.sellerCity) {
          const cityLower = p.sellerCity.toLowerCase();
          const matches =
            (regObj.keyword && cityLower.includes(regObj.keyword.toLowerCase())) ||
            cityLower.includes(regObj.nameAr.toLowerCase()) ||
            cityLower.includes(regObj.nameFr.toLowerCase()) ||
            cityLower.includes(regObj.nameEn.toLowerCase());
          if (!matches) return false;
        }
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchesAr =
          (p.nameAr && p.nameAr.toLowerCase().includes(q)) ||
          (p.descriptionAr && p.descriptionAr.toLowerCase().includes(q)) ||
          (p.storeName && p.storeName.toLowerCase().includes(q));
        const matchesFr =
          (p.nameFr && p.nameFr.toLowerCase().includes(q)) ||
          (p.descriptionFr && p.descriptionFr.toLowerCase().includes(q));
        const matchesEn =
          (p.nameEn && p.nameEn.toLowerCase().includes(q)) ||
          (p.descriptionEn && p.descriptionEn.toLowerCase().includes(q));
        return matchesAr || matchesFr || matchesEn;
      }
      return true;
    });

    if (sortBy === 'priceAsc') {
      prods.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'priceDesc') {
      prods.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      prods.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else {
      prods.sort((a, b) => (b.rankBoost || 0) - (a.rankBoost || 0));
    }

    return prods;
  }, [allProducts, selectedCategory, selectedRegion, search, sortBy, inStockOnly]);

  // --------------------------------------------------------------------------
  // Community Feed Actions
  // --------------------------------------------------------------------------
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('حجم الصورة يجب ألا يتجاوز 2 ميغابايت');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        setNewPostImage(event.target.result);
        setNewPostImagePreview(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    setIsSubmittingPost(true);
    try {
      await localDatabase.createCommunityPost({
        authorId: user?.id || 'guest_farmer',
        authorName: user?.user_metadata?.full_name || 'فلاح سُقيا',
        authorUsername: user?.user_metadata?.username || user?.email?.split('@')[0] || 'farmer',
        authorAvatar: user?.user_metadata?.avatar || '',
        authorFarm: user?.user_metadata?.farm_name || user?.user_metadata?.province || 'ضيعة سُقيا',
        category: newPostCategory,
        content: newPostContent,
        image: newPostImage,
      });

      setNewPostContent('');
      setNewPostImage(null);
      setNewPostImagePreview('');
      showNotice('تم نشر مشاركتك بنجاح في مجتمع الفلاحين!');
      await loadData();
    } catch (err) {
      alert(err.message || 'فشل نشر المشاركة');
    } finally {
      setIsSubmittingPost(false);
    }
  };

  const handleToggleLike = async (postId) => {
    const effectiveUserId = user?.id || (isAdmin ? 'usr_admin_master' : 'usr_farmer_guest');
    // Optimistic toggle: instantly update state by +1 or -1 with zero lag
    setPosts((prevPosts) =>
      prevPosts.map((p) => {
        if (p.id !== postId) return p;
        const currentLikes = Array.isArray(p.likes) ? p.likes : [];
        const isLiked = currentLikes.includes(effectiveUserId);
        const nextLikes = isLiked
          ? currentLikes.filter((uid) => uid !== effectiveUserId)
          : [...currentLikes, effectiveUserId];
        return { ...p, likes: nextLikes };
      })
    );
    await localDatabase.togglePostLike(postId, effectiveUserId);
    await loadData();
  };

  const handleAddComment = async (postId) => {
    const text = commentInputs[postId];
    if (!text || !text.trim()) return;

    const authorName =
      user?.user_metadata?.full_name ||
      (isAdmin
        ? (isAr ? 'مدير منصة سُقيا' : 'SAQYA Administrator')
        : (isAr ? 'فلاح سُقيا' : (isFr ? 'Agriculteur SAQYA' : 'SAQYA Farmer')));
    const authorUsername = user?.user_metadata?.username || (isAdmin ? 'saqya_admin' : 'farmer');

    await localDatabase.addPostComment(postId, {
      authorId: user?.id || (isAdmin ? 'usr_admin_master' : 'usr_farmer_guest'),
      authorName,
      authorUsername,
      authorAvatar: user?.user_metadata?.avatar || '',
      text: text.trim(),
    });

    setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
    await loadData();
  };

  const handleToggleCommentLike = async (postId, commentId) => {
    const effectiveUserId = user?.id || (isAdmin ? 'usr_admin_master' : 'usr_farmer_guest');
    try {
      await localDatabase.toggleCommentLike(postId, commentId, effectiveUserId);
      await loadData();
    } catch (e) {
      console.warn('Failed to toggle comment like', e);
    }
  };

  const handleAddCommentReply = async (postId, commentId) => {
    const text = replyInputs[commentId]?.trim();
    if (!text) return;

    const authorName =
      user?.user_metadata?.full_name ||
      (isAdmin
        ? (isAr ? 'مدير منصة سُقيا' : 'SAQYA Administrator')
        : (isAr ? 'فلاح سُقيا' : (isFr ? 'Agriculteur SAQYA' : 'SAQYA Farmer')));
    const authorUsername = user?.user_metadata?.username || (isAdmin ? 'saqya_admin' : 'farmer');

    try {
      await localDatabase.addCommentReply(postId, commentId, {
        authorId: user?.id || (isAdmin ? 'usr_admin_master' : 'usr_farmer_guest'),
        authorName,
        authorUsername,
        authorAvatar: user?.user_metadata?.avatar || '',
        text,
      });
      setReplyInputs((prev) => ({ ...prev, [commentId]: '' }));
      setActiveReplyCommId(null);
      await loadData();
    } catch (e) {
      console.warn('Failed to add comment reply', e);
    }
  };

  // --------------------------------------------------------------------------
  // Seller Store Actions
  // --------------------------------------------------------------------------
  const handleCreateStore = async (e) => {
    e.preventDefault();
    if (isGuest || !user || user.id === 'guest-user') {
      alert(isAr ? 'عذراً، فتح المتاجر مخصص للفلاحين والتجار المسجلين. يرجى تسجيل الدخول بحساب فلاح أولاً.' : 'Connexion requise pour créer une boutique.');
      return;
    }
    if (!newStore.storeName || !newStore.phone) {
      alert('يرجى ملء اسم المتجر ورقم الهاتف');
      return;
    }

    try {
      const created = await localDatabase.createStore({
        userId: user?.id,
        storeName: newStore.storeName,
        ownerName: user?.user_metadata?.full_name || 'مسير المتجر',
        city: newStore.city,
        phone: newStore.phone,
        whatsapp: newStore.whatsapp,
        description: newStore.description || 'متجر فلاحي معتمد في سُقيا ماركت',
        logo: newStore.logo || 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=200&q=80',
        packId: 'starter',
      });

      setShowCreateStoreModal(false);
      showNotice(`تهانينا! تم إنشاء متجرك [${created.storeName}] بنجاح، يمكنك الآن البدء بإضافة المنتجات واستقبال الطلبيات.`);
      await loadData();
    } catch (err) {
      alert(err.message || 'حدث خطأ أثناء إنشاء المتجر');
    }
  };

  const handleProductPhotosUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    if (prodImages.length + files.length > 10) {
      alert(
        isAr
          ? 'الحد الأقصى المسموح به هو 10 صور لكل منتوج.'
          : (isFr
          ? 'Le nombre maximum de photos est de 10 par produit.'
          : 'Maximum 10 photos per product.')
      );
      return;
    }

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        setProdImages((prev) => {
          if (prev.length >= 10) return prev;
          return [...prev, event.target.result];
        });
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveProdPhoto = (idx) => {
    setProdImages((prev) => prev.filter((_, i) => i !== idx));
    if (primaryImageIndex === idx) {
      setPrimaryImageIndex(0);
    } else if (primaryImageIndex > idx) {
      setPrimaryImageIndex((prev) => prev - 1);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!myStore) return;

    if (prodImages.length === 0) {
      alert(
        isAr
          ? 'يرجى اختيار صورة واحدة على الأقل للمنتوج (من 1 إلى 10 صور).'
          : (isFr
          ? 'Veuillez ajouter au moins une photo pour le produit (1 à 10 photos).'
          : 'Please add at least 1 photo for the product (1 to 10 photos).')
      );
      return;
    }

    const primaryImg = prodImages[primaryImageIndex] || prodImages[0];
    const orderedImages = [primaryImg, ...prodImages.filter((_, i) => i !== primaryImageIndex)];

    try {
      await localDatabase.addStoreProduct({
        storeId: myStore.id,
        nameAr: newProd.nameAr,
        category: newProd.category,
        price: Number(newProd.price),
        stockCount: Number(newProd.stockCount),
        descriptionAr: newProd.descriptionAr,
        image: primaryImg,
        images: orderedImages,
        warrantyAr: newProd.warrantyAr,
      });

      setShowAddProductModal(false);
      setNewProd({
        nameAr: '',
        category: 'irrigation',
        price: '',
        stockCount: 10,
        descriptionAr: '',
        image: '',
        warrantyAr: 'ضمان سنة واحدة',
      });
      setProdImages([]);
      setPrimaryImageIndex(0);
      showNotice(
        isAr
          ? 'تمت إضافة المنتوج بنجاح إلى متجرك مع كافة الصور وظهوره في السوق!'
          : (isFr
          ? 'Produit ajouté avec succès à votre boutique avec sa galerie d’images !'
          : 'Product successfully added to your store with multi-image gallery!')
      );
      await loadData();
    } catch (err) {
      alert(err.message || (isAr ? 'فشلت إضافة المنتوج' : 'Échec de l’ajout du produit'));
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    await localDatabase.updateStoreOrderStatus(orderId, newStatus);
    const statusLabels = {
      confirmed: 'تم قبول وتأكيد الطلبية بنجاح',
      delivered: 'تم تسليم الطلبية واحتساب المبيعات',
      rejected: 'تم رفض / إلغاء الطلبية',
    };
    showNotice(statusLabels[newStatus] || 'تم تحديث حالة الطلبية.');
    await loadData();
  };

  const handleDeleteProduct = async (prodId) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المنتوج؟')) {
      await localDatabase.deleteStoreProduct(prodId);
      showNotice('تم حذف المنتوج من متجرك.');
      await loadData();
    }
  };

  const handleUpgradeStorePack = async (packId) => {
    if (!myStore) return;
    try {
      await localDatabase.upgradeStorePack(myStore.id, packId);
      const chosenPack = getSellerPack(packId);
      storageService.savePackSubscription({
        packId: chosenPack.id,
        packName: chosenPack.nameAr,
        price: chosenPack.price,
        customerName: myStore.ownerName || user?.user_metadata?.full_name || 'مسير المتجر',
        phone: myStore.phone || myStore.whatsapp || '',
        province: myStore.city || '',
        storeId: myStore.id,
      });
      showToast(
        isAr
          ? `مبروك! تم تفعيل ${chosenPack.nameAr} لمتجرك بنجاح.`
          : `Votre boutique est désormais sous le ${chosenPack.nameFr || chosenPack.nameAr}.`,
        'success'
      );
      showNotice(`تمت ترقية باقة متجرك بنجاح إلى ${chosenPack.nameAr}!`);
      setShowGrowPacksModal(false);
      await loadData();
    } catch (err) {
      alert(err.message || 'حدث خطأ أثناء ترقية الباقة');
    }
  };

  const pendingStoreOrdersCount = myStoreOrders.filter((o) => o.status === 'pending').length;

  return (
    <div className="market-page">
      {/* ==================================================================== */}
      {/* APP 2: NAVIGATION TABS & ACTION NOTICES */}
      {/* ==================================================================== */}
      <div className="market-app-header">
        {/* Action Notice Alert */}
        {actionNotice && (
          <div className="market-action-notice">
            <CheckCircle2 size={18} />
            <span>{actionNotice}</span>
          </div>
        )}

        {/* 4 Main Ecosystem Tabs (Marketplace, Community, My Store, My Orders) */}
        <div className="market-nav-tabs">
          <button
            type="button"
            className={`market-tab-btn ${activeTab === 'market' ? 'active' : ''}`}
            onClick={() => switchTab('market')}
          >
            <ShoppingBag size={18} />
            <span>{isAr ? 'السوق الفلاحي' : (isFr ? 'Marché Agricole' : 'Agricultural Marketplace')}</span>
          </button>

          <button
            type="button"
            className={`market-tab-btn ${activeTab === 'community' ? 'active' : ''}`}
            onClick={() => switchTab('community')}
          >
            <Users size={18} />
            <span>{isAr ? 'مجتمع الفلاحين والمنشورات' : (isFr ? 'Communauté Agricole' : 'Farmers Community')}</span>
            <span className="market-tab-count">{posts.length}</span>
          </button>

          <button
            type="button"
            className={`market-tab-btn ${activeTab === 'mystore' ? 'active' : ''}`}
            onClick={() => switchTab('mystore')}
          >
            <Store size={18} />
            <span>{isAr ? 'متجري والطلبيات' : (isFr ? 'Ma Boutique & Ventes' : 'My Store & Orders')}</span>
            {pendingStoreOrdersCount > 0 && (
              <span className="market-tab-badge-amber">
                {pendingStoreOrdersCount} {isAr ? 'طلب جديد' : (isFr ? 'nouvelle commande' : 'new order')}
              </span>
            )}
          </button>

          <button
            type="button"
            className={`market-tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => switchTab('orders')}
          >
            <Package size={18} />
            <span>{isAr ? 'طلباتي ومشترياتي' : (isFr ? 'Mes Achats & Commandes' : 'My Purchases & Orders')}</span>
            {myBuyerOrders.length > 0 && (
              <span className="market-tab-count">{myBuyerOrders.length}</span>
            )}
          </button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* TAB 1: MARKETPLACE (السوق الفلاحي) */}
      {/* ==================================================================== */}
      {activeTab === 'market' && (
        <div className="marketplace-tab-view">
          {/* Top Promotional Banners Carousel */}
          <MarketBannersCarousel onOpenSellerPortal={() => switchTab('mystore')} />

          {/* Quick Categories Bar (Inspired by Krishify & Seedz) */}
          <div className="market-categories-scroller">
            <button
              type="button"
              className={`category-pill ${selectedCategory === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('all')}
            >
              <Package size={18} />
              <span>{isAr ? `جميع الأصناف (${allProducts.length})` : (isFr ? `Tous les rayons (${allProducts.length})` : `All Categories (${allProducts.length})`)}</span>
            </button>
            {PRODUCT_CATEGORIES_METADATA.slice(1).map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`category-pill ${selectedCategory === cat.id ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                {getCategoryIcon(cat.id, 18)}
                <span>{isAr ? cat.nameAr : (isFr ? cat.nameFr : cat.nameEn)}</span>
              </button>
            ))}
          </div>

          {/* Search, Region Filter & Sort Controls */}
          <div className="market-filter-row">
            <div className="market-search-input-wrap">
              <Search size={18} />
              <input
                type="text"
                placeholder={
                  isAr
                    ? 'ابحث بالمنتوج، الصنف، بذور، طاقة شمسية، أو اسم المتجر...'
                    : isFr
                    ? 'Rechercher un produit, catégorie, semence, énergie solaire...'
                    : 'Search equipment, seed, solar pump, store name...'
                }
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button type="button" className="search-clear-btn" onClick={() => setSearch('')}>
                  <X size={16} />
                </button>
              )}
            </div>

            <div className="market-dropdowns-group">
              <select
                className="market-select"
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
              >
                {MOROCCAN_REGIONS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {isAr ? r.nameAr : (isFr ? r.nameFr : r.nameEn)}
                  </option>
                ))}
              </select>

              <select
                className="market-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="featured">{isAr ? 'الموصى به (أولوية المتاجر الموثقة VIP)' : (isFr ? 'Recommandé (Boutiques VIP)' : 'Recommended (VIP Stores)')}</option>
                <option value="priceAsc">{isAr ? 'السعر: من الأقل إلى الأعلى' : (isFr ? 'Prix : croissant' : 'Price: low to high')}</option>
                <option value="priceDesc">{isAr ? 'السعر: من الأعلى إلى الأقل' : (isFr ? 'Prix : décroissant' : 'Price: high to low')}</option>
                <option value="rating">{isAr ? 'الأعلى تقييماً' : (isFr ? 'Mieux notés' : 'Highest Rated')}</option>
              </select>

              <label className="market-stock-toggle">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                />
                <span>{isAr ? 'متوفر بالمخزون فقط' : (isFr ? 'En stock uniquement' : 'In stock only')}</span>
              </label>
            </div>
          </div>

          {/* Products Grid */}
          <div className="market-products-grid">
            {filteredProducts.map((p) => {
              const name = getProductName(p, lang);
              const badge = getProductBadge(p, lang);

              return (
                <div
                  key={p.id}
                  className="market-product-card"
                  onClick={() => handleOpenProduct(p)}
                >
                  <div className="card-thumb-wrap">
                    <img src={p.image} alt={name} className="card-thumb-img" />
                    {badge && <span className="card-badge-chip">{badge}</span>}
                  </div>

                  <div className="card-body">
                    {p.storeName && (
                      <div className="card-store-name-row" style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                        <span className="card-store-name" style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>
                          {p.storeName}
                        </span>
                        {p.isVerifiedSeller && <InstagramVerifiedBadge size={14} />}
                      </div>
                    )}
                    <h3 className="card-title">
                      {name}
                    </h3>

                    <div className="card-price-row">
                      <div className="card-price-wrap">
                        <span className="card-price-val">{p.price}</span>
                        <span className="card-price-unit">{isAr ? 'درهم' : 'MAD'}</span>
                      </div>
                      <span className={`card-stock-tag ${p.inStock ? 'in' : 'out'}`}>
                        {p.inStock
                          ? (isAr ? `متوفر (${p.stockCount || 10})` : (isFr ? `En stock (${p.stockCount || 10})` : `In stock (${p.stockCount || 10})`))
                          : (isAr ? 'نفذ المخزون' : (isFr ? 'Épuisé' : 'Out of stock'))}
                      </span>
                    </div>

                    <div className="card-actions-grid">
                      <button
                        type="button"
                        className="card-wa-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleWhatsAppOrder(p, 1);
                        }}
                        title={isAr ? 'طلب مباشر عبر واتساب' : (isFr ? 'Commander via WhatsApp' : 'Order via WhatsApp')}
                      >
                        <MessageCircle size={16} />
                        <span>{isAr ? 'طلب واتساب' : (isFr ? 'WhatsApp' : 'WhatsApp')}</span>
                      </button>

                      <button
                        type="button"
                        className="card-cart-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          addToCart(p, 1);
                        }}
                        title={isAr ? 'إضافة إلى سلة الشراء' : (isFr ? 'Ajouter au panier' : 'Add to cart')}
                      >
                        <ShoppingCart size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: FARMER COMMUNITY FEED (مجتمع الفلاحين والمنشورات) */}
      {/* ==================================================================== */}
      {activeTab === 'community' && (
        <div className="community-tab-view">
          {/* Community Social Header with 3D Tactile Icon */}
          <div className="community-header-banner">
            <div className="comm-header-left">
              <Users3DIcon size={44} />
              <div>
                <h2>{isAr ? 'مجتمع الفلاحين والمنشورات' : (isFr ? 'Communauté & Fil Agricole' : 'Farmer Community & Social Feed')}</h2>
                <p>{isAr ? 'شارك مقالات، تجارب زراعية، واستفسارات مع إخوانك الفلاحين في المغرب' : (isFr ? 'Partagez des articles, des retours d’expérience et des conseils avec la communauté' : 'Share articles, farming practices, and agro tips with fellow Moroccan farmers')}</p>
              </div>
            </div>

            <button
              type="button"
              className="comm-my-profile-btn"
              onClick={() => navigate('/profile')}
              title={isAr ? 'عرض بروفايلي الشخصي ومنشوراتي' : 'Voir mon profil et mes publications'}
            >
              <img
                src={user?.user_metadata?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
                alt="My Avatar"
                className="comm-my-avatar"
              />
              <span>{isAr ? 'بروفايلي الفلاحي' : (isFr ? 'Mon Profil' : 'My Profile')}</span>
            </button>
          </div>

          {/* Create Post Box */}
          <div className="create-post-card">
            <div className="create-post-top">
              <img
                src={
                  user?.user_metadata?.avatar ||
                  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'
                }
                alt="Avatar"
                className="create-post-avatar"
              />
              <div className="create-post-author-meta">
                <strong>{user?.user_metadata?.full_name || (isAdmin ? (isAr ? 'مدير منصة سُقيا' : 'SAQYA Administrator') : (isAr ? 'فلاح سُقيا' : 'SAQYA Farmer'))}</strong>
                <span>@{user?.user_metadata?.username || (isAdmin ? 'saqya_admin' : 'farmer')}</span>
              </div>
            </div>

            <form onSubmit={handleCreatePost}>
              <textarea
                className="create-post-textarea"
                placeholder={
                  isAr
                    ? 'ما الجديد في ضيعتك اليوم؟ شارك تجربة زراعية، نصيحة، سؤال، أو استفسار مع إخوانك الفلاحين...'
                    : isFr
                    ? 'Quoi de neuf sur votre exploitation ? Partagez une astuce, une question ou une expérience...'
                    : 'What’s new on your farm today? Share agricultural advice, questions, or experiences...'
                }
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                rows={3}
                required
              />

              {/* Photo preview if uploaded */}
              {newPostImagePreview && (
                <div className="create-post-image-preview">
                  <img src={newPostImagePreview} alt="Preview" />
                  <button
                    type="button"
                    className="remove-preview-btn"
                    onClick={() => {
                      setNewPostImage(null);
                      setNewPostImagePreview('');
                    }}
                  >
                    <X size={16} />
                  </button>
                </div>
              )}

              <div className="create-post-bottom-bar">
                <div className="create-post-options">
                  <label className="post-upload-photo-btn" title={isAr ? 'إرفاق صورة من الحقل أو المنتوج' : 'Joindre une photo'}>
                    <Image size={18} />
                    <span>{isAr ? 'إرفاق صورة' : (isFr ? 'Joindre une photo' : 'Attach photo')}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      style={{ display: 'none' }}
                    />
                  </label>

                  <select
                    className="post-category-select"
                    value={newPostCategory}
                    onChange={(e) => setNewPostCategory(e.target.value)}
                  >
                    <option value="advice">{isAr ? 'نصيحة وتجربة زراعية' : (isFr ? 'Conseil & Pratique' : 'Agricultural Advice')}</option>
                    <option value="question">{isAr ? 'سؤال واستفسار' : (isFr ? 'Question & Avis' : 'Question & Inquiry')}</option>
                    <option value="crops">{isAr ? 'محصول وموسم' : (isFr ? 'Cultures & Récoltes' : 'Crops & Seasons')}</option>
                    <option value="general">{isAr ? 'عام للنقاش' : (isFr ? 'Discussion Générale' : 'General Discussion')}</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="post-submit-btn"
                  disabled={isSubmittingPost || !newPostContent.trim()}
                >
                  <Send size={16} />
                  <span>
                    {isSubmittingPost
                      ? (isAr ? 'جاري النشر...' : (isFr ? 'Publication...' : 'Publishing...'))
                      : (isAr ? 'نشر المشاركة' : (isFr ? 'Publier' : 'Publish Post'))}
                  </span>
                </button>
              </div>
            </form>
          </div>

          {/* Posts Category Filter Bar */}
          <div className="community-filters-bar">
            <span>{isAr ? 'تصفية المنشورات:' : (isFr ? 'Filtrer les publications :' : 'Filter posts:')}</span>
            <button
              type="button"
              className={`feed-filter-btn ${postCategoryFilter === 'all' ? 'active' : ''}`}
              onClick={() => setPostCategoryFilter('all')}
            >
              {isAr ? 'الكل' : (isFr ? 'Tous' : 'All')}
            </button>
            <button
              type="button"
              className={`feed-filter-btn ${postCategoryFilter === 'advice' ? 'active' : ''}`}
              onClick={() => setPostCategoryFilter('advice')}
            >
              {isAr ? 'نصائح وتجارب' : (isFr ? 'Conseils' : 'Advice')}
            </button>
            <button
              type="button"
              className={`feed-filter-btn ${postCategoryFilter === 'question' ? 'active' : ''}`}
              onClick={() => setPostCategoryFilter('question')}
            >
              {isAr ? 'أسئلة واستفسارات' : (isFr ? 'Questions' : 'Questions')}
            </button>
            <button
              type="button"
              className={`feed-filter-btn ${postCategoryFilter === 'crops' ? 'active' : ''}`}
              onClick={() => setPostCategoryFilter('crops')}
            >
              {isAr ? 'محاصيل ومواسم' : (isFr ? 'Cultures' : 'Crops')}
            </button>
          </div>

          {/* Posts Feed */}
          <div className="community-posts-list">
            {posts.map((post) => {
              const effectiveUserId = user?.id || (isAdmin ? 'usr_admin_master' : 'usr_farmer_guest');
              const isLiked = Array.isArray(post.likes) && post.likes.includes(effectiveUserId);
              const likesCount = Array.isArray(post.likes) ? post.likes.length : 0;
              const commentsCount = Array.isArray(post.comments) ? post.comments.length : 0;
              const showComments = expandedComments[post.id];

              return (
                <div key={post.id} className="feed-post-card">
                  {/* Pinned Official Platform Announcement Banner */}
                  {(post.isOfficial || post.isPinned) && (
                    <div className="feed-pinned-official-ribbon">
                      <Sparkles size={15} color="#eab308" />
                      <span>
                        {isAr
                          ? 'منشور رسمي موثق من إدارة سُقيا ماركت'
                          : isFr
                          ? 'Annonce Officielle Certifiée • Direction SAQYA'
                          : 'Official Certified Announcement • SAQYA Team'}
                      </span>
                    </div>
                  )}

                  {/* Post Header */}
                  <div className="feed-post-header">
                    <div
                      className="feed-author-meta clickable"
                      onClick={() => {
                        if (!post.isOfficial) {
                          navigate(`/profile/${post.authorId || post.authorUsername}`);
                        }
                      }}
                      title={isAr ? 'عرض بروفايل الفلاح ومنشوراته' : 'Voir le profil de l’agriculteur'}
                    >
                      <img
                        src={
                          post.isOfficial
                            ? (post.authorAvatar || '/assets/logo/saqya-logo.svg')
                            : post.authorAvatar ||
                              'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'
                        }
                        alt={post.isOfficial ? 'SAQYA MARKET' : post.authorName}
                        className="feed-author-avatar"
                      />
                      <div>
                        <div className="feed-author-name-row" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <strong>{post.isOfficial ? (isAr ? 'سُقيا ماركت' : 'SAQYA MARKET') : post.authorName}</strong>
                          {(post.isVerified || post.authorIsVerified || post.isOfficial) && (
                            <InstagramVerifiedBadge size={14} title={isAr ? 'حساب موثق' : 'Compte vérifié'} />
                          )}
                          <span className="feed-username">@{post.isOfficial ? 'saqyamarket' : post.authorUsername}</span>
                        </div>
                        <span className="feed-farm-name">{post.authorFarm}</span>
                      </div>
                    </div>

                    <div className="feed-post-tag-time">
                      <span className={`post-category-tag ${post.category}`}>
                        {post.category === 'advice'
                          ? (isAr ? 'نصيحة زراعية' : (isFr ? 'Conseil' : 'Advice'))
                          : post.category === 'question'
                          ? (isAr ? 'استفسار' : (isFr ? 'Question' : 'Question'))
                          : post.category === 'crops'
                          ? (isAr ? 'محصول' : (isFr ? 'Culture' : 'Crops'))
                          : (isAr ? 'منشور عام' : (isFr ? 'Général' : 'General'))}
                      </span>
                      <span className="feed-timestamp">
                        {formatDateLocale(post.createdAt)}
                      </span>
                    </div>
                  </div>

                  {/* Post Content */}
                  <p className="feed-post-text">{post.content}</p>

                  {/* Post Image */}
                  {post.image && (
                    <div className="feed-post-image-wrap">
                      <img src={post.image} alt="Attachment" className="feed-post-img" />
                    </div>
                  )}

                  {/* Engagement Bar */}
                  <div className="feed-post-engagement">
                    <div className="feed-like-action-group" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <button
                        type="button"
                        className={`engagement-btn ${isLiked ? 'liked' : ''}`}
                        onClick={() => handleToggleLike(post.id)}
                        title={isLiked ? (isAr ? 'إلغاء الإعجاب' : 'Je n’aime plus') : (isAr ? 'إعجاب' : 'J’aime')}
                      >
                        <Heart size={18} fill={isLiked ? '#EF4444' : 'none'} color={isLiked ? '#EF4444' : 'currentColor'} />
                      </button>
                      <button
                        type="button"
                        className="feed-likes-counter-btn"
                        onClick={() => setLikersModalPostId(post.id)}
                        title={isAr ? 'عرض قائمة المعجبين بالمنشور' : 'Voir les mentions J’aime'}
                      >
                        {likesCount} {isAr ? 'إعجاب' : (isFr ? (likesCount <= 1 ? 'J\'aime' : 'J\'aimes') : (likesCount <= 1 ? 'Like' : 'Likes'))}
                      </button>
                    </div>

                    <button
                      type="button"
                      className="engagement-btn"
                      onClick={() =>
                        setExpandedComments((prev) => ({
                          ...prev,
                          [post.id]: !prev[post.id],
                        }))
                      }
                    >
                      <MessageCircle size={18} />
                      <span>
                        {commentsCount} {isAr ? 'تعليق' : (isFr ? (commentsCount <= 1 ? 'Commentaire' : 'Commentaires') : (commentsCount <= 1 ? 'Comment' : 'Comments'))}
                      </span>
                    </button>

                    <button
                      type="button"
                      className="engagement-btn share"
                      onClick={() => {
                        const shareText = encodeURIComponent(
                          `منشور فلاحي من ${post.authorName} في سُقيا:\n"${post.content}"`
                        );
                        window.open(`https://wa.me/?text=${shareText}`, '_blank');
                      }}
                    >
                      <Share2 size={18} />
                      <span>{isAr ? 'مشاركة' : (isFr ? 'Partager' : 'Share')}</span>
                    </button>
                  </div>

                  {/* Interactive Comments Section */}
                  {showComments && (
                    <div className="feed-comments-section">
                      {commentsCount > 0 ? (
                        <div className="feed-comments-list">
                          {post.comments.map((comm) => {
                            const commLikes = Array.isArray(comm.likes) ? comm.likes : [];
                            const isCommLiked = commLikes.includes(effectiveUserId);
                            const repliesList = Array.isArray(comm.replies) ? comm.replies : [];
                            const isReplying = activeReplyCommId === comm.id;

                            return (
                              <div key={comm.id} className="comment-block-wrap">
                                <div className="comment-item">
                                  <img
                                    src={
                                      comm.authorAvatar ||
                                      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'
                                    }
                                    alt={comm.authorName}
                                    className="comment-avatar clickable"
                                    onClick={() => navigate(`/profile/${comm.authorId || comm.authorUsername}`)}
                                    title={isAr ? 'عرض بروفايل الفلاح' : 'Voir profil'}
                                  />
                                  <div className="comment-bubble">
                                    <div className="comment-header">
                                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                        <strong
                                          className="clickable"
                                          onClick={() => navigate(`/profile/${comm.authorId || comm.authorUsername}`)}
                                          title={isAr ? 'عرض بروفايل الفلاح' : 'Voir profil'}
                                        >
                                          {comm.authorName}
                                        </strong>
                                        {comm.isVerified && <InstagramVerifiedBadge size={12} />}
                                      </div>
                                      <span>{formatDateLocale(comm.createdAt)}</span>
                                    </div>
                                    <p>{comm.text}</p>
                                    <div className="comment-actions-bar">
                                      <button
                                        type="button"
                                        className={`comment-like-btn ${isCommLiked ? 'liked' : ''}`}
                                        onClick={() => handleToggleCommentLike(post.id, comm.id)}
                                      >
                                        <Heart size={13} fill={isCommLiked ? '#ef4444' : 'none'} color={isCommLiked ? '#ef4444' : 'currentColor'} />
                                        <span>{commLikes.length > 0 ? commLikes.length : ''}</span>
                                      </button>
                                      <button
                                        type="button"
                                        className="comment-reply-btn"
                                        onClick={() => setActiveReplyCommId(isReplying ? null : comm.id)}
                                      >
                                        {isAr ? 'رد' : isFr ? 'Répondre' : 'Reply'}
                                      </button>
                                    </div>
                                  </div>
                                </div>

                                {/* Nested Replies List */}
                                {repliesList.length > 0 && (
                                  <div className="comment-replies-list">
                                    {repliesList.map((rep) => (
                                      <div key={rep.id} className="comment-reply-item">
                                        <img
                                          src={
                                            rep.authorAvatar ||
                                            'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'
                                          }
                                          alt={rep.authorName}
                                          className="reply-avatar clickable"
                                          onClick={() => navigate(`/profile/${rep.authorId || rep.authorUsername}`)}
                                        />
                                        <div className="reply-bubble">
                                          <div className="comment-header">
                                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                              <strong
                                                className="clickable"
                                                onClick={() => navigate(`/profile/${rep.authorId || rep.authorUsername}`)}
                                              >
                                                {rep.authorName}
                                              </strong>
                                              {rep.isVerified && <InstagramVerifiedBadge size={11} />}
                                            </div>
                                            <span>{formatDateLocale(rep.createdAt)}</span>
                                          </div>
                                          <p>{rep.text}</p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {/* Inline Reply Input */}
                                {isReplying && (
                                  <div className="comment-reply-composer">
                                    <input
                                      type="text"
                                      placeholder={
                                        isAr
                                          ? `الرد على @${comm.authorUsername || comm.authorName}...`
                                          : `Répondre à @${comm.authorUsername || comm.authorName}...`
                                      }
                                      value={replyInputs[comm.id] || ''}
                                      onChange={(e) => setReplyInputs({ ...replyInputs, [comm.id]: e.target.value })}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') handleAddCommentReply(post.id, comm.id);
                                      }}
                                      autoFocus
                                    />
                                    <button
                                      type="button"
                                      className="send-reply-btn"
                                      onClick={() => handleAddCommentReply(post.id, comm.id)}
                                    >
                                      <Send size={13} />
                                      <span>{isAr ? 'إرسال' : 'Envoyer'}</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="no-comments-hint">{isAr ? 'كن أول من يشارك بتعليق على هذا المنشور!' : (isFr ? 'Soyez le premier à commenter cette publication !' : 'Be the first to comment on this post!')}</p>
                      )}

                      {/* Add Comment Input */}
                      <div className="add-comment-row">
                        <input
                          type="text"
                          placeholder={isAr ? 'اكتب تعليقك أو نصيحتك هنا...' : (isFr ? 'Écrivez votre commentaire ici...' : 'Write your comment here...')}
                          value={commentInputs[post.id] || ''}
                          onChange={(e) =>
                            setCommentInputs({
                              ...commentInputs,
                              [post.id]: e.target.value,
                            })
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleAddComment(post.id);
                          }}
                        />
                        <button
                          type="button"
                          className="send-comment-btn"
                          onClick={() => handleAddComment(post.id)}
                        >
                          <Send size={15} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: MY STORE & SELLER DASHBOARD (متجري والطلبيات) */}
      {/* ==================================================================== */}
      {activeTab === 'mystore' && (
        <div className="seller-tab-view">
          {!myStore ? (
            isGuest || !user || user.id === 'guest-user' ? (
              <div className="open-store-hero-card guest-card">
                <div className="open-store-icon" style={{ background: '#fef2f2' }}>
                  <ShieldAlert size={48} color="#ef4444" />
                </div>
                <h2>{isAr ? 'فتح المتجر الفلاحي مخصص للأعضاء المسجلين' : 'Boutique réservée aux membres inscrits'}</h2>
                <p>
                  {isAr
                    ? 'أنت تتصفح حالياً كزائر. لفتح متجر فلاحي خاص بك، نشر المنتجات واستقبال طلبيات المشترين عبر المغرب، يرجى تسجيل الدخول أو إنشاء حساب فلاح مجاناً.'
                    : 'Vous naviguez en mode invité. Pour ouvrir une boutique, exposer vos produits et recevoir des commandes, veuillez créer un compte agriculteur.'}
                </p>
                <button
                  type="button"
                  className="open-store-cta-btn"
                  style={{ background: '#059669' }}
                  onClick={signOut}
                >
                  <UserCircle size={18} />
                  <span>{isAr ? 'تسجيل الدخول بحساب فلاح' : 'Se connecter'}</span>
                </button>
              </div>
            ) : (
              /* Open Store Prompt Card */
              <div className="open-store-hero-card">
                <div className="open-store-icon">
                  <Store size={48} color="#10B981" />
                </div>
                <h2>{isAr ? 'افتح متجرك الفلاحي اليوم في سُقيا ماركت!' : (isFr ? 'Ouvrez votre boutique agricole sur SAQYA MARKET !' : 'Open your agricultural store on SAQYA MARKET today!')}</h2>
                <p>
                  {isAr
                    ? 'انضم إلى شبكة التجار والتعاونيات الفلاحية في المغرب، اعرض منتجاتك، بذورك، ومعداتك لآلاف الفلاحين مباشرة واستقبل الطلبيات على هاتفك مع لوحة تحكم كاملة بالمبيعات.'
                    : isFr
                    ? 'Rejoignez le réseau des commerçants et coopératives agricoles au Maroc, exposez votre matériel et recevez des commandes directes avec un suivi complet.'
                    : 'Join the network of agricultural merchants and cooperatives in Morocco, showcase your equipment, and receive direct farmer orders with full sales control.'}
                </p>
                <button
                  type="button"
                  className="open-store-cta-btn"
                  onClick={() => setShowCreateStoreModal(true)}
                >
                  <Plus size={18} />
                  <span>{isAr ? 'إنشاء متجري مجاناً الآن' : (isFr ? 'Créer ma boutique gratuitement' : 'Create My Store For Free')}</span>
                </button>
              </div>
            )
          ) : (
            /* Existing Store Dashboard */
            <div className="store-dashboard-wrap">
              {/* Store Identity Card */}
              <div className="store-hero-banner">
                <div className="store-hero-left">
                  <img
                    src={
                      myStore.logo && !myStore.logo.includes('photo-1595974482597')
                        ? myStore.logo
                        : DEFAULT_STORE_LOGO
                    }
                    alt={myStore.storeName}
                    className="store-hero-logo"
                    onError={(e) => { e.target.src = DEFAULT_STORE_LOGO; }}
                  />
                  <div>
                    <div className="store-hero-name-row">
                      <h2>{myStore.storeName}</h2>
                      {(myStore.isVerified || myStore.packId === 'vip' || myStore.packId === 'mega_vip' || myStore.packId === 'mega_vip_combo' || user?.user_metadata?.is_verified) && (
                        <span className="store-verified-pill" title={isAr ? 'متجر موثق رسمياً بالشارة الزرقاء' : 'Boutique vérifiée VIP'}>
                          <InstagramVerifiedBadge size={19} />
                          <span>{isAr ? 'موثق رسمياً' : (isFr ? 'Vérifié' : 'Verified')}</span>
                        </span>
                      )}

                      {/* Store Pack Status Badge / Upgrade Call-To-Action */}
                      {myStore.packId && myStore.packId !== 'starter' ? (
                        <button
                          type="button"
                          className="store-pack-pill active-pack-pill"
                          onClick={() => navigate('/ads')}
                          title={isAr ? 'عرض وتعديل الباقات والإعلانات' : 'Voir les offres'}
                        >
                          <Sparkles size={13} />
                          <span>
                            {getSellerPack(myStore.packId)[isAr ? 'nameAr' : (isFr ? 'nameFr' : 'nameEn')] || getSellerPack(myStore.packId).nameAr}
                          </span>
                          {isAr ? <ArrowLeft size={12} /> : <ArrowRight size={12} />}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="store-pack-pill upgrade-pill-btn"
                          onClick={() => navigate('/ads')}
                          title={isAr ? 'استكشاف باقات وعروض الترقية والإعلانات' : 'Découvrir les offres & packs'}
                        >
                          <Sparkles size={13} />
                          <span>{isAr ? 'استكشاف باقات وعروض الترقية' : (isFr ? 'Découvrir les Packs & Ads' : 'Explore Packs & Ads')}</span>
                          {isAr ? <ArrowLeft size={13} /> : <ArrowRight size={13} />}
                        </button>
                      )}
                    </div>

                    {/* Detailed contact items with clear individual icons */}
                    <div className="store-hero-meta-row">
                      {myStore.city && (
                        <span className="store-meta-chip">
                          <MapPin size={13} />
                          <span>{myStore.city}</span>
                        </span>
                      )}
                      {myStore.phone && (
                        <a href={`tel:${myStore.phone}`} className="store-meta-chip store-meta-link">
                          <Phone size={13} />
                          <span dir="ltr">{myStore.phone}</span>
                        </a>
                      )}
                      {myStore.whatsapp && (
                        <a
                          href={`https://wa.me/${myStore.whatsapp.replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="store-meta-chip store-meta-link wa"
                        >
                          <MessageCircle size={13} />
                          <span dir="ltr">{myStore.whatsapp}</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div className="store-hero-actions">
                  <button
                    type="button"
                    className="comm-my-profile-btn store-view-profile-btn"
                    onClick={() => navigate('/profile?mode=store')}
                    title={isAr ? 'عرض صفحة بروفايل متجري الفلاحي' : 'Voir le profil de ma boutique'}
                  >
                    <img
                      src={
                        myStore.logo && !myStore.logo.includes('photo-1595974482597')
                          ? myStore.logo
                          : DEFAULT_STORE_LOGO
                      }
                      alt={myStore.storeName}
                      className="comm-my-avatar"
                      onError={(e) => { e.target.src = DEFAULT_STORE_LOGO; }}
                    />
                    <span>{isAr ? 'بروفايل المتجر' : (isFr ? 'Profil Boutique' : 'Store Profile')}</span>
                  </button>

                  <button
                    type="button"
                    className="store-add-prod-btn"
                    onClick={() => setShowAddProductModal(true)}
                  >
                    <Plus size={16} />
                    <span>{isAr ? 'إضافة منتوج جديد' : (isFr ? 'Ajouter un produit' : 'Add New Product')}</span>
                  </button>
                </div>
              </div>

              {/* 3D Store KPIs */}
              <div className="store-kpis-grid">
                <div className="store-kpi-card">
                  <div className="store-kpi-3d-box">
                    <Kpi3DRevenue size={42} />
                  </div>
                  <div className="store-kpi-text-wrap">
                    <span className="kpi-label">{isAr ? 'حجم المبيعات المحقق' : (isFr ? 'Chiffre d’affaires réalisé' : 'Total Revenue')}</span>
                    <strong className="kpi-val text-emerald">
                      {myStore.totalSalesMAD?.toLocaleString() || 0} {isAr ? 'درهم' : 'MAD'}
                    </strong>
                  </div>
                </div>

                <div className="store-kpi-card">
                  <div className="store-kpi-3d-box">
                    <Kpi3DOrders size={42} />
                  </div>
                  <div className="store-kpi-text-wrap">
                    <span className="kpi-label">{isAr ? 'إجمالي الطلبيات' : (isFr ? 'Total des commandes' : 'Total Orders')}</span>
                    <strong className="kpi-val text-blue">{myStoreOrders.length} {isAr ? 'طلبية' : (isFr ? 'commandes' : 'orders')}</strong>
                  </div>
                </div>

                <div className="store-kpi-card">
                  <div className="store-kpi-3d-box">
                    <Kpi3DPending size={42} />
                  </div>
                  <div className="store-kpi-text-wrap">
                    <span className="kpi-label">{isAr ? 'طلبات في الانتظار' : (isFr ? 'Commandes en attente' : 'Pending Orders')}</span>
                    <strong className="kpi-val text-amber">{pendingStoreOrdersCount} {isAr ? 'طلب' : (isFr ? 'en attente' : 'pending')}</strong>
                  </div>
                </div>

                <div className="store-kpi-card">
                  <div className="store-kpi-3d-box">
                    <Kpi3DProducts size={42} />
                  </div>
                  <div className="store-kpi-text-wrap">
                    <span className="kpi-label">{isAr ? 'المنتجات المعروضة' : (isFr ? 'Produits en vitrine' : 'Listed Products')}</span>
                    <strong className="kpi-val text-violet">{myStoreProducts.length} {isAr ? 'منتوج' : (isFr ? 'produits' : 'products')}</strong>
                  </div>
                </div>
              </div>

              {/* Seller Sub-tabs Switcher */}
              <div className="seller-subtabs-row">
                <button
                  type="button"
                  className={`seller-subtab-btn ${sellerSubTab === 'orders' ? 'active' : ''}`}
                  onClick={() => setSellerSubTab('orders')}
                >
                  <Package size={17} />
                  <span>{isAr ? `طلبيات ورسائل الزبناء (${myStoreOrders.length})` : (isFr ? `Commandes clients (${myStoreOrders.length})` : `Customer Orders (${myStoreOrders.length})`)}</span>
                  {pendingStoreOrdersCount > 0 && (
                    <span className="counter-pill">{pendingStoreOrdersCount}</span>
                  )}
                </button>

                <button
                  type="button"
                  className={`seller-subtab-btn ${sellerSubTab === 'products' ? 'active' : ''}`}
                  onClick={() => setSellerSubTab('products')}
                >
                  <Layers size={17} />
                  <span>{isAr ? `منتجات المتجر (${myStoreProducts.length})` : (isFr ? `Produits de la boutique (${myStoreProducts.length})` : `Store Products (${myStoreProducts.length})`)}</span>
                </button>
              </div>

              {/* Sub-tab 1: Customer Orders (Interactive Loop) */}
              {sellerSubTab === 'orders' && (
                <div className="seller-orders-section">
                  {myStoreOrders.length === 0 ? (
                    <div className="seller-empty-orders">
                      <Package size={44} color="#94A3B8" />
                      <h3>{isAr ? 'لا توجد طلبيات واردة بعد' : (isFr ? 'Aucune commande reçue pour le moment' : 'No incoming orders yet')}</h3>
                      <p>
                        {isAr
                          ? 'عندما يطلب فلاح منتوجاً من متجرك عبر السوق أو عبر واتساب، ستظهر طلبيته هنا فوراً لتأكيدها والتواصل معه!'
                          : isFr
                          ? 'Dès qu’un agriculteur commande un article de votre boutique, il apparaîtra ici instantanément !'
                          : 'When a farmer orders a product from your store, it will appear here instantly for confirmation!'}
                      </p>
                    </div>
                  ) : (
                    <div className="seller-orders-table-wrap">
                      <table className="seller-orders-table">
                        <thead>
                          <tr>
                            <th>{isAr ? 'رقم الطلبية' : (isFr ? 'N° Commande' : 'Order ID')}</th>
                            <th>{isAr ? 'المشتري والتواصل' : (isFr ? 'Acheteur & Contact' : 'Buyer & Contact')}</th>
                            <th>{isAr ? 'المنتوج المطلوب' : (isFr ? 'Produit commandé' : 'Ordered Product')}</th>
                            <th>{isAr ? 'المبلغ الإجمالي' : (isFr ? 'Montant Total' : 'Total Amount')}</th>
                            <th>{isAr ? 'حالة الطلبية' : (isFr ? 'Statut' : 'Status')}</th>
                            <th>{isAr ? 'الإجراءات والرد على الزبون' : (isFr ? 'Actions & Réponse' : 'Actions & Response')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {myStoreOrders.map((ord) => (
                            <tr key={ord.id}>
                              <td>
                                <strong>{ord.id}</strong>
                                <div className="seller-ord-date">
                                  {formatDateLocale(ord.createdAt)}
                                </div>
                              </td>
                              <td>
                                <strong>{ord.buyerName}</strong>
                                <div className="seller-buyer-meta">
                                  <span>{ord.buyerPhone}</span>
                                  <span>• {ord.buyerCity}</span>
                                </div>
                                {ord.buyerNotes && (
                                  <div className="seller-buyer-note">{ord.buyerNotes}</div>
                                )}
                              </td>
                              <td>
                                <strong>{ord.productName}</strong>
                                <div className="seller-qty-sub">{isAr ? 'الكمية: ' : (isFr ? 'Qté : ' : 'Qty: ')}{ord.quantity || 1}</div>
                              </td>
                              <td>
                                <strong className="seller-price-text">
                                  {ord.totalPriceMAD} {isAr ? 'درهم' : 'MAD'}
                                </strong>
                              </td>
                              <td>
                                <span
                                  className={`seller-status-badge ${
                                    ord.status === 'delivered' || ord.status === 'confirmed'
                                      ? 'approved'
                                      : ord.status === 'rejected' || ord.status === 'cancelled'
                                      ? 'rejected'
                                      : 'pending'
                                  }`}
                                >
                                  {ord.status === 'delivered'
                                    ? (isAr ? 'تم التسليم بنجاح' : (isFr ? 'Livrée avec succès' : 'Delivered'))
                                    : ord.status === 'confirmed'
                                    ? (isAr ? 'تم قبول الطلبية' : (isFr ? 'Commande acceptée' : 'Accepted'))
                                    : ord.status === 'rejected'
                                    ? (isAr ? 'مرفوضة / ملغاة' : (isFr ? 'Refusée / Annulée' : 'Rejected / Cancelled'))
                                    : (isAr ? 'قيد المعالجة' : (isFr ? 'En cours' : 'Pending'))}
                                </span>
                              </td>
                              <td>
                                <div className="seller-actions-cell">
                                  {/* Direct WhatsApp to Buyer */}
                                  {ord.buyerPhone && (
                                    <a
                                      href={`https://wa.me/212${ord.buyerPhone.replace(/\D/g, '').replace(/^0/, '')}?text=${encodeURIComponent(
                                        `السلام عليكم أخي ${ord.buyerName}، معكم متجر ${myStore.storeName} بخصوص طلبيتك رقم [${ord.id}] لمنتوج (${ord.productName})...`
                                      )}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="seller-action-btn wa"
                                      title={isAr ? 'مراسلة المشتري على واتساب' : 'WhatsApp'}
                                    >
                                      <MessageCircle size={14} />
                                      <span>{isAr ? 'واتساب' : 'WhatsApp'}</span>
                                    </a>
                                  )}

                                  {/* Accept Button */}
                                  {ord.status === 'pending' && (
                                    <button
                                      type="button"
                                      className="seller-action-btn accept"
                                      onClick={() => handleUpdateOrderStatus(ord.id, 'confirmed')}
                                      title={isAr ? 'قبول الطلبية وإعلام المشتري' : 'Accepter'}
                                    >
                                      <Check size={14} />
                                      <span>{isAr ? 'قبول' : (isFr ? 'Accepter' : 'Accept')}</span>
                                    </button>
                                  )}

                                  {/* Delivered Button */}
                                  {ord.status === 'confirmed' && (
                                    <button
                                      type="button"
                                      className="seller-action-btn deliver"
                                      onClick={() => handleUpdateOrderStatus(ord.id, 'delivered')}
                                      title={isAr ? 'تأكيد تسليم الطلبية واحتساب المبيعات' : 'Marquer comme livré'}
                                    >
                                      <Truck size={14} />
                                      <span>{isAr ? 'تم التسليم' : (isFr ? 'Livré' : 'Delivered')}</span>
                                    </button>
                                  )}

                                  {/* Reject Button */}
                                  {ord.status !== 'rejected' && ord.status !== 'delivered' && (
                                    <button
                                      type="button"
                                      className="seller-action-btn reject"
                                      onClick={() => handleUpdateOrderStatus(ord.id, 'rejected')}
                                      title={isAr ? 'رفض الطلبية' : 'Refuser'}
                                    >
                                      <Ban size={14} />
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Sub-tab 2: Store Products */}
              {sellerSubTab === 'products' && (
                <div className="seller-products-section">
                  <div className="seller-prods-grid">
                    {myStoreProducts.map((p) => (
                      <div key={p.id} className="seller-prod-card">
                        <img src={p.image} alt={p.nameAr} className="seller-prod-thumb" />
                        <div className="seller-prod-info">
                          <h4>{p.nameAr}</h4>
                          <span className="seller-prod-cat">{getCategoryLabel(p.category, lang)}</span>
                          <div className="seller-prod-price-row">
                            <strong>{p.price} {isAr ? 'درهم' : 'MAD'}</strong>
                            <span>{isAr ? 'المخزون: ' : (isFr ? 'Stock : ' : 'Stock: ')}{p.stockCount}</span>
                          </div>
                        </div>
                        <div className="seller-prod-actions">
                          <button
                            type="button"
                            className="seller-delete-prod-btn"
                            onClick={() => handleDeleteProduct(p.id)}
                            title={isAr ? 'حذف المنتوج' : 'Supprimer'}
                          >
                            <X size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Modal: Open Store */}
          {showCreateStoreModal && (
            <div className="market-modal-overlay">
              <div className="market-modal-box">
                <div className="market-modal-header">
                  <h3>{isAr ? 'فتح متجرك الفلاحي الجديد في سُقيا' : (isFr ? 'Ouvrir votre boutique agricole sur SAQYA' : 'Open your new agricultural store on SAQYA')}</h3>
                  <button type="button" onClick={() => setShowCreateStoreModal(false)}>
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleCreateStore} className="market-modal-form">
                  <div className="modal-form-group">
                    <label>{isAr ? 'اسم المتجر أو التعاونية الفلاحية:' : (isFr ? 'Nom de la boutique ou coopérative :' : 'Store or cooperative name:')}</label>
                    <input
                      type="text"
                      required
                      placeholder={isAr ? 'مثال: تعاونية الأطلس للمعدات الفلاحية' : (isFr ? 'Ex: Coopérative Atlas Matériel' : 'Ex: Atlas Agricultural Supplies')}
                      value={newStore.storeName}
                      onChange={(e) => setNewStore({ ...newStore, storeName: e.target.value })}
                    />
                  </div>

                  <div className="modal-form-group">
                    <label>{isAr ? 'المدينة أو الإقليم:' : (isFr ? 'Ville ou région :' : 'City or region:')}</label>
                    <select
                      value={newStore.city}
                      onChange={(e) => setNewStore({ ...newStore, city: e.target.value })}
                    >
                      {MOROCCAN_REGIONS.slice(1).map((r) => (
                        <option key={r.id} value={r.nameAr}>
                          {isAr ? r.nameAr : (isFr ? r.nameFr : r.nameEn)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="modal-form-group">
                    <label>{isAr ? 'رقم هاتف الاتصال:' : (isFr ? 'Numéro de téléphone :' : 'Phone number:')}</label>
                    <input
                      type="tel"
                      required
                      placeholder="0661234567"
                      value={newStore.phone}
                      onChange={(e) => setNewStore({ ...newStore, phone: e.target.value })}
                    />
                  </div>

                  <div className="modal-form-group">
                    <label>{isAr ? 'رقم الواتساب للطلبيات:' : (isFr ? 'Numéro WhatsApp :' : 'WhatsApp number:')}</label>
                    <input
                      type="text"
                      placeholder="212661234567"
                      value={newStore.whatsapp}
                      onChange={(e) => setNewStore({ ...newStore, whatsapp: e.target.value })}
                    />
                  </div>

                  <div className="modal-form-group">
                    <label>{isAr ? 'وصف المتجر ونوع المنتجات:' : (isFr ? 'Description de la boutique :' : 'Store description:')}</label>
                    <textarea
                      rows={2}
                      placeholder={isAr ? 'بيع البذور المعتمدة، أنابيب الري بالتنقيط، ومضخات الطاقة الشمسية...' : (isFr ? 'Semences certifiées, tuyaux goutte-à-goutte, pompes solaires...' : 'Certified seeds, drip tubing, solar pumps...')}
                      value={newStore.description}
                      onChange={(e) => setNewStore({ ...newStore, description: e.target.value })}
                    />
                  </div>

                  <div className="market-modal-actions">
                    <button
                      type="button"
                      className="modal-cancel-btn"
                      onClick={() => setShowCreateStoreModal(false)}
                    >
                      {isAr ? 'إلغاء' : (isFr ? 'Annuler' : 'Cancel')}
                    </button>
                    <button type="submit" className="modal-submit-btn">
                      {isAr ? 'تأكيد وفتح المتجر فوراً' : (isFr ? 'Créer ma boutique' : 'Open Store Now')}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Modal: Add Product */}
          {showAddProductModal && (
            <div className="market-modal-overlay">
              <div className="market-modal-box">
                <div className="market-modal-header">
                  <h3>{isAr ? 'إضافة منتوج فلاحي جديد لمتجرك' : (isFr ? 'Ajouter un nouveau produit agricole' : 'Add New Agricultural Product')}</h3>
                  <button type="button" onClick={() => setShowAddProductModal(false)}>
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleAddProduct} className="market-modal-form">
                  <div className="modal-form-group">
                    <label>{isAr ? 'اسم المنتوج بالعربية:' : (isFr ? 'Nom du produit :' : 'Product name:')}</label>
                    <input
                      type="text"
                      required
                      placeholder={isAr ? 'مثال: بذور القمح الصلب كاريوم 50 كغ' : (isFr ? 'Ex: Semences de blé dur 50 kg' : 'Ex: Certified durum wheat seeds 50 kg')}
                      value={newProd.nameAr}
                      onChange={(e) => setNewProd({ ...newProd, nameAr: e.target.value })}
                    />
                  </div>

                  <div className="modal-form-row">
                    <div className="modal-form-group">
                      <label>{isAr ? 'الصنف:' : (isFr ? 'Catégorie :' : 'Category:')}</label>
                      <select
                        value={newProd.category}
                        onChange={(e) => setNewProd({ ...newProd, category: e.target.value })}
                      >
                        {PRODUCT_CATEGORIES_METADATA.slice(1).map((c) => (
                          <option key={c.id} value={c.id}>
                            {isAr ? c.nameAr : (isFr ? c.nameFr : c.nameEn)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="modal-form-group">
                      <label>{isAr ? 'السعر (بالدرهم):' : (isFr ? 'Prix (MAD) :' : 'Price (MAD):')}</label>
                      <input
                        type="number"
                        required
                        min="1"
                        placeholder="450"
                        value={newProd.price}
                        onChange={(e) => setNewProd({ ...newProd, price: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="modal-form-row">
                    <div className="modal-form-group">
                      <label>{isAr ? 'الكمية المتوفرة بالمخزون:' : (isFr ? 'Quantité en stock :' : 'Quantity in stock:')}</label>
                      <input
                        type="number"
                        min="1"
                        value={newProd.stockCount}
                        onChange={(e) => setNewProd({ ...newProd, stockCount: e.target.value })}
                      />
                    </div>

                    <div className="modal-form-group">
                      <label>{isAr ? 'الضمان أو شهادة الجودة:' : (isFr ? 'Garantie / Certification :' : 'Warranty / Certification:')}</label>
                      <input
                        type="text"
                        placeholder={isAr ? 'ضمان سنة / شهادة جودة' : (isFr ? 'Garantie 1 an / Certifié' : '1-Year Warranty / Certified')}
                        value={newProd.warrantyAr}
                        onChange={(e) => setNewProd({ ...newProd, warrantyAr: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="modal-form-group">
                    <label>
                      {isAr ? 'صور المنتوج (من 1 إلى 10 صور):' : (isFr ? 'Photos du produit (1 à 10 photos) :' : 'Product Photos (1 to 10 photos):')}
                    </label>
                    <div className="prod-upload-zone">
                      <label className="prod-upload-dropzone">
                        <Image size={24} color="#10B981" />
                        <span>
                          {isAr
                            ? 'اختر من 1 إلى 10 صور للمنتوج (يمكنك اختيار عدة صور معاً)'
                            : (isFr
                            ? 'Sélectionnez de 1 à 10 photos pour votre produit'
                            : 'Select 1 to 10 product photos')}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleProductPhotosUpload}
                          style={{ display: 'none' }}
                        />
                      </label>
                      <small className="prod-upload-hint">
                        {isAr
                          ? `تم رفع (${prodImages.length}/10 صور). اضغط على علامة النجمة في أي صورة لتحديدها كـ "صورة أساسية" ستظهر في واجهة المتجر والسوق.`
                          : (isFr
                          ? `(${prodImages.length}/10 photos). Cliquez sur l'étoile pour définir la photo principale affichée au catalogue.`
                          : `(${prodImages.length}/10 photos). Click star on any photo to set as main cover in catalog.`)}
                      </small>
                    </div>

                    {prodImages.length > 0 && (
                      <div className="prod-upload-thumbs-grid">
                        {prodImages.map((imgUrl, idx) => {
                          const isPrimary = idx === primaryImageIndex;
                          return (
                            <div key={idx} className={`upload-thumb-item ${isPrimary ? 'primary' : ''}`}>
                              <img src={imgUrl} alt={`Upload ${idx + 1}`} />
                              <div className="thumb-item-controls">
                                <button
                                  type="button"
                                  className={`thumb-primary-btn ${isPrimary ? 'active' : ''}`}
                                  onClick={() => setPrimaryImageIndex(idx)}
                                  title={isAr ? 'تعيين كصورة أساسية' : 'Définir comme principale'}
                                >
                                  <Star size={13} fill={isPrimary ? '#F59E0B' : 'none'} color={isPrimary ? '#F59E0B' : '#FFFFFF'} />
                                  <span>{isPrimary ? (isAr ? 'الأساسية' : 'Principale') : (isAr ? 'اجعلها أساسية' : 'Principale')}</span>
                                </button>
                                <button
                                  type="button"
                                  className="thumb-remove-btn"
                                  onClick={() => handleRemoveProdPhoto(idx)}
                                  title={isAr ? 'حذف هذه الصورة' : 'Supprimer'}
                                >
                                  <X size={13} />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="modal-form-group">
                    <label>{isAr ? 'وصف ومواصفات المنتوج:' : (isFr ? 'Description et caractéristiques :' : 'Product description:')}</label>
                    <textarea
                      rows={2}
                      placeholder={isAr ? 'مواصفات دقيقة تساعد الفلاح على اختيار المنتوج...' : (isFr ? 'Spécifications techniques détaillées...' : 'Technical details and specifications...')}
                      value={newProd.descriptionAr}
                      onChange={(e) => setNewProd({ ...newProd, descriptionAr: e.target.value })}
                    />
                  </div>

                  <div className="market-modal-actions">
                    <button
                      type="button"
                      className="modal-cancel-btn"
                      onClick={() => setShowAddProductModal(false)}
                    >
                      {isAr ? 'إلغاء' : (isFr ? 'Annuler' : 'Cancel')}
                    </button>
                    <button type="submit" className="modal-submit-btn">
                      {isAr ? 'نشر المنتوج بالسوق الآن' : (isFr ? 'Publier le produit' : 'Publish Product Now')}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 4: MY ORDERS & BUYER TRACKING (طلباتي ومشترياتي) */}
      {/* ==================================================================== */}
      {activeTab === 'orders' && (
        <div className="buyer-orders-tab-view">
          <div className="buyer-orders-header">
            <div>
              <h3>{isAr ? 'سجل طلباتي ومشترياتي الفلاحية' : (isFr ? 'Historique de mes achats & commandes' : 'My Purchases & Orders')}</h3>
              <p>{isAr ? 'تتبع مباشر لحالة طلبياتك من المتاجر مع إمكانية التواصل الفوري عبر واتساب' : (isFr ? 'Suivi en direct de l’état de vos commandes auprès des boutiques avec contact WhatsApp direct' : 'Live tracking of your orders from verified agricultural stores with direct WhatsApp support')}</p>
            </div>
          </div>

          {myBuyerOrders.length === 0 ? (
            <div className="buyer-empty-state">
              <Package size={48} color="#94A3B8" />
              <h3>{isAr ? 'لم تقم بأي طلبية بعد' : (isFr ? 'Aucune commande pour le moment' : 'No orders placed yet')}</h3>
              <p>
                {isAr
                  ? 'تصفح المنتجات في السوق واطلب ما تحتاجه ضيعتك من بذور ومعدات، وستظهر حالة طلبك هنا خطوة بخطوة!'
                  : isFr
                  ? 'Parcourez les produits du marché et commandez ce dont votre exploitation a besoin !'
                  : 'Browse products in the marketplace and order what your farm needs!'}
              </p>
              <button
                type="button"
                className="buyer-browse-cta-btn"
                onClick={() => switchTab('market')}
              >
                <ShoppingBag size={16} />
                <span>{isAr ? 'تصفح سوق سُقيا الآن' : (isFr ? 'Explorer le marché SAQYA' : 'Browse SAQYA Market Now')}</span>
              </button>
            </div>
          ) : (
            <div className="buyer-orders-list">
              {myBuyerOrders.map((ord) => {
                const statusMeta = {
                  pending: {
                    label: isAr ? 'قيد مراجعة التاجر' : (isFr ? 'En attente du vendeur' : 'Awaiting Seller Review'),
                    cls: 'pending',
                    msg: isAr ? 'طلبك وصل إلى التاجر وهو بصدد مراجعته وتأكيد التوفر.' : (isFr ? 'Votre commande est en cours de validation par le vendeur.' : 'Your order is being reviewed by the seller.'),
                  },
                  confirmed: {
                    label: isAr ? 'تم قبول الطلبية من طرف التاجر' : (isFr ? 'Commande acceptée par le vendeur' : 'Order Accepted by Seller'),
                    cls: 'confirmed',
                    msg: isAr ? 'وافق التاجر على طلبك ويجري تجهيز شحنتك.' : (isFr ? 'Le vendeur a confirmé votre commande et prépare l’envoi.' : 'The seller confirmed your order and is packing your shipment.'),
                  },
                  delivered: {
                    label: isAr ? 'تم التسليم بنجاح' : (isFr ? 'Livrée avec succès' : 'Delivered Successfully'),
                    cls: 'delivered',
                    msg: isAr ? 'تم تسليم طلبيتك بنجاح، شكراً لثقتكم في سُقيا ماركت.' : (isFr ? 'Votre commande a été livrée avec succès.' : 'Your order has been delivered successfully.'),
                  },
                  rejected: {
                    label: isAr ? 'تم إلغاء / رفض الطلب' : (isFr ? 'Commande refusée / annulée' : 'Order Declined / Cancelled'),
                    cls: 'rejected',
                    msg: isAr ? 'تعذر تلبية هذا الطلب (نفاد المخزون أو عدم التوافق).' : (isFr ? 'Impossible de traiter cette commande.' : 'Unable to fulfill this order.'),
                  },
                }[ord.status] || {
                  label: isAr ? 'قيد المعالجة' : (isFr ? 'En cours' : 'Processing'),
                  cls: 'pending',
                  msg: isAr ? 'الطلب قيد المتابعة.' : (isFr ? 'Commande en cours de suivi.' : 'Order is being processed.'),
                };

                return (
                  <div key={ord.id} className="buyer-order-card">
                    <div className="buyer-ord-header">
                      <div>
                        <span className="buyer-ord-id">{isAr ? 'رقم الطلبية: ' : (isFr ? 'N° Commande : ' : 'Order ID: ')}{ord.id}</span>
                        <span className="buyer-ord-date">
                          {formatDateLocale(ord.createdAt)}
                        </span>
                      </div>
                      <span className={`buyer-status-pill ${statusMeta.cls}`}>
                        {statusMeta.label}
                      </span>
                    </div>

                    <div className="buyer-ord-body">
                      <div className="buyer-item-info">
                        <h4>{ord.productName}</h4>
                        <p className="buyer-item-sub">
                          {isAr ? 'الكمية: ' : (isFr ? 'Qté : ' : 'Qty: ')}{ord.quantity || 1} • {isAr ? 'الإجمالي: ' : (isFr ? 'Total : ' : 'Total: ')}<strong>{ord.totalPriceMAD} {isAr ? 'درهم' : 'MAD'}</strong>
                        </p>
                      </div>

                      <div className="buyer-status-explanation">
                        <AlertCircle size={16} />
                        <span>{statusMeta.msg}</span>
                      </div>
                    </div>

                    <div className="buyer-ord-footer">
                      {ord.storeId && (
                        <button
                          type="button"
                          className="buyer-store-profile-btn"
                          onClick={() => setSelectedStoreId(ord.storeId)}
                        >
                          <Store size={15} />
                          <span>{isAr ? 'زيارة بروفايل المتجر المزود' : (isFr ? 'Voir la boutique' : 'Visit Seller Storefront')}</span>
                        </button>
                      )}

                      <a
                        href={`https://wa.me/212661234567?text=${encodeURIComponent(
                          `السلام عليكم، أنا المشتري بخصوص طلبيتي رقم [${ord.id}] لمنتوج (${ord.productName})، بغيت نسول على تقدم التوصيل وشكراً.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="buyer-wa-inquire-btn"
                      >
                        <MessageCircle size={15} />
                        <span>{isAr ? 'استفسار عبر واتساب' : (isFr ? 'Contacter via WhatsApp' : 'Inquire via WhatsApp')}</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* QUICK VIEW PRODUCT MODAL */}
      {/* ==================================================================== */}
      {selectedProduct && (
        <div className="market-modal-overlay" onClick={() => setSelectedProduct(null)}>
          <div className="market-product-modal-box" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="market-modal-close-btn"
              onClick={() => setSelectedProduct(null)}
            >
              <X size={20} />
            </button>

            <div className="prod-modal-grid">
              <div className="prod-modal-gallery">
                <div className="prod-gallery-main-wrap">
                  <img
                    src={getProductImages(selectedProduct)[modalImageIndex] || selectedProduct.image}
                    alt={getProductName(selectedProduct, lang)}
                    className="prod-gallery-main-img"
                  />
                  {getProductBadge(selectedProduct, lang) && (
                    <span className="modal-badge">{getProductBadge(selectedProduct, lang)}</span>
                  )}
                  {getProductImages(selectedProduct).length > 1 && (
                    <>
                      <span className="prod-gallery-counter">
                        {modalImageIndex + 1} / {getProductImages(selectedProduct).length}
                      </span>
                      <button
                        type="button"
                        className="prod-gallery-nav-btn prev"
                        onClick={(e) => {
                          e.stopPropagation();
                          const imgs = getProductImages(selectedProduct);
                          setModalImageIndex((prev) => (prev > 0 ? prev - 1 : imgs.length - 1));
                        }}
                        aria-label="Previous"
                      >
                        <ChevronLeft size={22} />
                      </button>
                      <button
                        type="button"
                        className="prod-gallery-nav-btn next"
                        onClick={(e) => {
                          e.stopPropagation();
                          const imgs = getProductImages(selectedProduct);
                          setModalImageIndex((prev) => (prev < imgs.length - 1 ? prev + 1 : 0));
                        }}
                        aria-label="Next"
                      >
                        <ChevronRight size={22} />
                      </button>
                    </>
                  )}
                </div>

                {getProductImages(selectedProduct).length > 1 && (
                  <div className="prod-gallery-thumbs-tray">
                    {getProductImages(selectedProduct).map((imgUrl, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className={`prod-thumb-chip ${idx === modalImageIndex ? 'active' : ''}`}
                        onClick={() => setModalImageIndex(idx)}
                      >
                        <img src={imgUrl} alt={`Thumbnail ${idx + 1}`} />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="prod-modal-details">
                {selectedProduct.storeName && (
                  <div className="prod-modal-store-tag">
                    <Store size={16} />
                    {selectedProduct.storeId ? (
                      <button
                        type="button"
                        className="prod-modal-store-btn"
                        onClick={() => {
                          const sid = selectedProduct.storeId;
                          setSelectedProduct(null);
                          setSelectedStoreId(sid);
                        }}
                        title={isAr ? 'زيارة صفحة المتجر' : (isFr ? 'Visiter la boutique' : 'Visit Store')}
                      >
                        <span>{selectedProduct.storeName}</span>
                        {selectedProduct.isVerifiedSeller && (
                          <BadgeCheck size={16} color="#2563EB" fill="#2563EB" />
                        )}
                      </button>
                    ) : (
                      <span className="prod-modal-store-name">
                        {selectedProduct.storeName}
                        {selectedProduct.isVerifiedSeller && (
                          <BadgeCheck size={16} color="#2563EB" fill="#2563EB" />
                        )}
                      </span>
                    )}
                    {selectedProduct.sellerCity && (
                      <span className="prod-modal-store-city">• {selectedProduct.sellerCity}</span>
                    )}
                  </div>
                )}

                <h2>{getProductName(selectedProduct, lang)}</h2>
                <p className="prod-modal-desc">
                  {getProductDesc(selectedProduct, lang)}
                </p>

                <div className="prod-modal-price-box">
                  <span className="price-val">{selectedProduct.price}</span>
                  <span className="price-unit">{isAr ? 'درهم مغربي' : 'MAD'}</span>
                  <span className="stock-info">
                    {selectedProduct.inStock
                      ? (isAr ? `متوفر بالمخزون (${selectedProduct.stockCount || 10} قطعة)` : (isFr ? `En stock (${selectedProduct.stockCount || 10} pièces)` : `In stock (${selectedProduct.stockCount || 10} units)`))
                      : (isAr ? 'غير متوفر حالياً' : (isFr ? 'Rupture de stock' : 'Out of stock'))}
                  </span>
                </div>

                {getProductWarranty(selectedProduct, lang) && (
                  <div className="prod-modal-warranty">
                    <ShieldCheck size={16} color="#10B981" />
                    <span>{getProductWarranty(selectedProduct, lang)}</span>
                  </div>
                )}

                {/* Quantity selector */}
                <div className="prod-modal-qty-row">
                  <span>{isAr ? 'الكمية المطلوبة:' : (isFr ? 'Quantité requise :' : 'Required quantity:')}</span>
                  <div className="qty-counter">
                    <button
                      type="button"
                      onClick={() => setModalQty(Math.max(1, modalQty - 1))}
                    >
                      <Minus size={14} />
                    </button>
                    <span>{modalQty}</span>
                    <button type="button" onClick={() => setModalQty(modalQty + 1)}>
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                {/* Actions */}
                <div className="prod-modal-actions-row">
                  <button
                    type="button"
                    className="modal-wa-order-btn"
                    onClick={() => {
                      handleWhatsAppOrder(selectedProduct, modalQty);
                      setSelectedProduct(null);
                    }}
                  >
                    <MessageCircle size={18} />
                    <span>{isAr ? `طلب مباشر عبر واتساب (${selectedProduct.price * modalQty} درهم)` : (isFr ? `Commander via WhatsApp (${selectedProduct.price * modalQty} MAD)` : `Order via WhatsApp (${selectedProduct.price * modalQty} MAD)`)}</span>
                  </button>

                  <button
                    type="button"
                    className="modal-add-cart-btn"
                    onClick={() => {
                      addToCart(selectedProduct, modalQty);
                      setSelectedProduct(null);
                      showNotice(isAr ? `تمت إضافة ${modalQty} من ${getProductName(selectedProduct, lang)} إلى السلة.` : `Ajouté au panier (${modalQty}x).`);
                    }}
                  >
                    <ShoppingCart size={18} />
                    <span>{isAr ? 'إضافة للسلة' : (isFr ? 'Ajouter au panier' : 'Add to Cart')}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Seller Storefront Modal */}
      {selectedStoreId && (
        <SellerStorefrontModal
          storeId={selectedStoreId}
          onClose={() => setSelectedStoreId(null)}
          onAddToCart={addToCart}
          onProductClick={(p) => {
            setSelectedStoreId(null);
            handleOpenProduct(p);
          }}
        />
      )}

      {/* Farmer Personal Profile Modal (Social Media Profile) */}
      {selectedFarmerProfile && (
        <FarmerProfileModal
          farmer={selectedFarmerProfile}
          currentUser={user}
          isAdmin={isAdmin}
          onClose={() => setSelectedFarmerProfile(null)}
          onOpenStore={(storeId) => setSelectedStoreId(storeId)}
          onPostUpdated={loadData}
        />
      )}

      {/* ==================================================================== */}
      {/* SAQYA GROW: Seller Subscription Packs & Store Upgrades */}
      {/* ==================================================================== */}
      {showGrowPacksModal && (
        <div className="market-modal-overlay" onClick={() => setShowGrowPacksModal(false)}>
          <div className="grow-store-packs-modal" onClick={(e) => e.stopPropagation()}>
            <div className="grow-store-modal-header">
              <div>
                <span className="grow-store-pill">SAQYA GROW</span>
                <h3>{isAr ? 'باقات ترقية المتاجر الفلاحية (SAQYA GROW)' : (isFr ? 'Forfaits d’évolution boutiques (SAQYA GROW)' : 'Store Upgrade Packs (SAQYA GROW)')}</h3>
                <p>{isAr ? 'اختر الباقة المناسبة لتوسيع نشاط متجرك، رفع الحد اليومي للمنتجات، والحصول على شارة التوثيق والترتيب الأول' : (isFr ? 'Choisissez le forfait adapté pour développer votre boutique, augmenter votre limite quotidienne et obtenir le badge vérifié' : 'Choose the best pack to scale your store, increase daily product limits, and unlock priority VIP ranking')}</p>
              </div>
              <button type="button" className="grow-store-close-btn" onClick={() => setShowGrowPacksModal(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="grow-store-cards-row">
              {/* Basic Starter */}
              <div className={`grow-store-mini-card ${myStore?.packId === 'starter' ? 'current' : ''}`}>
                <div className="mini-card-header">
                  <span className="mini-tier-tag">{isAr ? 'باقة الانطلاق' : (isFr ? 'Forfait Lancement' : 'Starter Pack')}</span>
                  {myStore?.packId === 'starter' && <span className="current-badge">{isAr ? 'باقتك الحالية' : (isFr ? 'Votre forfait' : 'Current Pack')}</span>}
                </div>
                <div className="mini-price">
                  <strong>149</strong>
                  <small>{isAr ? 'درهم / شهر' : 'MAD / mois'}</small>
                </div>
                <ul className="mini-features">
                  <li><Check size={14} /> {isAr ? '3 منتجات جديدة يومياً' : (isFr ? '3 nouveaux produits par jour' : '3 new products daily')}</li>
                  <li><Check size={14} /> {isAr ? 'واجهة متجر قياسية' : (isFr ? 'Vitrine de boutique standard' : 'Standard storefront')}</li>
                  <li><Check size={14} /> {isAr ? 'ظهور قياسي بالكتالوج' : (isFr ? 'Visibilité standard au catalogue' : 'Standard catalog listing')}</li>
                  <li><Check size={14} /> {isAr ? 'زر واتساب مباشر للطلبات' : (isFr ? 'Bouton WhatsApp direct' : 'Direct WhatsApp button')}</li>
                </ul>
                <button
                  type="button"
                  className="mini-upgrade-btn"
                  disabled={myStore?.packId === 'starter'}
                  onClick={() => handleUpgradeStorePack('starter')}
                >
                  {myStore?.packId === 'starter' ? (isAr ? 'باقتك الحالية' : (isFr ? 'Votre forfait' : 'Current Pack')) : (isAr ? 'تفعيل باقة Starter' : (isFr ? 'Activer Starter' : 'Activate Starter'))}
                </button>
              </div>

              {/* Professional Pro */}
              <div className={`grow-store-mini-card pro-card ${myStore?.packId === 'pro' ? 'current' : ''}`}>
                <div className="recommended-ribbon">
                  <Sparkles size={11} />
                  <span>{isAr ? 'الموصى بها' : (isFr ? 'Recommandé' : 'Recommended')}</span>
                </div>
                <div className="mini-card-header">
                  <span className="mini-tier-tag pro-tag">{isAr ? 'باقة المحترف' : (isFr ? 'Forfait Pro' : 'Pro Pack')}</span>
                  {myStore?.packId === 'pro' && <span className="current-badge">{isAr ? 'باقتك الحالية' : (isFr ? 'Votre forfait' : 'Current Pack')}</span>}
                </div>
                <div className="mini-price">
                  <strong>299</strong>
                  <small>{isAr ? 'درهم / شهر' : 'MAD / mois'}</small>
                </div>
                <ul className="mini-features">
                  <li><Check size={14} /> {isAr ? '5 منتجات جديدة يومياً' : (isFr ? '5 nouveaux produits par jour' : '5 new products daily')}</li>
                  <li><Check size={14} /> {isAr ? 'أسبقية ظهور أمام الحسابات العادية' : (isFr ? 'Priorité d’affichage sur le catalogue' : 'Priority ranking above standard listings')}</li>
                  <li><Check size={14} /> {isAr ? 'لوحة تحكم متقدمة بالأرباح والطلبات' : (isFr ? 'Tableau de bord avancé des ventes' : 'Advanced sales and orders dashboard')}</li>
                  <li><Check size={14} /> {isAr ? 'تخصيص الهوية وشعار المتجر' : (isFr ? 'Personnalisation de la marque' : 'Custom store branding and logo')}</li>
                </ul>
                <button
                  type="button"
                  className="mini-upgrade-btn pro-btn"
                  disabled={myStore?.packId === 'pro'}
                  onClick={() => handleUpgradeStorePack('pro')}
                >
                  {myStore?.packId === 'pro' ? (isAr ? 'باقتك الحالية' : (isFr ? 'Votre forfait' : 'Current Pack')) : (isAr ? 'ترقية إلى Pro (299 د.م)' : (isFr ? 'Passer à Pro (299 MAD)' : 'Upgrade to Pro (299 MAD)'))}
                </button>
              </div>

              {/* Premium VIP */}
              <div className={`grow-store-mini-card vip-card ${myStore?.packId === 'vip' ? 'current' : ''}`}>
                <div className="mini-card-header">
                  <span className="mini-tier-tag vip-tag">
                    <BadgeCheck size={13} style={{ display: 'inline', marginInlineEnd: 4 }} />
                    {isAr ? 'باقة النخبة VIP' : (isFr ? 'Forfait Élite VIP' : 'VIP Elite Pack')}
                  </span>
                  {myStore?.packId === 'vip' && <span className="current-badge">{isAr ? 'باقتك الحالية' : (isFr ? 'Votre forfait' : 'Current Pack')}</span>}
                </div>
                <div className="mini-price">
                  <strong>499</strong>
                  <small>{isAr ? 'درهم / شهر' : 'MAD / mois'}</small>
                </div>
                <ul className="mini-features">
                  <li><Check size={14} /> {isAr ? '10 منتجات جديدة يومياً' : (isFr ? '10 nouveaux produits par jour' : '10 new products daily')}</li>
                  <li><Check size={14} /> {isAr ? 'الشارة الزرقاء الموثقة للمتجر والمنتجات' : (isFr ? 'Badge bleu vérifié pour boutique et articles' : 'Blue verified badge for store & products')}</li>
                  <li><Check size={14} /> {isAr ? 'صدارة مطلقة في محرك البحث (#1)' : (isFr ? 'Positionnement numéro 1 dans les recherches' : 'Absolute #1 ranking in search results')}</li>
                  <li><Check size={14} /> {isAr ? 'دعم فني وتجاري هاتفي 7/7' : (isFr ? 'Assistance prioritaire 7j/7' : 'Priority phone & technical support 7/7')}</li>
                </ul>
                <button
                  type="button"
                  className="mini-upgrade-btn vip-btn"
                  disabled={myStore?.packId === 'vip'}
                  onClick={() => handleUpgradeStorePack('vip')}
                >
                  {myStore?.packId === 'vip' ? (isAr ? 'باقتك الحالية' : (isFr ? 'Votre forfait' : 'Current Pack')) : (isAr ? 'ترقية إلى VIP (499 د.م)' : (isFr ? 'Passer à VIP (499 MAD)' : 'Upgrade to VIP (499 MAD)'))}
                </button>
              </div>
            </div>

            {/* Ads Banner Booster */}
            <div className="grow-store-ads-banner">
              <div className="ads-banner-content">
                <div className="ads-tag-row">
                  <span className="ads-pill">{isAr ? 'إعلانات ممولة • SPONSORED ADS' : (isFr ? 'PUBLICITÉS SPONSORISÉES' : 'SPONSORED ADS')}</span>
                  <span className="ads-price">{isAr ? '399 درهم / شهر' : '399 MAD / mois'}</span>
                </div>
                <h4>{isAr ? 'حملة البانر الإعلاني العريض في واجهة السوق (Carousel Billboard)' : (isFr ? 'Campagne bannière publicitaire en vitrine (Grand Carousel)' : 'Promotional Carousel Billboard Campaign')}</h4>
                <p>{isAr ? 'ضع عروضك الحصرية ومنتجات متجرك في صدارة الشاشة الرئيسية أمام آلاف الفلاحين يومياً مع رابط مباشر لمتجرك.' : (isFr ? 'Affichez vos offres exclusives en tête de page devant des milliers d’agriculteurs avec lien direct vers votre boutique.' : 'Showcase your exclusive offers at the top of the marketplace before thousands of farmers daily with direct store links.')}</p>
              </div>
              <button
                type="button"
                className="ads-upgrade-btn"
                onClick={() => handleUpgradeStorePack('ads_banner')}
              >
                <span>{isAr ? 'حجز حملة إعلانية (399 د.م)' : (isFr ? 'Réserver la campagne (399 MAD)' : 'Book Ad Campaign (399 MAD)')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Post Likers List Modal Popup */}
      {likersModalPostId && (
        <LikersModal
          postId={likersModalPostId}
          onClose={() => setLikersModalPostId(null)}
        />
      )}
    </div>
  );
}
