import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Store,
  DollarSign,
  TrendingUp,
  Package,
  ShoppingCart,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  BadgeCheck,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Upload,
  Clock,
  Phone,
  MessageCircle,
  Check,
  ShieldAlert,
  Zap,
  Eye,
  Truck,
  XCircle,
  Camera,
  Calendar,
  User,
  MapPin,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import localDatabase from '../../services/localDatabase';
import { SELLER_PACKS, getSellerPack, getPackName, getPackFeatures } from '../../data/sellerPacks';
import SellerStorefrontModal from '../../components/market/SellerStorefrontModal';
import './SellerPortal.css';

export default function SellerPortal() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language || 'ar';
  const isAr = lang.startsWith('ar');
  const isFr = lang.startsWith('fr');
  const isEn = lang.startsWith('en');
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin } = useAuth();

  const [loading, setLoading] = useState(true);
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [activeTab, setActiveTab] = useState('products'); // 'products' | 'orders'
  const [sellerOrders, setSellerOrders] = useState([]);

  // Modals
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showEditStoreModal, setShowEditStoreModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  // New Store Form State
  const [newStoreData, setNewStoreData] = useState({
    storeName: '',
    ownerName: user?.user_metadata?.full_name || '',
    phone: user?.user_metadata?.phone || '',
    whatsapp: user?.user_metadata?.phone || '',
    city: user?.user_metadata?.province || 'Agadir / تارودانت',
    category: 'irrigation',
    bio: '',
    logo: 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=200&q=80',
    packId: 'starter',
  });

  // New Product Form State
  const [productForm, setProductForm] = useState({
    nameAr: '',
    nameFr: '',
    nameEn: '',
    category: 'irrigation',
    price: '',
    stockCount: 10,
    descriptionAr: '',
    image: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=600&q=80',
  });

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Fetch Store, Products, and Real Orders
  const loadStoreData = async () => {
    setLoading(true);
    if (user?.id) {
      let myStore = await localDatabase.getStoreByUserId(user.id);
      // If none for this user, check if user is admin or fallback
      if (!myStore && user.email === 'admin@saqya.ma') {
        const stores = await localDatabase.getStores();
        myStore = stores[0]; // demo preview for master admin
      }
      setStore(myStore);

      if (myStore) {
        const storeProds = await localDatabase.getStoreProducts(myStore.id);
        setProducts(storeProds);

        const orders = await localDatabase.getSellerOrders(myStore.id);
        setSellerOrders(orders);
      }
    }
    setLoading(false);
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    await localDatabase.updateStoreOrderStatus(orderId, newStatus);
    setSuccessMsg(
      newStatus === 'confirmed'
        ? 'تم تأكيد الطلبية بنجاح'
        : newStatus === 'delivered'
        ? 'تم تسجيل تسليم الطلبية وإضافة الأرباح لمبيعاتك'
        : 'تم تحديث حالة الطلبية'
    );
    await loadStoreData();
  };

  const handleContactBuyerWhatsApp = (order) => {
    if (!order.buyerPhone) {
      alert('رقم هاتف المشتري غير متوفر');
      return;
    }
    const cleanPhone = order.buyerPhone.replace(/\D/g, '').replace(/^0/, '212');
    const msg = `السلام عليكم ورحمة الله أخي ${order.buyerName || 'الكريم'}، معكم متجر [${store?.storeName}] في منصة سُقيا. تواصلنا معكم بخصوص طلبيتكم رقم #${order.id} الخاصة بـ [${order.productName}] (الكمية: ${order.quantity} | الإجمالي: ${order.totalPriceMAD} درهم). المرجو تأكيد العنوان وموعد التسليم.`;
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const handleProductImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setProductForm((prev) => ({ ...prev, image: ev.target.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleStoreImageUpload = (field, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setStore((prev) => ({ ...prev, [field]: ev.target.result }));
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    loadStoreData();
  }, [user]);

  // Current Pack Details
  const currentPack = useMemo(() => {
    return getSellerPack(store?.packId);
  }, [store?.packId]);

  // Handle Create Store
  const handleCreateStore = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      if (!newStoreData.storeName.trim() || !newStoreData.phone.trim()) {
        setErrorMsg('يرجى كتابة اسم المتجر ورقم الهاتف للتواصل.');
        return;
      }

      const created = await localDatabase.createStore({
        userId: user?.id || 'farmer_custom_' + Date.now(),
        ...newStoreData,
      });

      setStore(created);
      setSuccessMsg('تم إنشاء طلب متجرك بنجاح! طلبك الآن قيد المصادقة الفورية من الإدارة.');
    } catch (err) {
      setErrorMsg(err.message || 'حدث خطأ أثناء إنشاء المتجر');
    }
  };

  // Handle Add Product
  const handleAddProduct = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      if (!productForm.nameAr.trim() || !productForm.price) {
        setErrorMsg('يرجى تحديد اسم المنتوج وسعره بالدرهم.');
        return;
      }

      await localDatabase.addStoreProduct({
        storeId: store.id,
        ...productForm,
      });

      setShowAddProductModal(false);
      setProductForm({
        nameAr: '',
        nameFr: '',
        nameEn: '',
        category: 'irrigation',
        price: '',
        stockCount: 10,
        descriptionAr: '',
        image: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=600&q=80',
      });
      setSuccessMsg('تمت إضافة المنتوج بنجاح إلى متجرك وسوق سُقيا!');
      await loadStoreData();
    } catch (err) {
      setErrorMsg(err.message || 'فشلت إضافة المنتوج');
    }
  };

  // Handle Delete Product
  const handleDeleteProduct = async (prodId) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المنتوج من المتجر؟')) {
      await localDatabase.deleteStoreProduct(prodId);
      await loadStoreData();
    }
  };

  // Handle Upgrade Pack
  const handleSelectUpgrade = async (packId) => {
    await localDatabase.upgradeStorePack(store.id, packId);
    setShowUpgradeModal(false);
    setSuccessMsg('مبروك! تم ترقية باقة متجرك بنجاح.');
    await loadStoreData();
  };

  // Handle Update Store Profile
  const handleSaveStoreProfile = async (e) => {
    e.preventDefault();
    await localDatabase.updateStore(store.id, {
      storeName: store.storeName,
      ownerName: store.ownerName,
      phone: store.phone,
      whatsapp: store.whatsapp,
      city: store.city,
      bio: store.bio,
      logo: store.logo,
      banner: store.banner,
    });
    setShowEditStoreModal(false);
    setSuccessMsg('تم تحديث بيانات المتجر بنجاح!');
    await loadStoreData();
  };

  if (loading) {
    return <div className="seller-portal-loading">جاري فتح بوابة التجار الفلاحية...</div>;
  }

  return (
    <div className="seller-portal-page">
      {/* Top Breadcrumb & Navigation */}
      <div className="seller-portal-top-bar">
        <button
          type="button"
          className="seller-back-btn"
          onClick={() => navigate('/market')}
        >
          {isAr ? <ArrowRight size={18} /> : <ArrowLeft size={18} />}
          <span>الرجوع إلى سوق سُقيا</span>
        </button>

        <div className="seller-top-actions">
          {isAdmin && (
            <button
              type="button"
              className="seller-admin-link-btn"
              onClick={() => navigate('/admin')}
            >
              <ShieldAlert size={16} />
              <span>لوحة الإدارة المركزية (Admin)</span>
            </button>
          )}
        </div>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="seller-alert success">
          <CheckCircle2 size={18} />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="seller-alert error">
          <AlertCircle size={18} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* ==================================================================== */}
      {/* STATE 1: USER HAS NO STORE -> ONBOARDING FORM */}
      {/* ==================================================================== */}
      {!store && (
        <div className="seller-onboarding-card">
          <div className="seller-onboarding-hero">
            <div className="seller-hero-badge">
              <Store size={18} />
              <span>سوق سُقيا الفلاحي — بوابة التجار والتعاونيات</span>
            </div>
            <h1 className="seller-hero-title">افتح متجرك الفلاحي وابدأ البيع لآلاف الفلاحين بالمغرب</h1>
            <p className="seller-hero-subtitle">
              أنشئ متجرك الإلكتروني المعتمد في دقائق، اعرض معداتك، بذورك، وأسمدتك، وتواصل مباشرة مع المشترين عبر واتساب ومكالمات مباشرة.
            </p>
          </div>

          <form className="seller-onboarding-form" onSubmit={handleCreateStore}>
            <h3 className="seller-form-heading">معلومات المتجر أو التعاونية</h3>

            <div className="seller-form-grid">
              <div className="seller-field">
                <label>اسم المتجر أو التعاونية *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: تعاونية سوس للمعدات الفلاحية"
                  value={newStoreData.storeName}
                  onChange={(e) =>
                    setNewStoreData({ ...newStoreData, storeName: e.target.value })
                  }
                />
              </div>

              <div className="seller-field">
                <label>اسم المسير أو الفلاح *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: إبراهيم التازي"
                  value={newStoreData.ownerName}
                  onChange={(e) =>
                    setNewStoreData({ ...newStoreData, ownerName: e.target.value })
                  }
                />
              </div>

              <div className="seller-field">
                <label>رقم الهاتف للاتصال المباشر *</label>
                <input
                  type="tel"
                  required
                  placeholder="06XXXXXXXX"
                  value={newStoreData.phone}
                  onChange={(e) =>
                    setNewStoreData({ ...newStoreData, phone: e.target.value })
                  }
                />
              </div>

              <div className="seller-field">
                <label>رقم الواتساب للطلبات السريعة *</label>
                <input
                  type="tel"
                  required
                  placeholder="06XXXXXXXX"
                  value={newStoreData.whatsapp}
                  onChange={(e) =>
                    setNewStoreData({ ...newStoreData, whatsapp: e.target.value })
                  }
                />
              </div>

              <div className="seller-field">
                <label>المدينة والجهة *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: أكادير / تارودانت / سوس ماسة"
                  value={newStoreData.city}
                  onChange={(e) =>
                    setNewStoreData({ ...newStoreData, city: e.target.value })
                  }
                />
              </div>

              <div className="seller-field">
                <label>التخصص الفلاحي الرئيسي *</label>
                <select
                  value={newStoreData.category}
                  onChange={(e) =>
                    setNewStoreData({ ...newStoreData, category: e.target.value })
                  }
                >
                  <option value="irrigation">أنظمة الري الحديث والتنقيط</option>
                  <option value="seeds">الحبوب والبذور والشتلات</option>
                  <option value="fertilizers">الأسمدة البيولوجية والمبيدات</option>
                  <option value="machinery">الآليات والجرارات والمضخات</option>
                  <option value="sensors">الروبوتات وحساسات الطقس الذكية</option>
                  <option value="tools">المعدات اليدوية والتقنية</option>
                </select>
              </div>
            </div>

            <div className="seller-field" style={{ marginTop: 14 }}>
              <label>وصف المتجر ونشاطكم الزراعي</label>
              <textarea
                rows={3}
                placeholder="اكتب نبذة عن المنتجات التي تقدمونها، شهادات الاعتماد ONSSA، ومناطق التوصيل بالمغرب..."
                value={newStoreData.bio}
                onChange={(e) =>
                  setNewStoreData({ ...newStoreData, bio: e.target.value })
                }
              />
            </div>

            {/* Choose Starting Pack */}
            <div className="seller-pack-selector-section">
              <label className="seller-pack-section-title">اختر باقة المتجر التي تناسبك:</label>
              <div className="seller-pack-cards-row">
                {SELLER_PACKS.slice(0, 4).map((p) => (
                  <div
                    key={p.id}
                    className={`seller-pack-card-option ${
                      newStoreData.packId === p.id ? 'selected' : ''
                    }`}
                    onClick={() => setNewStoreData({ ...newStoreData, packId: p.id })}
                  >
                    {p.hasVerifiedBadge && (
                      <span className="pack-verified-chip">
                        <BadgeCheck size={14} />
                        <span>شارة زرقاء</span>
                      </span>
                    )}
                    <h4 className="pack-opt-name">{p.nameAr}</h4>
                    <div className="pack-opt-price">
                      {p.price === 0 ? 'مجاناً' : `${p.price} درهم/شهر`}
                    </div>
                    <p className="pack-opt-limit">حتى {p.dailyProductLimit} منتجات يومياً</p>
                  </div>
                ))}
              </div>
            </div>

            <button type="submit" className="seller-submit-store-btn">
              <Store size={20} />
              <span>تأكيد وإنشاء متجري الآن</span>
            </button>
          </form>
        </div>
      )}

      {/* ==================================================================== */}
      {/* STATE 2: STORE PENDING APPROVAL */}
      {/* ==================================================================== */}
      {store && store.status === 'pending' && (
        <div className="seller-pending-banner">
          <div className="pending-icon-wrap">
            <Clock size={36} color="#F59E0B" />
          </div>
          <div className="pending-text">
            <h2>طلب فتح متجرك قيد المراجعة والمصادقة</h2>
            <p>
              شكراً لتسجيل متجرك <strong>{store.storeName}</strong>. فريق إدارة سُقيا يقوم حالياً بالتحقق من معلوماتكم وتفعيل الحساب.
            </p>
            {isAdmin && (
              <button
                type="button"
                className="pending-quick-approve-btn"
                onClick={async () => {
                  await localDatabase.approveStore(store.id);
                  await loadStoreData();
                }}
              >
                <span>موافقة فورية (حساب المشرف)</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* STATE 3: STORE APPROVED -> FULL DASHBOARD */}
      {/* ==================================================================== */}
      {store && store.status === 'approved' && (
        <div className="seller-dashboard-content">
          {/* Store Profile Card Header */}
          <div className="seller-profile-banner">
            <div className="seller-avatar-wrap">
              <img
                src={store.logo}
                alt={store.storeName}
                className="seller-banner-logo"
              />
              {store.isVerified && (
                <span className="seller-verified-badge" title="بائع معتمد وموثق بالشارة الزرقاء">
                  <BadgeCheck size={20} />
                </span>
              )}
            </div>

            <div className="seller-banner-info">
              <div className="seller-title-flex">
                <h1 className="seller-name">{store.storeName}</h1>
                <span className="seller-status-chip active">متجر نشط ومعتمد</span>
              </div>
              <p className="seller-owner-line">
                المسير: <strong>{store.ownerName}</strong> • {store.city}
              </p>
            </div>

            <div className="seller-banner-actions">
              <button
                type="button"
                className="seller-preview-store-btn"
                onClick={() => setShowPreviewModal(true)}
                title="معاينة كيف يرى الزبائن صفحة متجرك"
              >
                <Eye size={16} />
                <span>معاينة صفحة المتجر (Discord/Web)</span>
              </button>

              <button
                type="button"
                className="seller-edit-store-btn"
                onClick={() => setShowEditStoreModal(true)}
              >
                <Edit2 size={16} />
                <span>تعديل الشعار والغلاف</span>
              </button>
            </div>
          </div>

          {/* KPI Analytics Metric Cards */}
          <div className="seller-kpi-grid">
            <div className="seller-kpi-card sales">
              <div className="kpi-icon-wrap">
                <DollarSign size={24} />
              </div>
              <div className="kpi-data">
                <span className="kpi-label">إجمالي المبيعات المحققة</span>
                <span className="kpi-value">
                  {store.totalSalesMAD?.toLocaleString() || 0}{' '}
                  <span className="kpi-unit">درهم</span>
                </span>
              </div>
            </div>

            <div className="seller-kpi-card profit">
              <div className="kpi-icon-wrap">
                <TrendingUp size={24} />
              </div>
              <div className="kpi-data">
                <span className="kpi-label">صافي الأرباح التقديرية</span>
                <span className="kpi-value">
                  {store.profitMAD?.toLocaleString() || 0}{' '}
                  <span className="kpi-unit">درهم</span>
                </span>
              </div>
            </div>

            <div className="seller-kpi-card items">
              <div className="kpi-icon-wrap">
                <Package size={24} />
              </div>
              <div className="kpi-data">
                <span className="kpi-label">القطع المباعة للزبائن</span>
                <span className="kpi-value">{store.itemsSold || 0}</span>
              </div>
            </div>

            <div className="seller-kpi-card orders">
              <div className="kpi-icon-wrap">
                <ShoppingCart size={24} />
              </div>
              <div className="kpi-data">
                <span className="kpi-label">طلبات الشراء المستلمة</span>
                <span className="kpi-value">{store.ordersCount || 0}</span>
              </div>
            </div>
          </div>

          {/* Active Subscription Pack & Daily Quota Card */}
          <div className="seller-pack-status-card">
            <div className="pack-status-left">
              <div className="pack-icon-pill">
                <Sparkles size={20} color="#F59E0B" />
                <span className="pack-title-text">{currentPack.nameAr}</span>
                {currentPack.hasVerifiedBadge && (
                  <span className="pack-blue-badge">
                    <BadgeCheck size={16} />
                    <span>شارة التوثيق الزرقاء</span>
                  </span>
                )}
              </div>
              <div className="pack-quota-info">
                <span>
                  نشر المنتجات اليوم: <strong>{store.dailyPostsToday || 0}</strong> من{' '}
                  <strong>{currentPack.dailyProductLimit}</strong> منتجات مسموح بها.
                </span>
                <div className="pack-quota-progress">
                  <div
                    className="pack-quota-fill"
                    style={{
                      width: `${Math.min(
                        100,
                        ((store.dailyPostsToday || 0) / currentPack.dailyProductLimit) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              className="pack-upgrade-btn"
              onClick={() => setShowUpgradeModal(true)}
            >
              <Zap size={18} />
              <span>ترقية الباقة لزيادة المبيعات</span>
            </button>
          </div>

          {/* Main Dashboard Navigation Tabs (Products vs Orders & Inquiries) */}
          <div className="seller-main-tabs-row">
            <button
              type="button"
              className={`seller-main-tab ${activeTab === 'products' ? 'active' : ''}`}
              onClick={() => setActiveTab('products')}
            >
              <Package size={18} />
              <span>منتجات المتجر ({products.length})</span>
            </button>

            <button
              type="button"
              className={`seller-main-tab ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              <ShoppingCart size={18} />
              <span>طلبات الشراء والزبناء ({sellerOrders.length})</span>
              {sellerOrders.filter((o) => o.status === 'pending').length > 0 && (
                <span className="seller-tab-badge">
                  {sellerOrders.filter((o) => o.status === 'pending').length} جديد
                </span>
              )}
            </button>
          </div>

          {/* TAB 1: PRODUCTS MANAGEMENT */}
          {activeTab === 'products' && (
            <div className="seller-products-management">
              <div className="seller-section-header">
                <div className="seller-section-title-wrap">
                  <h2>منتجات متجري المعروضة بالسوق ({products.length})</h2>
                  <p>يمكنك إضافة منتجات جديدة بصورك الحقيقية، تعديل الأسعار، ومراقبة المخزون.</p>
                </div>

                <button
                  type="button"
                  className="seller-add-prod-btn"
                  onClick={() => setShowAddProductModal(true)}
                >
                  <Plus size={18} />
                  <span>إضافة منتوج جديد</span>
                </button>
              </div>

              {products.length === 0 ? (
                <div className="seller-empty-products">
                  <Package size={48} color="#94A3B8" />
                  <h3>لا توجد منتجات منشورة حتى الآن</h3>
                  <p>ابدأ بإضافة أول منتوج فلاحي في متجرك ليعرض مباشرة لجميع زوار سوق سُقيا.</p>
                  <button
                    type="button"
                    className="seller-add-prod-btn-empty"
                    onClick={() => setShowAddProductModal(true)}
                  >
                    <Plus size={16} />
                    <span>إضافة منتوج الآن</span>
                  </button>
                </div>
              ) : (
                <div className="seller-products-table-wrap">
                  <table className="seller-products-table">
                    <thead>
                      <tr>
                        <th>المنتوج</th>
                        <th>التصنيف</th>
                        <th>السعر</th>
                        <th>المخزون</th>
                        <th>الحالة</th>
                        <th>إجراءات</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((p) => (
                        <tr key={p.id}>
                          <td>
                            <div className="table-prod-cell">
                              <img src={p.image} alt={p.nameAr} className="table-prod-img" />
                              <div>
                                <strong>{p.nameAr}</strong>
                                <div className="table-prod-desc">{p.warrantyAr || p.badgeAr}</div>
                              </div>
                            </div>
                          </td>
                          <td>{p.category}</td>
                          <td className="table-price">{p.price} درهم</td>
                          <td>{p.stockCount} قطعة</td>
                          <td>
                            <span
                              className={`table-status-pill ${
                                p.inStock ? 'in-stock' : 'out-of-stock'
                              }`}
                            >
                              {p.inStock ? 'متوفر' : 'نفذ المخزون'}
                            </span>
                          </td>
                          <td>
                            <div className="table-actions-cell">
                              <button
                                type="button"
                                className="action-icon-btn delete"
                                title="حذف المنتوج"
                                onClick={() => handleDeleteProduct(p.id)}
                              >
                                <Trash2 size={16} />
                              </button>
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

          {/* TAB 2: REAL ORDERS & BUYER INQUIRIES MANAGEMENT */}
          {activeTab === 'orders' && (
            <div className="seller-orders-management">
              <div className="seller-section-header">
                <div className="seller-section-title-wrap">
                  <h2>طلبيات الزبناء والتواصل المباشر ({sellerOrders.length})</h2>
                  <p>كل طلبية أو استفسار يقدمه المشتري يصلك هنا مباشرة لتتواصل معه عبر واتساب أو الهاتف لتأكيد التسليم.</p>
                </div>
              </div>

              {sellerOrders.length === 0 ? (
                <div className="seller-empty-products">
                  <ShoppingCart size={48} color="#94A3B8" />
                  <h3>لا توجد طلبيات مستلمة بعد</h3>
                  <p>عندما يطلب فلاح أو زبون أي منتوج من متجرك، ستظهر معلوماته للتواصل الفوري هنا.</p>
                </div>
              ) : (
                <div className="seller-orders-list-grid">
                  {sellerOrders.map((ord) => {
                    const statusClass =
                      ord.status === 'confirmed'
                        ? 'confirmed'
                        : ord.status === 'delivered'
                        ? 'delivered'
                        : ord.status === 'cancelled'
                        ? 'cancelled'
                        : 'pending';

                    const statusLabel =
                      ord.status === 'confirmed'
                        ? 'مؤكدة'
                        : ord.status === 'delivered'
                        ? 'تم التسليم'
                        : ord.status === 'cancelled'
                        ? 'ملغاة'
                        : 'قيد المعالجة';

                    return (
                      <div key={ord.id} className={`seller-order-card ${statusClass}`}>
                        <div className="seller-order-card-header">
                          <div className="seller-order-id-meta">
                            <span className="seller-order-id">#{ord.id}</span>
                            <span className="seller-order-date">
                              <Calendar size={13} />
                              <span>{new Date(ord.createdAt).toLocaleDateString(isAr ? 'ar-MA' : 'fr-FR')}</span>
                            </span>
                          </div>

                          <span className={`seller-order-status-badge ${statusClass}`}>
                            {statusLabel}
                          </span>
                        </div>

                        {/* Order Product Details */}
                        <div className="seller-order-prod-row">
                          <div className="seller-order-prod-info">
                            <h4 className="seller-order-prod-title">{ord.productName}</h4>
                            <div className="seller-order-prod-meta">
                              <span>الكمية: <strong>{ord.quantity}</strong></span>
                              <span>•</span>
                              <span className="seller-order-price">{ord.totalPriceMAD} درهم</span>
                              {ord.paymentMethod && (
                                <>
                                  <span>•</span>
                                  <span className="seller-order-pay-method">
                                    {ord.paymentMethod === 'cash_on_delivery' ? 'دفع عند الاستلام' : 'تحويل بنكي'}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Buyer Info Row */}
                        <div className="seller-order-buyer-box">
                          <div className="seller-buyer-item">
                            <User size={14} className="buyer-icon" />
                            <span className="buyer-lbl">المشتري:</span>
                            <strong className="buyer-val">{ord.buyerName || 'فلاح سُقيا'}</strong>
                          </div>

                          <div className="seller-buyer-item">
                            <MapPin size={14} className="buyer-icon" />
                            <span className="buyer-lbl">العنوان:</span>
                            <span className="buyer-val">{ord.buyerCity || 'المغرب'}</span>
                          </div>

                          {ord.buyerPhone && (
                            <div className="seller-buyer-item">
                              <Phone size={14} className="buyer-icon" />
                              <span className="buyer-lbl">الهاتف:</span>
                              <a href={`tel:${ord.buyerPhone}`} className="buyer-val-phone" dir="ltr">
                                {ord.buyerPhone}
                              </a>
                            </div>
                          )}

                          {ord.buyerNotes && (
                            <div className="seller-buyer-notes">
                              <small>ملاحظات المشتري: "{ord.buyerNotes}"</small>
                            </div>
                          )}
                        </div>

                        {/* Actions: Direct WhatsApp & Phone Communication + Status update */}
                        <div className="seller-order-card-actions">
                          {ord.buyerPhone && (
                            <>
                              <button
                                type="button"
                                className="seller-order-btn-wa"
                                onClick={() => handleContactBuyerWhatsApp(ord)}
                                title="مراسلة المشتري لتأكيد موعد وعنوان التسليم"
                              >
                                <MessageCircle size={15} />
                                <span>تواصل عبر واتساب للتأكيد</span>
                              </button>

                              <a
                                href={`tel:${ord.buyerPhone}`}
                                className="seller-order-btn-call"
                                title="اتصال هاتفي مباشر"
                              >
                                <Phone size={15} />
                                <span>اتصال</span>
                              </a>
                            </>
                          )}

                          <div className="seller-order-status-btns">
                            {ord.status !== 'confirmed' && ord.status !== 'delivered' && (
                              <button
                                type="button"
                                className="seller-btn-status-confirm"
                                onClick={() => handleUpdateOrderStatus(ord.id, 'confirmed')}
                                title="تأكيد الطلبية"
                              >
                                <Check size={14} />
                                <span>تأكيد</span>
                              </button>
                            )}

                            {ord.status !== 'delivered' && (
                              <button
                                type="button"
                                className="seller-btn-status-deliver"
                                onClick={() => handleUpdateOrderStatus(ord.id, 'delivered')}
                                title="تسجيل تم التسليم بنجاح"
                              >
                                <Truck size={14} />
                                <span>تم التسليم</span>
                              </button>
                            )}

                            {ord.status !== 'cancelled' && ord.status !== 'delivered' && (
                              <button
                                type="button"
                                className="seller-btn-status-cancel"
                                onClick={() => handleUpdateOrderStatus(ord.id, 'cancelled')}
                                title="إلغاء الطلبية"
                              >
                                <XCircle size={14} />
                                <span>إلغاء</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 1: ADD PRODUCT MODAL */}
      {/* ==================================================================== */}
      {showAddProductModal && (
        <div className="seller-modal-overlay" onClick={() => setShowAddProductModal(false)}>
          <div className="seller-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="seller-modal-header">
              <h3>إضافة منتوج فلاحي جديد</h3>
              <button
                type="button"
                className="seller-modal-close"
                onClick={() => setShowAddProductModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddProduct} className="seller-modal-form">
              <div className="seller-field">
                <label>اسم المنتوج (بالعربية) *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: أنابيب ري بالتنقيط 16 ملم"
                  value={productForm.nameAr}
                  onChange={(e) =>
                    setProductForm({ ...productForm, nameAr: e.target.value })
                  }
                />
              </div>

              <div className="seller-form-row">
                <div className="seller-field">
                  <label>السعر (درهم مغربي) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="250"
                    value={productForm.price}
                    onChange={(e) =>
                      setProductForm({ ...productForm, price: e.target.value })
                    }
                  />
                </div>

                <div className="seller-field">
                  <label>كمية المخزون *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={productForm.stockCount}
                    onChange={(e) =>
                      setProductForm({ ...productForm, stockCount: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="seller-field">
                <label>التصنيف *</label>
                <select
                  value={productForm.category}
                  onChange={(e) =>
                    setProductForm({ ...productForm, category: e.target.value })
                  }
                >
                  <option value="irrigation">أنظمة الري الحديث والتنقيط</option>
                  <option value="seeds">الحبوب والبذور والشتلات</option>
                  <option value="fertilizers">الأسمدة البيولوجية والمبيدات</option>
                  <option value="machinery">الآليات والجرارات والمضخات</option>
                  <option value="sensors">الحساسات والروبوتات الذكية</option>
                  <option value="tools">المعدات اليدوية والتقنية</option>
                </select>
              </div>

              <div className="seller-field">
                <label>صورة المنتوج الحقيقية *</label>
                <div className="seller-image-upload-box">
                  {productForm.image && (
                    <img
                      src={productForm.image}
                      alt="معاينة المنتوج"
                      className="seller-prod-preview-thumb"
                    />
                  )}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                    <label className="seller-file-upload-btn">
                      <Camera size={16} />
                      <span>اختر صورة من جهازك (أو هاتف)</span>
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={handleProductImageUpload}
                      />
                    </label>
                    <input
                      type="url"
                      placeholder="أو ضع رابط مباشر للصورة https://..."
                      value={productForm.image}
                      onChange={(e) =>
                        setProductForm({ ...productForm, image: e.target.value })
                      }
                      style={{ fontSize: '0.8rem' }}
                    />
                  </div>
                </div>
              </div>

              <div className="seller-field">
                <label>وصف المنتوج ومميزاته</label>
                <textarea
                  rows={3}
                  placeholder="اذكر المواصفات التقنية، الضمان، وطريقة الاستعمال..."
                  value={productForm.descriptionAr}
                  onChange={(e) =>
                    setProductForm({ ...productForm, descriptionAr: e.target.value })
                  }
                />
              </div>

              <div className="seller-modal-footer">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowAddProductModal(false)}
                >
                  إلغاء
                </button>
                <button type="submit" className="btn-confirm">
                  نشر المنتوج بالسوق
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 2: UPGRADE SUBSCRIPTION PACK MODAL */}
      {/* ==================================================================== */}
      {showUpgradeModal && (
        <div className="seller-modal-overlay" onClick={() => setShowUpgradeModal(false)}>
          <div className="seller-modal-box wide" onClick={(e) => e.stopPropagation()}>
            <div className="seller-modal-header">
              <div>
                <h3>ترقية باقة المتجر وزيادة المبيعات</h3>
                <p>اختر الباقة المناسبة لتوسيع نشاطك والوصول لأكبر عدد من المشترين بالمغرب.</p>
              </div>
              <button
                type="button"
                className="seller-modal-close"
                onClick={() => setShowUpgradeModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="seller-packs-comparison-grid">
              {SELLER_PACKS.map((p) => {
                const isCurrent = store.packId === p.id;
                return (
                  <div
                    key={p.id}
                    className={`seller-pricing-col ${isCurrent ? 'current' : ''} ${
                      p.popular ? 'popular' : ''
                    }`}
                  >
                    {p.popular && <div className="pricing-tag">الأكثر طلباً</div>}
                    {p.hasVerifiedBadge && (
                      <div className="pricing-tag vip">
                        <BadgeCheck size={14} />
                        <span>شارة زرقاء</span>
                      </div>
                    )}

                    <h4 className="pricing-name">{p.nameAr}</h4>
                    <div className="pricing-price">
                      {p.price === 0 ? '0' : p.price}{' '}
                      <span className="currency">درهم / شهر</span>
                    </div>

                    <ul className="pricing-features">
                      {p.featuresAr.map((feat, i) => (
                        <li key={i}>
                          <Check size={15} color="#10B981" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      className={`pricing-action-btn ${isCurrent ? 'current' : ''}`}
                      disabled={isCurrent}
                      onClick={() => handleSelectUpgrade(p.id)}
                    >
                      {isCurrent ? 'باقتك الحالية' : 'اختيار هذه الباقة'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 3: EDIT STORE PROFILE & LOGO */}
      {/* ==================================================================== */}
      {showEditStoreModal && (
        <div className="seller-modal-overlay" onClick={() => setShowEditStoreModal(false)}>
          <div className="seller-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="seller-modal-header">
              <h3>تعديل بيانات وشعار المتجر</h3>
              <button
                type="button"
                className="seller-modal-close"
                onClick={() => setShowEditStoreModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveStoreProfile} className="seller-modal-form">
              <div className="seller-field">
                <label>اسم المتجر *</label>
                <input
                  type="text"
                  required
                  value={store.storeName}
                  onChange={(e) => setStore({ ...store, storeName: e.target.value })}
                />
              </div>

              <div className="seller-form-row">
                <div className="seller-field">
                  <label>رقم الهاتف للاتصال</label>
                  <input
                    type="tel"
                    required
                    value={store.phone}
                    onChange={(e) => setStore({ ...store, phone: e.target.value })}
                  />
                </div>

                <div className="seller-field">
                  <label>رقم الواتساب للطلبات</label>
                  <input
                    type="tel"
                    required
                    value={store.whatsapp}
                    onChange={(e) => setStore({ ...store, whatsapp: e.target.value })}
                  />
                </div>
              </div>

              <div className="seller-field">
                <label>المدينة / الإقليم</label>
                <input
                  type="text"
                  required
                  value={store.city}
                  onChange={(e) => setStore({ ...store, city: e.target.value })}
                />
              </div>

              <div className="seller-field">
                <label>شعار المتجر (Logo)</label>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  {store.logo && (
                    <img
                      src={store.logo}
                      alt="شعار المتجر"
                      style={{ width: 44, height: 44, borderRadius: 10, objectFit: 'cover', border: '1px solid #cbd5e1' }}
                    />
                  )}
                  <label className="seller-file-upload-btn" style={{ margin: 0 }}>
                    <Camera size={14} />
                    <span>تحميل شعار من جهازك</span>
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => handleStoreImageUpload('logo', e)}
                    />
                  </label>
                </div>
              </div>

              <div className="seller-field">
                <label>غلاف المتجر (Banner)</label>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  {store.banner && (
                    <img
                      src={store.banner}
                      alt="غلاف المتجر"
                      style={{ width: 80, height: 40, borderRadius: 6, objectFit: 'cover', border: '1px solid #cbd5e1' }}
                    />
                  )}
                  <label className="seller-file-upload-btn" style={{ margin: 0 }}>
                    <Camera size={14} />
                    <span>تحميل صورة الغلاف</span>
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => handleStoreImageUpload('banner', e)}
                    />
                  </label>
                </div>
              </div>

              <div className="seller-field">
                <label>وصف المتجر</label>
                <textarea
                  rows={3}
                  value={store.bio}
                  onChange={(e) => setStore({ ...store, bio: e.target.value })}
                />
              </div>

              <div className="seller-modal-footer">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowEditStoreModal(false)}
                >
                  إلغاء
                </button>
                <button type="submit" className="btn-confirm">
                  حفظ التعديلات
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Discord Style Store Profile Preview Modal */}
      {showPreviewModal && store && (
        <SellerStorefrontModal
          storeId={store.id}
          onClose={() => setShowPreviewModal(false)}
        />
      )}
    </div>
  );
}
