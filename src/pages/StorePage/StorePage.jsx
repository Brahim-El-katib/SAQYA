import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Store,
  BadgeCheck,
  MapPin,
  Phone,
  MessageCircle,
  Package,
  Calendar,
  Share2,
  ArrowRight,
  ArrowLeft,
  Search,
  Filter,
  CheckCircle,
  Clock,
  Sparkles,
  Star,
  Plus,
  X,
  Upload,
  Image as ImageIcon,
  Trash2,
  Megaphone,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import localDatabase from '../../services/localDatabase';
import { getSellerPack } from '../../data/sellerPacks';
import InstagramVerifiedBadge from '../../components/common/InstagramVerifiedBadge';
import './StorePage.css';

const DEFAULT_COVER = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 300" fill="none"><rect width="1200" height="300" fill="%231a3a2a"/><rect y="180" width="1200" height="120" fill="%23236b3a"/><rect y="210" width="1200" height="90" fill="%2328843f" opacity="0.7"/><circle cx="200" cy="160" r="60" fill="%2328843f" opacity="0.3"/><circle cx="600" cy="140" r="80" fill="%2328843f" opacity="0.2"/><circle cx="1000" cy="155" r="65" fill="%2328843f" opacity="0.3"/></svg>`;
const DEFAULT_STORE_LOGO = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none"><rect width="120" height="120" rx="24" fill="%231a3a2a"/><path d="M30 46h60v44a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6V46z" fill="%23236b3a"/><path d="M26 36l6-12h56l6 12H26z" fill="%2328843f"/><rect x="42" y="60" width="16" height="36" rx="2" fill="%231a3a2a"/><rect x="64" y="60" width="16" height="20" rx="2" fill="%234caf50" opacity="0.6"/></svg>`;

export default function StorePage() {
  const { storeId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useNotifications();
  const { i18n } = useTranslation();
  const lang = i18n.language || 'ar';
  const isAr = lang.startsWith('ar');
  const isFr = lang.startsWith('fr');
  const isEn = lang.startsWith('en');

  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');
  const [copiedNotice, setCopiedNotice] = useState(false);

  // Store Owner inline Add Product state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdCat, setNewProdCat] = useState('irrigation');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdStock, setNewProdStock] = useState(10);
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdImages, setNewProdImages] = useState([]);
  const [primaryImgIdx, setPrimaryImgIdx] = useState(0);
  const [isSubmittingProd, setIsSubmittingProd] = useState(false);

  // Instant Store Creation State (if user visits /my-store without a store yet)
  const [createStoreName, setCreateStoreName] = useState('');
  const [createStoreCity, setCreateStoreCity] = useState(user?.user_metadata?.province || 'سوس ماسة');
  const [createStorePhone, setCreateStorePhone] = useState(user?.user_metadata?.phone || '');
  const [createStoreCat, setCreateStoreCat] = useState('irrigation');
  const [createStoreBio, setCreateStoreBio] = useState('');
  const [isCreatingStore, setIsCreatingStore] = useState(false);

  useEffect(() => {
    async function loadStore() {
      setLoading(true);
      let s = null;
      if (storeId) {
        s = await localDatabase.getStoreById(storeId);
        if (!s) {
          s = await localDatabase.getStoreByUserId(storeId);
        }
      } else if (user?.id) {
        s = await localDatabase.getStoreByUserId(user.id);
        if (!s) {
          const allStores = await localDatabase.getStores();
          const userStore = allStores.find((st) => st.userId === user.id);
          s = userStore || null;
        }
      } else {
        const allStores = await localDatabase.getStores();
        s = allStores[0] || null;
      }

      setStore(s);
      if (s) {
        const prods = await localDatabase.getStoreProducts(s.id);
        setProducts(prods);
      }
      setLoading(false);
    }
    loadStore();
  }, [storeId, user]);

  const pack = useMemo(() => getSellerPack(store?.packId), [store?.packId]);
  const isVerified = store?.isVerified || pack.hasVerifiedBadge;

  // Determine if current visitor is the owner of this store
  const isOwner = Boolean(
    user?.id && store && (store.userId === user.id || user.id === store.id || user.user_metadata?.role === 'admin')
  );

  // Filter products within store
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (selectedCat !== 'all' && p.category !== selectedCat) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const mAr = p.nameAr && p.nameAr.toLowerCase().includes(q);
        const mFr = p.nameFr && p.nameFr.toLowerCase().includes(q);
        return mAr || mFr;
      }
      return true;
    });
  }, [products, selectedCat, search]);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedNotice(true);
      setTimeout(() => setCopiedNotice(false), 3000);
    }
  };

  const handleWhatsApp = async (prod = null) => {
    const phone = store?.whatsapp || store?.phone || '212661234567';
    const prodName = prod ? prod.nameAr || prod.nameFr || '' : '';

    // Record inquiry in store database
    if (prod && store?.id) {
      try {
        await localDatabase.createSellerOrder({
          storeId: store.id,
          productId: prod.id,
          productName: prodName,
          quantity: 1,
          totalPriceMAD: prod.price || 0,
          buyerName: user?.user_metadata?.full_name || 'مشتري عبر واتساب',
          buyerPhone: user?.user_metadata?.phone || '',
          buyerCity: store.city || 'المغرب',
          buyerNotes: 'طلب فوري مباشر من صفحة المتجر الرسمية',
          paymentMethod: 'cash_on_delivery',
          status: 'pending',
        });
      } catch (e) {
        console.warn(e);
      }
    }

    const text = prodName
      ? `السلام عليكم ورحمة الله، شفت هاد المنتوج [${prodName}] بثمن [${prod.price}] درهم فالمتجر ديالك [${store?.storeName}] فمنصة سُقيا، وبغيت نتواصل معاك لتأكيد الشراء والتوصيل.`
      : `السلام عليكم، شفت المتجر ديالكم [${store?.storeName}] في منصة سُقيا الفلاحية وبغيت نسولكم على المنتجات المتوفرة.`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleStoreLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !store?.id) return;
    if (file.size > 5 * 1024 * 1024) {
      if (showToast) showToast(isAr ? 'حجم الصورة يجب أن يكون أقل من 5MB' : 'Max 5MB', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target.result;
      const updated = await localDatabase.updateStore(store.id, { logo: dataUrl });
      if (updated) {
        setStore((prev) => ({ ...prev, logo: dataUrl }));
        if (showToast) showToast(isAr ? 'تم تحديث شعار المتجر بنجاح' : 'Logo mis à jour', 'success');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleStoreBannerUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !store?.id) return;
    if (file.size > 5 * 1024 * 1024) {
      if (showToast) showToast(isAr ? 'حجم الصورة يجب أن يكون أقل من 5MB' : 'Max 5MB', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target.result;
      const updated = await localDatabase.updateStore(store.id, { banner: dataUrl });
      if (updated) {
        setStore((prev) => ({ ...prev, banner: dataUrl }));
        if (showToast) showToast(isAr ? 'تم تحديث غلاف المتجر بنجاح' : 'Bannière mise à jour', 'success');
      }
    };
    reader.readAsDataURL(file);
  };

  // Multiple product images upload handler (min 1, max 10)
  const handleImagesUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    if (newProdImages.length + files.length > 10) {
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
        setNewProdImages((prev) => {
          if (prev.length >= 10) return prev;
          return [...prev, event.target.result];
        });
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveImage = (idx) => {
    setNewProdImages((prev) => prev.filter((_, i) => i !== idx));
    if (primaryImgIdx === idx) {
      setPrimaryImgIdx(0);
    } else if (primaryImgIdx > idx) {
      setPrimaryImgIdx((prev) => prev - 1);
    }
  };

  // Add Product Submit (Store Owner)
  const handleAddProductSubmit = async (e) => {
    e.preventDefault();
    if (!newProdName.trim() || !newProdPrice) {
      alert(isAr ? 'يرجى إدخال اسم المنتوج والسعر.' : 'Veuillez renseigner le nom et le prix.');
      return;
    }
    if (newProdImages.length === 0) {
      alert(
        isAr
          ? 'يرجى اختيار صورة واحدة على الأقل للمنتوج (من 1 إلى 10 صور).'
          : 'Veuillez ajouter au moins une photo pour le produit.'
      );
      return;
    }

    setIsSubmittingProd(true);
    try {
      const primaryImg = newProdImages[primaryImgIdx] || newProdImages[0];
      const orderedImages = [primaryImg, ...newProdImages.filter((_, i) => i !== primaryImgIdx)];

      await localDatabase.addStoreProduct({
        storeId: store.id,
        nameAr: newProdName,
        category: newProdCat,
        price: Number(newProdPrice),
        stockCount: Number(newProdStock),
        descriptionAr: newProdDesc,
        image: primaryImg,
        images: orderedImages,
        warrantyAr: 'ضمان سنة واحدة',
      });

      // Reload products immediately
      const updatedProds = await localDatabase.getStoreProducts(store.id);
      setProducts(updatedProds);
      setShowAddModal(false);
      setNewProdName('');
      setNewProdPrice('');
      setNewProdDesc('');
      setNewProdImages([]);
      setPrimaryImgIdx(0);

      if (showToast) {
        showToast(
          isAr
            ? 'تم نشر المنتوج بنجاح وظهوره فورياً في متجرك وفي سوق سُقيا العام!'
            : 'Produit publié avec succès et visible immédiatement dans le marché !',
          'success'
        );
      }
    } catch (err) {
      alert(err.message || (isAr ? 'حدث خطأ أثناء إضافة المنتوج.' : 'Erreur lors de l’ajout du produit.'));
    } finally {
      setIsSubmittingProd(false);
    }
  };

  const handleCreateStoreSubmit = async (e) => {
    e.preventDefault();
    if (!createStoreName.trim() || !createStorePhone.trim()) {
      alert(isAr ? 'يرجى إدخال اسم المتجر ورقم الهاتف للتواصل.' : 'Veuillez saisir le nom et le téléphone.');
      return;
    }
    setIsCreatingStore(true);
    try {
      const created = await localDatabase.createStore({
        userId: user?.id || 'farmer_user',
        storeName: createStoreName.trim(),
        ownerName: user?.user_metadata?.full_name || 'فلاح سُقيا',
        phone: createStorePhone.trim(),
        city: createStoreCity.trim(),
        category: createStoreCat,
        bio: createStoreBio.trim() || (isAr ? 'متجر فلاحي معتمد في منصة سُقيا.' : 'Boutique agricole certifiée.'),
        packId: 'starter',
        status: 'approved',
      });
      setStore(created);
      setProducts([]);
      if (showToast) {
        showToast(
          isAr
            ? `مبروك! تم تفعيل متجرك [${created.storeName}] بنجاح، يمكنك الآن إضافة منتجاتك!`
            : `Félicitations ! Votre boutique [${created.storeName}] est prête.`,
          'success'
        );
      }
    } catch (err) {
      alert(err.message || (isAr ? 'حدث خطأ أثناء إنشاء المتجر' : 'Erreur'));
    } finally {
      setIsCreatingStore(false);
    }
  };

  if (loading) {
    return (
      <div className="store-page-loading">
        <Store size={40} className="spin-slow" />
        <p>{isAr ? 'جاري فتح المتجر الفلاحي...' : (isFr ? 'Chargement de la boutique...' : 'Loading store...')}</p>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="store-page-container">
        <div className="store-create-hero-card">
          <div className="store-create-icon-wrap">
            <Store size={40} color="#16a34a" />
          </div>
          <h2>{isAr ? 'أنشئ متجرك الفلاحي اليوم في سُقيا ماركت!' : (isFr ? 'Créez votre boutique agricole sur SAQYA MARKET !' : 'Create your agricultural storefront!')}</h2>
          <p>{isAr ? 'اعرض معداتك، بذورك، وأدوات الري مباشرة لآلاف الفلاحين مع إمكانية نشر المنتجات واستقبال الطلبات فورياً.' : 'Exposez vos articles et matériel agricole auprès des agriculteurs marocains avec suivi complet des commandes.'}</p>

          <form onSubmit={handleCreateStoreSubmit} className="store-create-form">
            <div className="store-form-row">
              <label className="store-form-label">{isAr ? 'اسم المتجر الفلاحي *' : 'Nom de la boutique *'}</label>
              <input
                type="text"
                required
                placeholder={isAr ? 'مثال: تعاونية سوس للري الذكي' : 'Ex: Souss Smart Irrigation'}
                value={createStoreName}
                onChange={(e) => setCreateStoreName(e.target.value)}
                className="store-form-input"
              />
            </div>

            <div className="store-form-grid-2">
              <div className="store-form-row">
                <label className="store-form-label">{isAr ? 'المدينة / الإقليم *' : 'Ville / Région *'}</label>
                <input
                  type="text"
                  required
                  placeholder={isAr ? 'مثال: تارودانت / سوس ماسة' : 'Ex: Taroudant'}
                  value={createStoreCity}
                  onChange={(e) => setCreateStoreCity(e.target.value)}
                  className="store-form-input"
                />
              </div>

              <div className="store-form-row">
                <label className="store-form-label">{isAr ? 'رقم الهاتف والواتساب *' : 'Téléphone / WhatsApp *'}</label>
                <input
                  type="tel"
                  required
                  placeholder="0661234567"
                  value={createStorePhone}
                  onChange={(e) => setCreateStorePhone(e.target.value)}
                  className="store-form-input"
                />
              </div>
            </div>

            <div className="store-form-row">
              <label className="store-form-label">{isAr ? 'التصنيف الرئيسي للمنتجات *' : 'Catégorie principale *'}</label>
              <select
                value={createStoreCat}
                onChange={(e) => setCreateStoreCat(e.target.value)}
                className="store-form-input"
              >
                <option value="irrigation">{isAr ? 'الري والسقي بالتنقيط' : 'Irrigation & Goutte-à-goutte'}</option>
                <option value="solar">{isAr ? 'الطاقة الشمسية والمضخات' : 'Énergie solaire & Pompes'}</option>
                <option value="sensors">{isAr ? 'الحساسات والروبوتات الزراعية' : 'Capteurs & IoT'}</option>
                <option value="seeds">{isAr ? 'البذور والأسمدة' : 'Semences & Engrais'}</option>
                <option value="machinery">{isAr ? 'الآليات والمعدات' : 'Machines & Outils'}</option>
              </select>
            </div>

            <div className="store-form-row">
              <label className="store-form-label">{isAr ? 'نبذة تعريفية عن المتجر' : 'Bio / Présentation'}</label>
              <textarea
                rows="2"
                placeholder={isAr ? 'أدخل نبذة مختصرة عن نشاط متجرك وجودة منتجاتك...' : 'Présentez votre boutique...'}
                value={createStoreBio}
                onChange={(e) => setCreateStoreBio(e.target.value)}
                className="store-form-input"
              />
            </div>

            <button type="submit" disabled={isCreatingStore} className="store-create-submit-btn">
              <Store size={18} />
              <span>{isCreatingStore ? (isAr ? 'جاري إنشاء المتجر...' : 'Création...') : (isAr ? 'تأكيد وإنشاء متجري الآن' : 'Créer ma boutique')}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  const handle = store.storeHandle || `@${store.storeName.replace(/\s+/g, '_').toLowerCase().slice(0, 20)}`;

  return (
    <div className="store-page-container">
      {/* Discord Header Banner */}
      <div
        className="store-page-banner"
        style={{
          backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.2) 0%, rgba(15, 23, 42, 0.75) 100%), url(${
            store.banner && !store.banner.includes('photo-1500937386664')
              ? store.banner
              : DEFAULT_COVER
          })`,
        }}
      >
        {isOwner && (
          <label className="store-banner-edit-label" title={isAr ? 'تغيير غلاف المتجر' : 'Changer la bannière'}>
            <Upload size={15} />
            <span>{isAr ? 'تغيير الغلاف' : 'Modifier la bannière'}</span>
            <input type="file" accept="image/*" onChange={handleStoreBannerUpload} style={{ display: 'none' }} />
          </label>
        )}
      </div>

      {/* Header Info Section */}
      <div className="store-header-body">
        <div className="store-avatar-box">
          <img
            src={
              store.logo && !store.logo.includes('photo-1595974482597')
                ? store.logo
                : DEFAULT_STORE_LOGO
            }
            alt={store.storeName}
            className="store-avatar-img"
            onError={(e) => { e.target.src = DEFAULT_STORE_LOGO; }}
          />
          {isOwner && (
            <label className="store-avatar-edit-label" title={isAr ? 'تغيير شعار المتجر' : 'Changer le logo'}>
              <Upload size={14} />
              <input type="file" accept="image/*" onChange={handleStoreLogoUpload} style={{ display: 'none' }} />
            </label>
          )}
          <span className="store-online-badge" title={isAr ? 'متجر معتمد ونشط' : 'Active'} />
        </div>

        <div className="store-header-actions">
          {isOwner && (
            <button
              type="button"
              className="store-btn-add-prod"
              onClick={() => setShowAddModal(true)}
            >
              <Plus size={16} />
              <span>{isAr ? 'إضافة منتوج للمتجر' : 'Ajouter un produit'}</span>
            </button>
          )}

          <button type="button" className="store-btn-wa" onClick={() => handleWhatsApp()}>
            <MessageCircle size={16} />
            <span>{isAr ? 'مراسلة واتساب' : 'WhatsApp'}</span>
          </button>

          <button type="button" className="store-btn-share" onClick={handleShare}>
            <Share2 size={16} />
            <span>{copiedNotice ? (isAr ? 'تم نسخ الرابط!' : (isFr ? 'Lien copié !' : 'Link Copied!')) : (isAr ? 'مشاركة' : (isFr ? 'Partager' : 'Share'))}</span>
          </button>

          {store.phone && (
            <a href={`tel:${store.phone}`} className="store-btn-phone">
              <Phone size={16} />
              <span>{store.phone}</span>
            </a>
          )}
        </div>
      </div>

      {/* Store Identity & Details */}
      <div className="store-identity-section">
        <div className="store-title-row">
          <h1 className="store-title">{store.storeName}</h1>
          {isVerified && (
            <span className="store-verified-pill" title={isAr ? 'بائع معتمد وموثق بالشارة الزرقاء VIP' : 'Vérifié VIP'}>
              <InstagramVerifiedBadge size={20} />
              <span>{isAr ? 'موثق رسمياً' : (isFr ? 'Vérifié' : 'Verified')}</span>
            </span>
          )}
          {isOwner && (
            <span className="store-owner-pill">
              {isAr ? 'أنت صاحب هذا المتجر' : 'Votre Boutique'}
            </span>
          )}
        </div>

        <div className="store-meta-line">
          <span className="store-handle">{handle}</span>
          <span>•</span>
          <span className="store-owner">{store.ownerName}</span>
          <span>•</span>
          <span className="store-city">
            <MapPin size={13} style={{ display: 'inline', marginInlineEnd: 4 }} />
            {store.city}
          </span>
        </div>

        {store.bio && <p className="store-bio-text">{store.bio}</p>}

        {/* Store KPIs */}
        <div className="store-stats-strip">
          <div className="store-stat-box">
            <span className="store-stat-val">{products.length}</span>
            <span className="store-stat-lbl">{isAr ? 'منتوج معروض' : (isFr ? 'Produits' : 'Products')}</span>
          </div>
          <div className="store-stat-box">
            <span className="store-stat-val">{store.itemsSold || 0}</span>
            <span className="store-stat-lbl">{isAr ? 'قطعة مباعة' : (isFr ? 'Ventes' : 'Sales')}</span>
          </div>
          <div className="store-stat-box">
            <span className="store-stat-val">
              <Star size={14} fill="#f59e0b" color="#f59e0b" style={{ display: 'inline', marginInlineEnd: 4 }} />
              {store.rating || 4.9}
            </span>
            <span className="store-stat-lbl">{isAr ? 'تقييم الزبناء' : (isFr ? 'Avis' : 'Rating')}</span>
          </div>
        </div>
      </div>

      {/* Store Products Section */}
      <div className="store-products-section">
        <div className="store-products-header">
          <div className="store-prods-title-wrap">
            <h2>{isAr ? 'معروضات ومنتجات المتجر' : (isFr ? 'Catalogue de la boutique' : 'Store Catalog')}</h2>
            <p>{isAr ? 'جميع المنتجات يتم إرسالها وتوصيلها مباشرة من طرف هذا البائع المعتمد.' : (isFr ? 'Produits expédiés directement par le vendeur.' : 'Products fulfilled directly by this certified merchant.')}</p>
          </div>

          <div className="store-search-box">
            <Search size={16} />
            <input
              type="text"
              placeholder={isAr ? 'ابحث في منتجات هذا المتجر...' : (isFr ? 'Rechercher dans cette boutique...' : 'Search store products...')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="store-empty-prods">
            <Package size={48} color="#94a3b8" />
            <h3>{isAr ? 'لا توجد منتجات مطابقة' : (isFr ? 'Aucun produit trouvé' : 'No Matching Products')}</h3>
            <p>{isAr ? 'جرب البحث باسم منتوج آخر أو تصفح باقي معروضات المتجر.' : (isFr ? 'Essayez un autre terme de recherche.' : 'Try a different search term.')}</p>
            {isOwner && (
              <button
                type="button"
                className="btn-primary"
                onClick={() => setShowAddModal(true)}
                style={{ marginTop: 14 }}
              >
                <Plus size={16} />
                <span>{isAr ? 'إضافة أول منتوج الآن' : 'Ajouter un premier produit'}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="store-products-grid">
            {filteredProducts.map((p) => {
              const pName = lang.startsWith('en')
                ? (p.nameEn || p.nameFr || p.nameAr)
                : lang.startsWith('fr')
                ? (p.nameFr || p.nameAr)
                : p.nameAr;
              const pDesc = lang.startsWith('en')
                ? (p.descriptionEn || p.descriptionFr || p.descriptionAr)
                : lang.startsWith('fr')
                ? (p.descriptionFr || p.descriptionAr)
                : p.descriptionAr;
              return (
                <div key={p.id} className="store-product-card">
                  <div className="store-prod-img-wrap">
                    <img src={p.image} alt={pName} className="store-prod-img" />
                    <span className="store-prod-price">{p.price} {isAr ? 'درهم' : 'MAD'}</span>
                  </div>

                  <div className="store-prod-content">
                    <h3 className="store-prod-name">{pName}</h3>
                    {pDesc && <p className="store-prod-desc">{pDesc}</p>}

                    <div className="store-prod-actions">
                      <button
                        type="button"
                        className="store-btn-buy-wa"
                        onClick={() => handleWhatsApp(p)}
                      >
                        <MessageCircle size={15} />
                        <span>{isAr ? 'طلب فوري عبر واتساب' : (isFr ? 'Commander via WhatsApp' : 'Order via WhatsApp')}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ═══ INLINE ADD PRODUCT MODAL FOR STORE OWNER ═══ */}
      {showAddModal && (
        <div className="store-modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="store-modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="store-modal-header">
              <div className="store-modal-title">
                <Plus size={18} />
                <span>{isAr ? 'إضافة منتوج جديد لمتجرك' : 'Ajouter un nouveau produit'}</span>
              </div>
              <button
                type="button"
                className="store-modal-close"
                onClick={() => setShowAddModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddProductSubmit} className="store-modal-form">
              <div className="store-form-row">
                <label className="store-form-label">
                  {isAr ? 'اسم المنتوج الفلاحي *' : 'Nom du produit *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={isAr ? 'مثال: مضخة مياه غاطسة 3 أحصنة' : 'Ex: Pompe immergée 3CV'}
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  className="store-form-input"
                />
              </div>

              <div className="store-form-grid-2">
                <div className="store-form-row">
                  <label className="store-form-label">
                    {isAr ? 'التصنيف *' : 'Catégorie *'}
                  </label>
                  <select
                    value={newProdCat}
                    onChange={(e) => setNewProdCat(e.target.value)}
                    className="store-form-input"
                  >
                    <option value="irrigation">{isAr ? 'الري والسقي بالتنقيط' : 'Irrigation & Goutte-à-goutte'}</option>
                    <option value="solar">{isAr ? 'الطاقة الشمسية والمضخات' : 'Énergie solaire & Pompage'}</option>
                    <option value="sensors">{isAr ? 'الحساسات والروبوتات الذكية' : 'Capteurs & IoT agricole'}</option>
                    <option value="seeds">{isAr ? 'البذور والأسمدة العضوية' : 'Semences & Engrais bio'}</option>
                    <option value="machinery">{isAr ? 'المعدات والآليات الفلاحية' : 'Machines & Outils'}</option>
                  </select>
                </div>

                <div className="store-form-row">
                  <label className="store-form-label">
                    {isAr ? 'السعر (درهم مغربي) *' : 'Prix (MAD) *'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="150"
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(e.target.value)}
                    className="store-form-input"
                  />
                </div>
              </div>

              <div className="store-form-row">
                <label className="store-form-label">
                  {isAr ? 'الكمية المتوفرة في المخزون' : 'Stock disponible'}
                </label>
                <input
                  type="number"
                  min="1"
                  value={newProdStock}
                  onChange={(e) => setNewProdStock(e.target.value)}
                  className="store-form-input"
                />
              </div>

              <div className="store-form-row">
                <label className="store-form-label">
                  {isAr ? 'وصف المنتوج ومواصفاته التقنية' : 'Description & Caractéristiques'}
                </label>
                <textarea
                  rows="3"
                  placeholder={isAr ? 'تفاصيل الجودة، الضمان، وطريقة الاستعمال...' : 'Détails, garantie et conseils...'}
                  value={newProdDesc}
                  onChange={(e) => setNewProdDesc(e.target.value)}
                  className="store-form-input"
                />
              </div>

              {/* Multi-image photo gallery uploader (1 to 10 photos) */}
              <div className="store-form-row">
                <label className="store-form-label">
                  {isAr ? 'صور المنتوج (من 1 إلى 10 صور) *' : 'Photos du produit (1 à 10 photos) *'}
                </label>
                <div className="store-upload-btn-wrap">
                  <label className="store-upload-label-btn">
                    <Upload size={16} />
                    <span>{isAr ? 'اختر صوراً من جهازك (بحد أقصى 10 صور)' : 'Choisir des photos (max 10)'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImagesUpload}
                      style={{ display: 'none' }}
                    />
                  </label>
                </div>

                {newProdImages.length > 0 && (
                  <div className="store-uploaded-previews-grid">
                    {newProdImages.map((imgUrl, idx) => (
                      <div
                        key={idx}
                        className={`store-preview-thumb ${primaryImgIdx === idx ? 'primary-selected' : ''}`}
                        onClick={() => setPrimaryImgIdx(idx)}
                        title={isAr ? 'انقر لتعيينها كصورة رئيسية' : 'Cliquer pour définir comme photo principale'}
                      >
                        <img src={imgUrl} alt={`Upload ${idx + 1}`} />
                        {primaryImgIdx === idx && (
                          <span className="store-primary-label">
                            {isAr ? 'الرئيسية' : 'Principale'}
                          </span>
                        )}
                        <button
                          type="button"
                          className="store-thumb-remove-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveImage(idx);
                          }}
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="store-modal-actions">
                <button
                  type="button"
                  className="store-modal-cancel-btn"
                  onClick={() => setShowAddModal(false)}
                >
                  {isAr ? 'إلغاء' : 'Annuler'}
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingProd}
                  className="store-modal-submit-btn"
                >
                  <Plus size={16} />
                  <span>
                    {isSubmittingProd
                      ? (isAr ? 'جاري النشر...' : 'Publication...')
                      : (isAr ? 'نشر المنتوج فورياً' : 'Publier le produit')}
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
