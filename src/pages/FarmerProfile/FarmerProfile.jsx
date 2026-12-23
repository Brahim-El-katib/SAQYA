// ==========================================================================
// SAQYA — Farmer Agricultural Social Media Profile Page
// Dedicated personal social profile (Facebook / LinkedIn style for farmers):
// Cover banner, Avatar, live Followers/Following counts, Create Post box,
// Timeline of agricultural publications, Purchases & Orders tracking,
// and clean About info. Completely decoupled from the Store Page.
// ==========================================================================

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Link, useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Camera,
  Edit3,
  Save,
  X,
  User,
  Phone,
  MapPin,
  AtSign,
  Wheat,
  ShieldCheck,
  Store,
  Star,
  CheckCircle,
  Upload,
  Users,
  Heart,
  MessageCircle,
  Share2,
  FileText,
  Plus,
  Tractor,
  Send,
  ShoppingBag,
  ExternalLink,
  UserPlus,
  UserCheck,
  Trash2,
  Image as ImageIcon,
  CheckCircle2,
  Clock,
  ArrowRight,
  ArrowLeft,
  Search,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import localDatabase, { SEED_COMMUNITY_FARMERS } from '../../services/localDatabase';
import storageService from '../../services/storageService';
import FollowListModal from '../../components/market/FollowListModal';
import InstagramVerifiedBadge from '../../components/common/InstagramVerifiedBadge';
import LikersModal from '../../components/market/LikersModal';
import './FarmerProfile.css';

// Default SVG avatar and cover
const DEFAULT_AVATAR = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none"><circle cx="60" cy="60" r="60" fill="%234caf50"/><circle cx="60" cy="45" r="22" fill="%23fff" opacity="0.9"/><ellipse cx="60" cy="100" rx="35" ry="28" fill="%23fff" opacity="0.9"/></svg>`;
const DEFAULT_COVER = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 300" fill="none"><rect width="1200" height="300" fill="%231a3a2a"/><rect y="180" width="1200" height="120" fill="%23236b3a"/><rect y="210" width="1200" height="90" fill="%2328843f" opacity="0.7"/><circle cx="200" cy="160" r="60" fill="%2328843f" opacity="0.3"/><circle cx="600" cy="140" r="80" fill="%2328843f" opacity="0.2"/><circle cx="1000" cy="155" r="65" fill="%2328843f" opacity="0.3"/></svg>`;
const DEFAULT_STORE_LOGO = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none"><rect width="120" height="120" rx="24" fill="%231a3a2a"/><path d="M30 46h60v44a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6V46z" fill="%23236b3a"/><path d="M26 36l6-12h56l6 12H26z" fill="%2328843f"/><rect x="42" y="60" width="16" height="36" rx="2" fill="%231a3a2a"/><rect x="64" y="60" width="16" height="20" rx="2" fill="%234caf50" opacity="0.6"/></svg>`;

export default function FarmerProfile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { user, updateProfile, isAdmin, isGuest } = useAuth();
  const { showToast } = useNotifications();

  const lang = i18n.language || 'ar';
  const isAr = lang.startsWith('ar');
  const isFr = lang.startsWith('fr');
  const isEn = lang.startsWith('en');

  // Determine if viewing own profile or someone else's
  const currentUserId = user?.id || (isAdmin ? 'usr_admin_master' : 'usr_farmer_guest');
  const currentUsername = user?.user_metadata?.username;
  const isOwnProfile = !userId || userId === currentUserId || (currentUsername && userId === currentUsername);

  // Profile Data State
  const [targetFarmer, setTargetFarmer] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [profileTab, setProfileTab] = useState('posts'); // 'posts' | 'orders' | 'about'

  // Editable Form for own profile
  const [form, setForm] = useState({
    full_name: '',
    username: '',
    phone: '',
    province: '',
    farm_name: '',
    bio: '',
    avatar: '',
    coverPhoto: '',
  });

  // Store Info (if profile owner owns a store)
  const [storeInfo, setStoreInfo] = useState(null);

  // 2-Way Switcher Mode ('account' = Personal social profile | 'store' = Farm store profile)
  const [searchParams, setSearchParams] = useSearchParams();
  const modeParam = searchParams.get('mode');
  const [activeMode, setActiveMode] = useState(modeParam === 'store' ? 'store' : 'account');

  // Store products & store management states
  const [storeProducts, setStoreProducts] = useState([]);
  const [selectedStoreCat, setSelectedStoreCat] = useState('all');
  const [storeSearchTerm, setStoreSearchTerm] = useState('');
  const [showAddProdModal, setShowAddProdModal] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdCat, setNewProdCat] = useState('irrigation');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdStock, setNewProdStock] = useState(10);
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdImage, setNewProdImage] = useState('');
  const [isSubmittingProd, setIsSubmittingProd] = useState(false);

  // Social Stats: Followers, Following, Posts, Orders
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [posts, setPosts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [showFollowModal, setShowFollowModal] = useState(false);
  const [followModalTab, setFollowModalTab] = useState('followers');

  // Inline Create Post State (for own profile)
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostCategory, setNewPostCategory] = useState('advice');
  const [newPostImage, setNewPostImage] = useState(null);
  const [newPostImagePreview, setNewPostImagePreview] = useState('');
  const [isPublishingPost, setIsPublishingPost] = useState(false);

  // Post Interactions State
  const [expandedComments, setExpandedComments] = useState({});
  const [commentInputs, setCommentInputs] = useState({});
  const [likersModalPostId, setLikersModalPostId] = useState(null);
  const [activeReplyCommId, setActiveReplyCommId] = useState(null);
  const [replyInputs, setReplyInputs] = useState({});

  // Effective profile user ID to query database
  const effectiveProfileId = useMemo(() => {
    if (isOwnProfile) return currentUserId;
    return targetFarmer?.id || targetFarmer?.authorId || userId;
  }, [isOwnProfile, currentUserId, targetFarmer, userId]);

  // Load user data or target farmer data
  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      if (isOwnProfile) {
        if (user?.user_metadata) {
          const meta = user.user_metadata;
          const rawPhone = meta.phone || '';
          const cleanPhone = rawPhone.includes('@') ? '' : rawPhone;
          setForm({
            full_name: meta.full_name || '',
            username: meta.username || '',
            phone: cleanPhone,
            province: meta.province || '',
            farm_name: meta.farm_name || '',
            bio: meta.bio || '',
            avatar: meta.avatar || '',
            coverPhoto: meta.coverPhoto || '',
          });
        }
        if (user?.id) {
          const s = await localDatabase.getStoreByUserId(user.id);
          if (isMounted && s) {
            setStoreInfo(s);
            const prods = await localDatabase.getStoreProducts(s.id);
            if (isMounted) setStoreProducts(prods || []);
          }
        }
      } else {
        // Load target farmer from database, seed farmers, or community posts
        const cleanUserId = (userId || '').trim().replace(/^@/, '').toLowerCase();
        const allFarmers = await localDatabase.getAllCommunityFarmers();
        const allUsers = await localDatabase.getAllUsers();
        const allPosts = await localDatabase.getCommunityPosts('all');

        let matched =
          allFarmers.find((f) =>
            f.id === userId ||
            f.authorId === userId ||
            (f.username && f.username.toLowerCase() === cleanUserId) ||
            (f.name && f.name.toLowerCase() === cleanUserId)
          ) ||
          allUsers.find((u) =>
            u.id === userId ||
            (u.user_metadata?.username && u.user_metadata.username.toLowerCase() === cleanUserId) ||
            (u.email && u.email.toLowerCase() === cleanUserId) ||
            (u.user_metadata?.full_name && u.user_metadata.full_name.toLowerCase() === cleanUserId)
          ) ||
          null;

        // Fallback: If not found in users list, reconstruct from their community posts
        if (!matched) {
          const authorPost = allPosts.find((p) =>
            p.authorId === userId ||
            (p.authorUsername && p.authorUsername.toLowerCase() === cleanUserId) ||
            (p.authorName && p.authorName.toLowerCase() === cleanUserId)
          );
          if (authorPost) {
            matched = {
              id: authorPost.authorId || userId,
              name: authorPost.authorName,
              username: authorPost.authorUsername,
              avatar: authorPost.authorAvatar,
              farm: authorPost.authorFarm,
              province: authorPost.authorFarm,
              bio: isAr ? 'فلاح مسجل ومشارك في مجتمع سُقيا.' : 'Membre actif de la communauté SAQYA.',
              isVerified: false,
            };
          }
        }

        if (matched) {
          const mMeta = matched.user_metadata || {};
          const matchedTarget = {
            id: matched.id || matched.authorId,
            full_name: matched.name || matched.authorName || mMeta.full_name || (isAr ? 'فلاح سُقيا' : 'Agriculteur SAQYA'),
            username: matched.username || matched.authorUsername || mMeta.username || cleanUserId || 'farmer',
            phone: matched.phone || mMeta.phone || '',
            province: matched.province || mMeta.province || (isAr ? 'المملكة المغربية' : 'Maroc'),
            farm_name: matched.farm || matched.authorFarm || mMeta.farm_name || (isAr ? 'ضيعة سُقيا' : 'Ferme SAQYA'),
            bio: matched.bio || mMeta.bio || (isAr ? 'عضو في مجتمع سُقيا الفلاحي الذكي.' : 'Membre de la communauté SAQYA.'),
            avatar: matched.avatar || matched.authorAvatar || mMeta.avatar || '',
            coverPhoto: matched.coverPhoto || mMeta.coverPhoto || '',
            isVerified: matched.isVerified ?? Boolean(mMeta.is_verified),
          };
          if (isMounted) setTargetFarmer(matchedTarget);

          // Check if this farmer owns a store
          const s = await localDatabase.getStoreByUserId(matchedTarget.id);
          if (isMounted && s) {
            setStoreInfo(s);
            const prods = await localDatabase.getStoreProducts(s.id);
            if (isMounted) setStoreProducts(prods || []);
          }
        }
      }
    }

    loadProfile();
    return () => { isMounted = false; };
  }, [userId, isOwnProfile, user, currentUserId, isAr]);

  // Load social data (followers, following, posts, orders)
  const refreshSocialData = useCallback(async () => {
    if (!effectiveProfileId) return;

    try {
      const fList = await localDatabase.getUserFollowers(effectiveProfileId);
      const subList = await localDatabase.getUserFollowing(effectiveProfileId);
      setFollowers(fList);
      setFollowing(subList);

      if (!isOwnProfile) {
        const followingStatus = await localDatabase.isFollowingFarmer(currentUserId, effectiveProfileId);
        setIsFollowing(followingStatus);
      }

      // Load posts by this user
      const allPosts = await localDatabase.getCommunityPosts('all');
      const targetUsername = isOwnProfile
        ? (form.username || user?.user_metadata?.username)
        : targetFarmer?.username;

      const userPosts = allPosts.filter((p) => {
        if (p.authorId && (p.authorId === effectiveProfileId || p.authorId === userId)) return true;
        if (targetUsername) {
          const pUser = (p.authorUsername || '').replace(/^@/, '').toLowerCase();
          const tUser = targetUsername.replace(/^@/, '').toLowerCase();
          if (pUser && tUser && pUser === tUser) return true;
        }
        if (!isOwnProfile && targetFarmer?.full_name && p.authorName === targetFarmer.full_name) return true;
        return false;
      });
      setPosts(userPosts);

      // Load orders for own profile
      if (isOwnProfile) {
        const myOrders = await localDatabase.getOrdersForBuyer(user?.id, form.phone);
        const storedOrders = storageService.getOrders() || [];
        // Merge without duplicates
        const combinedOrders = [...myOrders];
        const existingIds = new Set(myOrders.map((o) => o.id));
        storedOrders.forEach((so) => {
          if (!existingIds.has(so.id)) {
            combinedOrders.push({
              id: so.id || `ORD-${Date.now()}`,
              productName: so.productName || (isAr ? 'طلب منتوجات فلاحية' : 'Produits agricoles'),
              totalPriceMAD: so.total || so.totalPriceMAD || 0,
              status: so.status || 'confirmed',
              storeName: so.storeName || (isAr ? 'كتالوج سُقيا الرسمي' : 'SAQYA Direct'),
              createdAt: so.createdAt || new Date().toISOString(),
            });
          }
        });
        setOrders(combinedOrders);
      }
    } catch (err) {
      console.warn('Error refreshing social data:', err);
    }
  }, [effectiveProfileId, isOwnProfile, currentUserId, form.username, form.phone, user, targetFarmer]);

  useEffect(() => {
    refreshSocialData();
  }, [refreshSocialData]);

  // Form input handlers (for own profile)
  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = (field, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast(isAr ? 'الملف يجب أن يكون صورة' : 'Le fichier doit être une image', 'warning');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast(isAr ? 'حجم الصورة يجب أن يكون أقل من 5MB' : 'L’image doit faire moins de 5 Mo', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      handleChange(field, ev.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleStoreLogoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !storeInfo?.id) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast(isAr ? 'حجم الصورة يجب أن يكون أقل من 5MB' : 'L’image doit faire moins de 5 Mo', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target.result;
      const updated = await localDatabase.updateStore(storeInfo.id, { logo: dataUrl });
      if (updated) {
        setStoreInfo((prev) => ({ ...prev, logo: dataUrl }));
        showToast(isAr ? 'تم تحديث شعار المتجر بنجاح' : 'Logo du magasin mis à jour', 'success');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleStoreBannerChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !storeInfo?.id) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast(isAr ? 'حجم الصورة يجب أن يكون أقل من 5MB' : 'L’image doit faire moins de 5 Mo', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target.result;
      const updated = await localDatabase.updateStore(storeInfo.id, { banner: dataUrl });
      if (updated) {
        setStoreInfo((prev) => ({ ...prev, banner: dataUrl }));
        showToast(isAr ? 'تم تحديث غلاف المتجر بنجاح' : 'Bannière mise à jour', 'success');
      }
    };
    reader.readAsDataURL(file);
  };

  // Save profile changes
  const handleSave = async () => {
    if (!form.full_name.trim()) {
      showToast(isAr ? 'الاسم الكامل مطلوب' : 'Le nom complet est requis', 'warning');
      return;
    }

    if (form.username && !/^[a-zA-Z0-9_\u0600-\u06FF]{3,30}$/.test(form.username)) {
      showToast(
        isAr
          ? 'اسم المستخدم يجب أن يكون بين 3 و30 حرفاً'
          : 'Le pseudo doit comporter 3 à 30 caractères',
        'warning'
      );
      return;
    }

    setIsSaving(true);
    try {
      const cleanPhone = form.phone.includes('@') ? '' : form.phone.trim();
      const updated = await updateProfile({
        full_name: form.full_name.trim(),
        username: form.username.trim().toLowerCase(),
        phone: cleanPhone,
        province: form.province.trim(),
        farm_name: form.farm_name.trim(),
        bio: form.bio.trim(),
        avatar: form.avatar,
        coverPhoto: form.coverPhoto,
      });
      if (updated) {
        setIsEditing(false);
        showToast(
          isAr ? 'تم حفظ الملف الشخصي بنجاح' : 'Profil enregistré avec succès',
          'success'
        );
      }
    } catch (err) {
      showToast(isAr ? 'حدث خطأ أثناء الحفظ' : 'Erreur lors de la sauvegarde', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Follow / Unfollow Toggle
  const handleToggleFollow = async () => {
    if (isGuest || !user || user.id === 'guest-user') {
      showToast(
        isAr
          ? 'يجب تسجيل الدخول بحساب فلاح حقيقي لمتابعة الفلاحين والتفاعل معهم.'
          : 'Veuillez vous connecter avec un compte réel pour suivre les agriculteurs.',
        'warning'
      );
      return;
    }
    if (!targetFarmer) return;
    try {
      const res = await localDatabase.toggleFollowFarmer(currentUserId, {
        id: targetFarmer.id,
        authorId: targetFarmer.id,
        name: targetFarmer.full_name,
        username: targetFarmer.username,
        avatar: targetFarmer.avatar,
        farm: targetFarmer.farm_name || targetFarmer.province,
      });
      setIsFollowing(res.isFollowing);
      refreshSocialData();
      showToast(
        res.isFollowing
          ? (isAr ? `أنت الآن تتابع ${targetFarmer.full_name}` : `Vous suivez maintenant ${targetFarmer.full_name}`)
          : (isAr ? `تم إلغاء متابعة ${targetFarmer.full_name}` : `Désabonné de ${targetFarmer.full_name}`),
        'success'
      );
    } catch (err) {
      console.error('Error toggling follow:', err);
    }
  };

  // Create Community Post directly from Profile
  const handlePostImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast(isAr ? 'حجم الصورة يجب أن يكون أقل من 5MB' : 'L’image doit faire moins de 5 Mo', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setNewPostImage(ev.target.result);
      setNewPostImagePreview(ev.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    setIsPublishingPost(true);
    try {
      await localDatabase.createCommunityPost({
        authorId: currentUserId,
        authorName: form.full_name || user?.user_metadata?.full_name || (isAr ? 'فلاح سُقيا' : 'Agriculteur SAQYA'),
        authorUsername: form.username || user?.user_metadata?.username || 'farmer',
        authorAvatar: form.avatar || user?.user_metadata?.avatar || '',
        authorFarm: form.farm_name || form.province || 'ضيعة سُقيا',
        category: newPostCategory,
        content: newPostContent.trim(),
        image: newPostImage || null,
      });

      setNewPostContent('');
      setNewPostImage(null);
      setNewPostImagePreview('');
      showToast(isAr ? 'تم نشر تدوينتك بنجاح في المجتمع' : 'Publication partagée avec succès', 'success');
      refreshSocialData();
    } catch (err) {
      showToast(isAr ? 'حدث خطأ أثناء النشر' : 'Erreur lors de la publication', 'error');
    } finally {
      setIsPublishingPost(false);
    }
  };

  // Like & Comment handlers
  const handleToggleLike = async (postId) => {
    await localDatabase.togglePostLike(postId, currentUserId);
    refreshSocialData();
  };

  const handleAddComment = async (postId) => {
    const text = commentInputs[postId]?.trim();
    if (!text) return;

    await localDatabase.addPostComment(postId, {
      authorId: currentUserId,
      authorName: form.full_name || user?.user_metadata?.full_name || (isAr ? 'فلاح سُقيا' : 'Agriculteur SAQYA'),
      authorUsername: form.username || user?.user_metadata?.username || 'farmer',
      authorAvatar: form.avatar || user?.user_metadata?.avatar || '',
      text,
    });

    setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
    refreshSocialData();
  };

  const handleToggleCommentLike = async (postId, commentId) => {
    try {
      await localDatabase.toggleCommentLike(postId, commentId, currentUserId);
      refreshSocialData();
    } catch (e) {
      console.warn('Failed to toggle comment like', e);
    }
  };

  const handleAddCommentReply = async (postId, commentId) => {
    const text = replyInputs[commentId]?.trim();
    if (!text) return;

    try {
      await localDatabase.addCommentReply(postId, commentId, {
        authorId: currentUserId,
        authorName: form.full_name || user?.user_metadata?.full_name || (isAr ? 'فلاح سُقيا' : 'Agriculteur SAQYA'),
        authorUsername: form.username || user?.user_metadata?.username || 'farmer',
        authorAvatar: form.avatar || user?.user_metadata?.avatar || '',
        text,
      });
      setReplyInputs((prev) => ({ ...prev, [commentId]: '' }));
      setActiveReplyCommId(null);
      refreshSocialData();
    } catch (e) {
      console.warn('Failed to add comment reply', e);
    }
  };

  const handleDeletePost = async (postId) => {
    if (!window.confirm(isAr ? 'هل أنت متأكد من حذف هذا المنشور؟' : 'Supprimer cette publication ?')) return;
    try {
      await localDatabase.deleteCommunityPost(postId, currentUserId, isAdmin);
      showToast(isAr ? 'تم حذف المنشور' : 'Publication supprimée', 'success');
      refreshSocialData();
    } catch (err) {
      showToast(isAr ? 'تعذر حذف المنشور' : 'Impossible de supprimer', 'error');
    }
  };

  // Filtered Store Products
  const filteredStoreProducts = useMemo(() => {
    return storeProducts.filter((p) => {
      if (selectedStoreCat !== 'all' && p.category !== selectedStoreCat) return false;
      if (storeSearchTerm.trim()) {
        const q = storeSearchTerm.toLowerCase();
        return (
          p.nameAr?.toLowerCase().includes(q) ||
          p.nameFr?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [storeProducts, selectedStoreCat, storeSearchTerm]);

  // Direct WhatsApp Order
  const handleOrderStoreProduct = (prod) => {
    const phone = storeInfo?.whatsapp || storeInfo?.phone || '212661234567';
    const prodName = isAr ? prod.nameAr : (prod.nameFr || prod.nameAr);
    const text = isAr
      ? `السلام عليكم ورحمة الله، شفت هاد المنتوج [${prodName}] بثمن [${prod.price}] درهم فالمتجر ديالك [${storeInfo?.storeName}] فمنصة سُقيا، وبغيت نتواصل معاك لتأكيد الشراء والتوصيل.`
      : `Bonjour boutique ${storeInfo?.storeName}, je suis intéressé par le produit [${prodName}] à ${prod.price} MAD. Merci pour les informations.`;
    window.open(`https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(text)}`, '_blank');
  };

  // Add New Product to Store
  const handleSaveNewStoreProd = async (e) => {
    e.preventDefault();
    if (!newProdName.trim() || !newProdPrice) return;
    setIsSubmittingProd(true);
    try {
      const created = await localDatabase.addStoreProduct({
        storeId: storeInfo.id,
        nameAr: newProdName.trim(),
        nameFr: newProdName.trim(),
        category: newProdCat,
        price: Number(newProdPrice),
        stockCount: Number(newProdStock) || 10,
        descriptionAr: newProdDesc.trim(),
        image: newProdImage.trim() || 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=400&q=80',
      });
      setStoreProducts((prev) => [created, ...prev]);
      setShowAddProdModal(false);
      setNewProdName('');
      setNewProdPrice('');
      setNewProdDesc('');
      setNewProdImage('');
      showToast(isAr ? 'تمت إضافة المنتوج بنجاح إلى متجرك' : 'Produit ajouté avec succès à votre boutique', 'success');
    } catch (err) {
      showToast(err.message || 'فشلت إضافة المنتوج', 'error');
    } finally {
      setIsSubmittingProd(false);
    }
  };

  // Display attributes based on own vs foreign profile
  const avatarSrc = (isOwnProfile ? form.avatar : targetFarmer?.avatar) || DEFAULT_AVATAR;
  const coverSrc = (isOwnProfile ? form.coverPhoto : targetFarmer?.coverPhoto) || DEFAULT_COVER;
  const displayName = isOwnProfile
    ? (form.full_name || (isAr ? 'فلاح سُقيا' : 'Agriculteur SAQYA'))
    : (targetFarmer?.full_name || (isAr ? 'فلاح سُقيا' : 'Agriculteur SAQYA'));
  const displayUsername = isOwnProfile
    ? (form.username ? `@${form.username}` : '@agriculteur')
    : (targetFarmer?.username ? `@${targetFarmer.username}` : '@agriculteur');
  const displayFarm = isOwnProfile
    ? (form.farm_name || form.province || (isAr ? 'المملكة المغربية' : 'Maroc'))
    : (targetFarmer?.farm_name || targetFarmer?.province || (isAr ? 'المملكة المغربية' : 'Maroc'));
  const displayBio = isOwnProfile
    ? form.bio
    : (targetFarmer?.bio || (isAr ? 'فلاح ومستشار زراعي مسجل في شبكة سُقيا الذكية.' : 'Agriculteur membre du réseau SAQYA.'));
  const safePhone = form.phone && !form.phone.includes('@') ? form.phone : '—';

  // Synchronized Blue Verified Badge (Visible on both personal account and store account)
  const hasVerifiedBadge = Boolean(
    isAdmin ||
    targetFarmer?.isVerified ||
    targetFarmer?.user_metadata?.is_verified ||
    user?.user_metadata?.is_verified ||
    storeInfo?.isVerified ||
    storeInfo?.packId === 'vip' ||
    storeInfo?.packId === 'mega_vip' ||
    storeInfo?.packId === 'mega_vip_combo'
  );

  return (
    <div className="fp-page">
      {/* ═══ TOP 2-WAY SWITCHER: PERSONAL ACCOUNT vs STORE PROFILE (Only if store exists) ═══ */}
      {storeInfo && (
        <div className="fp-mode-switcher-container">
          <div className="fp-mode-switcher-bar">
            <button
              type="button"
              className={`fp-mode-tab-btn ${activeMode === 'account' ? 'active' : ''}`}
              onClick={() => {
                setActiveMode('account');
                setSearchParams({});
              }}
            >
              <User size={18} />
              <span>{isAr ? 'حسابي الشخصي ومجتمعي' : (isFr ? 'Mon Compte Personnel' : 'Personal Profile')}</span>
            </button>

            <button
              type="button"
              className={`fp-mode-tab-btn ${activeMode === 'store' ? 'active' : ''}`}
              onClick={() => {
                setActiveMode('store');
                setSearchParams({ mode: 'store' });
              }}
            >
              <Store size={18} />
              <span>{isAr ? `متجري الفلاحي (${storeInfo.storeName})` : (isFr ? `Ma Boutique (${storeInfo.storeName})` : `My Store (${storeInfo.storeName})`)}</span>
              {storeInfo.isVerified && <InstagramVerifiedBadge size={16} />}
            </button>
          </div>
        </div>
      )}

      {/* ═══ VIEW 1: STORE PROFILE MODE ═══ */}
      {storeInfo && activeMode === 'store' ? (
        <div className="fp-store-profile-mode">
          {/* Store Cover Banner */}
          <div className="fp-cover-wrapper">
            <img
              src={
                storeInfo.banner && !storeInfo.banner.includes('photo-1500937386664')
                  ? storeInfo.banner
                  : DEFAULT_COVER
              }
              alt={storeInfo.storeName}
              className="fp-cover-img"
              onError={(e) => { e.target.src = DEFAULT_COVER; }}
            />
            {isOwnProfile && (
              <label className="fp-change-cover-btn" title={isAr ? 'تغيير غلاف المتجر' : 'Changer la bannière de la boutique'}>
                <Camera size={16} />
                <span>{isAr ? 'تغيير غلاف المتجر' : 'Changer le banner'}</span>
                <input type="file" accept="image/*" onChange={handleStoreBannerChange} style={{ display: 'none' }} />
              </label>
            )}
          </div>

          {/* Store Header Card */}
          <div className="fp-header-card">
            <div className="fp-avatar-row">
              <div className="fp-avatar-wrapper">
                <img
                  src={
                    storeInfo.logo && !storeInfo.logo.includes('photo-1595974482597')
                      ? storeInfo.logo
                      : DEFAULT_STORE_LOGO
                  }
                  alt={storeInfo.storeName}
                  className="fp-avatar-img"
                  onError={(e) => { e.target.src = DEFAULT_STORE_LOGO; }}
                />
                {isOwnProfile && (
                  <label className="fp-avatar-camera-btn" title={isAr ? 'تغيير شعار المتجر' : 'Changer le logo'}>
                    <Camera size={16} />
                    <input type="file" accept="image/*" onChange={handleStoreLogoChange} style={{ display: 'none' }} />
                  </label>
                )}
                {hasVerifiedBadge && (
                  <span className="fp-verified-badge" title={isAr ? 'متجر موثق رسمياً' : 'Boutique Vérifiée'}>
                    <InstagramVerifiedBadge size={18} />
                  </span>
                )}
              </div>

              {/* Store Actions */}
              <div className="fp-header-actions">
                {storeInfo.whatsapp && (
                  <a
                    href={`https://wa.me/${storeInfo.whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                      isAr
                        ? `السلام عليكم متجر ${storeInfo.storeName}، شفت البروفايل ديال المتجر فمنصة سُقيا وبغيت نسولكم على المنتجات.`
                        : `Bonjour boutique ${storeInfo.storeName}, je vous contacte depuis SAQYA.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="fp-action-btn fp-action-btn--wa"
                  >
                    <MessageCircle size={16} />
                    <span>WhatsApp</span>
                  </a>
                )}

                {storeInfo.phone && (
                  <a
                    href={`tel:${storeInfo.phone}`}
                    className="fp-action-btn"
                    style={{ background: '#f8fafc', border: '1px solid #cbd5e1', color: '#0f172a' }}
                  >
                    <Phone size={15} />
                    <span dir="ltr">{storeInfo.phone}</span>
                  </a>
                )}

                <button
                  type="button"
                  className="fp-action-btn"
                  style={{ background: '#f8fafc', border: '1px solid #cbd5e1', color: '#0f172a' }}
                  onClick={() => {
                    if (navigator.clipboard) {
                      navigator.clipboard.writeText(window.location.href);
                      showToast(isAr ? 'تم نسخ رابط بروفايل المتجر بنجاح' : 'Lien du magasin copié', 'success');
                    }
                  }}
                >
                  <Share2 size={15} />
                  <span>{isAr ? 'مشاركة' : 'Partager'}</span>
                </button>

                {isOwnProfile && (
                  <button
                    type="button"
                    className="fp-action-btn fp-action-btn--save"
                    onClick={() => setShowAddProdModal(true)}
                  >
                    <Plus size={16} />
                    <span>{isAr ? 'إضافة منتوج للبيع' : 'Ajouter un produit'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Store Identity */}
            <div className="fp-identity-info">
              <div className="fp-name-row">
                <h1 className="fp-name">{storeInfo.storeName}</h1>
                {hasVerifiedBadge && (
                  <span className="fp-title-verified" title={isAr ? 'متجر موثق رسمياً' : 'Boutique vérifiée'}>
                    <InstagramVerifiedBadge size={22} />
                  </span>
                )}
                <span className="fp-role-tag" style={{ marginInlineStart: '8px' }}>
                  {storeInfo.category === 'irrigation'
                    ? (isAr ? 'تجهيزات الري الحديث' : 'Irrigation')
                    : storeInfo.category === 'seeds'
                    ? (isAr ? 'بذور وشتائل' : 'Semences')
                    : storeInfo.category === 'fertilizers'
                    ? (isAr ? 'أسمدة ومخصبات' : 'Engrais')
                    : (isAr ? 'متجر فلاحي' : 'Boutique Agricole')}
                </span>
              </div>

              <div className="fp-location-meta">
                <MapPin size={14} className="fp-loc-icon" />
                <span>{storeInfo.city} • {isAr ? `إدارة: ${storeInfo.ownerName}` : `Géré par : ${storeInfo.ownerName}`}</span>
              </div>

              {storeInfo.bio && <p className="fp-bio-desc">{storeInfo.bio}</p>}
            </div>

            {/* Live Stats Strip */}
            <div className="fp-stats-strip">
              <div className="fp-stat-box">
                <strong className="fp-stat-val text-emerald">{storeProducts.length}</strong>
                <span className="fp-stat-lbl">{isAr ? 'منتوجات معروضة' : 'Produits'}</span>
              </div>

              <div className="fp-stat-box">
                <strong className="fp-stat-val">{storeInfo.totalSalesMAD?.toLocaleString() || 0} MAD</strong>
                <span className="fp-stat-lbl">{isAr ? 'حجم المبيعات' : 'Ventes'}</span>
              </div>

              <div className="fp-stat-box">
                <strong className="fp-stat-val text-amber" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  {storeInfo.rating || 5.0} <Star size={15} fill="#f59e0b" color="#f59e0b" />
                </strong>
                <span className="fp-stat-lbl">{isAr ? `${storeInfo.reviewsCount || 1} تقييم فلاحي` : 'Avis vérifiés'}</span>
              </div>

              <div className="fp-stat-box">
                <strong className="fp-stat-val">{storeInfo.itemsSold || storeProducts.length * 3}</strong>
                <span className="fp-stat-lbl">{isAr ? 'مبيعة منجزة' : 'Articles vendus'}</span>
              </div>
            </div>
          </div>

          {/* Store Products Catalogue Grid */}
          <div className="fp-store-products-container">
            <div className="fp-store-controls-row">
              <div className="fp-store-search-box">
                <Search size={17} />
                <input
                  type="text"
                  placeholder={isAr ? 'ابحث في منتجات المتجر...' : 'Rechercher un produit...'}
                  value={storeSearchTerm}
                  onChange={(e) => setStoreSearchTerm(e.target.value)}
                />
              </div>

              <div className="fp-store-cats-row">
                <button
                  type="button"
                  className={`fp-store-cat-pill ${selectedStoreCat === 'all' ? 'active' : ''}`}
                  onClick={() => setSelectedStoreCat('all')}
                >
                  {isAr ? 'كافة المنتوجات' : 'Tous'} ({storeProducts.length})
                </button>
                <button
                  type="button"
                  className={`fp-store-cat-pill ${selectedStoreCat === 'irrigation' ? 'active' : ''}`}
                  onClick={() => setSelectedStoreCat(selectedStoreCat === 'irrigation' ? 'all' : 'irrigation')}
                >
                  {isAr ? 'معدات الري والسقي' : 'Irrigation'}
                </button>
                <button
                  type="button"
                  className={`fp-store-cat-pill ${selectedStoreCat === 'seeds' ? 'active' : ''}`}
                  onClick={() => setSelectedStoreCat(selectedStoreCat === 'seeds' ? 'all' : 'seeds')}
                >
                  {isAr ? 'البذور' : 'Semences'}
                </button>
                <button
                  type="button"
                  className={`fp-store-cat-pill ${selectedStoreCat === 'fertilizers' ? 'active' : ''}`}
                  onClick={() => setSelectedStoreCat(selectedStoreCat === 'fertilizers' ? 'all' : 'fertilizers')}
                >
                  {isAr ? 'الأسمدة' : 'Engrais'}
                </button>
              </div>
            </div>

            {filteredStoreProducts.length === 0 ? (
              <div className="fp-empty-feed-card">
                <Package size={40} className="fp-empty-icon" />
                <h3>{isAr ? 'لا توجد منتجات مطابقة في المتجر' : 'Aucun produit disponible'}</h3>
                <p>{isAr ? 'لم يتم العثور على أي منتوج يطابق البحث أو الفئة المحددة.' : 'Aucun produit ne correspond à vos critères.'}</p>
              </div>
            ) : (
              <div className="fp-store-grid">
                {filteredStoreProducts.map((p) => (
                  <div key={p.id} className="fp-store-prod-card">
                    <div className="fp-store-prod-img-wrap">
                      <img
                        src={p.image}
                        alt={isAr ? p.nameAr : (p.nameFr || p.nameAr)}
                        className="fp-store-prod-img"
                        onError={(e) => {
                          e.target.src = 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=400&q=80';
                        }}
                      />
                      <span className="fp-store-prod-badge">{p.badgeAr || p.category}</span>
                    </div>

                    <div className="fp-store-prod-content">
                      <span className="fp-store-prod-cat">{p.category}</span>
                      <h4 className="fp-store-prod-title">{isAr ? p.nameAr : (p.nameFr || p.nameAr)}</h4>
                      <div className="fp-store-prod-footer">
                        <span className="fp-store-prod-price">
                          {p.price} <small>MAD</small>
                        </span>
                        <button
                          type="button"
                          className="fp-store-wa-btn"
                          onClick={() => handleOrderStoreProduct(p)}
                        >
                          <MessageCircle size={14} />
                          <span>WhatsApp</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* ═══ VIEW 2: PERSONAL SOCIAL ACCOUNT ═══ */
        <div className="fp-personal-profile-mode">
          {/* ═══ COVER PHOTO BANNER ═══ */}
          <div className="fp-cover-wrapper">
        <img
          src={coverSrc}
          alt="cover"
          className="fp-cover-img"
          onError={(e) => { e.target.src = DEFAULT_COVER; }}
        />
        {isOwnProfile && isEditing && (
          <div className="fp-cover-actions-group">
            <label className="fp-cover-upload-btn" title={isAr ? 'تغيير صورة الغلاف' : 'Changer la couverture'}>
              <Camera size={16} />
              <span>{isAr ? 'تغيير الغلاف' : 'Changer le cover'}</span>
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => handleImageUpload('coverPhoto', e)}
              />
            </label>
            {form.coverPhoto && (
              <button
                type="button"
                className="fp-cover-reset-btn"
                onClick={() => handleChange('coverPhoto', '')}
              >
                <X size={14} />
                <span>{isAr ? 'افتراضي' : 'Défaut'}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* ═══ PROFILE HEADER CARD (Facebook / LinkedIn Style) ═══ */}
      <div className="fp-header-card">
        <div className="fp-avatar-row">
          <div className="fp-avatar-wrapper">
            <img
              src={avatarSrc}
              alt={displayName}
              className="fp-avatar-img"
              onError={(e) => { e.target.src = DEFAULT_AVATAR; }}
            />
            {hasVerifiedBadge && (
              <span className="fp-verified-badge" title={isAr ? 'موثق رسمياً' : 'Profil Vérifié'}>
                <InstagramVerifiedBadge size={16} />
              </span>
            )}
            {isOwnProfile && isEditing && (
              <div className="fp-avatar-edit-controls">
                <label className="fp-avatar-upload-btn" title={isAr ? 'تغيير الصورة' : 'Changer l’avatar'}>
                  <Camera size={15} />
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => handleImageUpload('avatar', e)}
                  />
                </label>
                {form.avatar && (
                  <button
                    type="button"
                    className="fp-avatar-reset-btn"
                    onClick={() => handleChange('avatar', '')}
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Action buttons (Follow / Edit / Store) */}
          <div className="fp-header-actions">
            {isOwnProfile ? (
              !isEditing ? (
                <button
                  type="button"
                  className="fp-action-btn fp-action-btn--edit"
                  onClick={() => setIsEditing(true)}
                >
                  <Edit3 size={16} />
                  <span>{isAr ? 'تعديل الملف الشخصي' : (isFr ? 'Modifier le profil' : 'Edit Profile')}</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="fp-action-btn fp-action-btn--save"
                    onClick={handleSave}
                    disabled={isSaving}
                  >
                    <Save size={16} />
                    <span>{isSaving ? (isAr ? 'جارٍ الحفظ...' : 'Enregistrement...') : (isAr ? 'حفظ' : 'Enregistrer')}</span>
                  </button>
                  <button
                    type="button"
                    className="fp-action-btn fp-action-btn--cancel"
                    onClick={() => setIsEditing(false)}
                  >
                    <X size={16} />
                    <span>{isAr ? 'إلغاء' : 'Annuler'}</span>
                  </button>
                </>
              )
            ) : (
              <>
                <button
                  type="button"
                  className={`fp-action-btn fp-action-btn--follow ${isFollowing ? 'following' : 'not-following'}`}
                  onClick={handleToggleFollow}
                >
                  {isFollowing ? (
                    <>
                      <UserCheck size={16} />
                      <span>{isAr ? 'متابَع' : (isFr ? 'Abonné' : 'Following')}</span>
                    </>
                  ) : (
                    <>
                      <UserPlus size={16} />
                      <span>{isAr ? 'متابعة' : (isFr ? 'Suivre' : 'Follow')}</span>
                    </>
                  )}
                </button>

                <a
                  href={`https://wa.me/212661234567?text=${encodeURIComponent(
                    `السلام عليكم الأخ ${displayName}، شفت البروفايل ديالك فمجتمع سُقيا وبغيت نتواصل معاك.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="fp-action-btn fp-action-btn--wa"
                >
                  <MessageCircle size={16} />
                  <span>WhatsApp</span>
                </a>
              </>
            )}

            {/* If has store, switch to store view button */}
            {storeInfo && (
              <button
                type="button"
                className="fp-action-btn fp-action-btn--store"
                onClick={() => {
                  setActiveMode('store');
                  setSearchParams({ mode: 'store' });
                }}
                title={isAr ? `عرض متجر [${storeInfo.storeName}]` : `Boutique [${storeInfo.storeName}]`}
              >
                <Store size={16} />
                <span>{isAr ? 'المتجر الفلاحي' : (isFr ? 'Boutique' : 'Store')}</span>
                {storeInfo.isVerified && <InstagramVerifiedBadge size={14} />}
              </button>
            )}
          </div>
        </div>

        {/* Identity & Bio */}
        <div className="fp-identity-info">
          <div className="fp-name-row">
            <h1 className="fp-name">{displayName}</h1>
            {hasVerifiedBadge && (
              <span className="fp-title-verified" title={isAr ? 'حساب موثق رسمياً' : 'Compte vérifié'}>
                <InstagramVerifiedBadge size={22} />
              </span>
            )}
            <span className="fp-handle">{displayUsername}</span>
          </div>

          <div className="fp-location-meta">
            <MapPin size={14} className="fp-loc-icon" />
            <span>{displayFarm}</span>
          </div>

          {displayBio && <p className="fp-bio-desc">{displayBio}</p>}
        </div>

        {/* Live Interactive Stats Bar */}
        <div className="fp-stats-strip">
          <button
            type="button"
            className="fp-stat-box"
            onClick={() => {
              setFollowModalTab('followers');
              setShowFollowModal(true);
            }}
          >
            <strong className="fp-stat-val">{followers.length}</strong>
            <span className="fp-stat-lbl">{isAr ? 'متابع' : (isFr ? 'Abonnés' : 'Followers')}</span>
          </button>

          <button
            type="button"
            className="fp-stat-box"
            onClick={() => {
              setFollowModalTab('following');
              setShowFollowModal(true);
            }}
          >
            <strong className="fp-stat-val">{following.length}</strong>
            <span className="fp-stat-lbl">{isAr ? 'يتابع' : (isFr ? 'Abonnements' : 'Following')}</span>
          </button>

          <button
            type="button"
            className="fp-stat-box"
            onClick={() => setProfileTab('posts')}
          >
            <strong className="fp-stat-val">{posts.length}</strong>
            <span className="fp-stat-lbl">{isAr ? 'منشورات' : (isFr ? 'Publications' : 'Posts')}</span>
          </button>

          {isOwnProfile && (
            <button
              type="button"
              className="fp-stat-box"
              onClick={() => setProfileTab('orders')}
            >
              <strong className="fp-stat-val">{orders.length}</strong>
              <span className="fp-stat-lbl">{isAr ? 'مشترياتي' : (isFr ? 'Achats' : 'Orders')}</span>
            </button>
          )}
        </div>
      </div>

      {/* ═══ EDIT PROFILE DRAWER (When user clicks Edit) ═══ */}
      {isOwnProfile && isEditing && (
        <div className="fp-inline-edit-box">
          <h3 className="fp-edit-box-title">
            <Edit3 size={18} />
            <span>{isAr ? 'تعديل المعلومات الشخصية والفلاحية' : 'Modifier les informations du profil'}</span>
          </h3>
          <div className="fp-edit-fields-grid">
            <div className="fp-form-group">
              <label>{isAr ? 'الاسم الكامل *' : 'Nom complet *'}</label>
              <input
                type="text"
                className="fp-form-input"
                value={form.full_name}
                onChange={(e) => handleChange('full_name', e.target.value)}
                placeholder={isAr ? 'الاسم الكامل' : 'Nom et prénom'}
              />
            </div>
            <div className="fp-form-group">
              <label>{isAr ? 'المعرف (@)' : 'Nom d’utilisateur (@)'}</label>
              <input
                type="text"
                className="fp-form-input"
                value={form.username}
                onChange={(e) => handleChange('username', e.target.value.replace(/\s/g, '_').toLowerCase())}
                placeholder="nom_utilisateur"
              />
            </div>
            <div className="fp-form-group">
              <label>{isAr ? 'رقم الهاتف' : 'Numéro de téléphone'}</label>
              <input
                type="tel"
                className="fp-form-input"
                value={form.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                placeholder="06XXXXXXXX"
                dir="ltr"
              />
            </div>
            <div className="fp-form-group">
              <label>{isAr ? 'الجهة أو الإقليم' : 'Province / Région'}</label>
              <input
                type="text"
                className="fp-form-input"
                value={form.province}
                onChange={(e) => handleChange('province', e.target.value)}
                placeholder={isAr ? 'سوس، بركان، تادلة...' : 'Agadir, Fès, Meknès...'}
              />
            </div>
            <div className="fp-form-group full-width">
              <label>{isAr ? 'اسم الضيعة الفلاحية' : 'Nom de l’exploitation'}</label>
              <input
                type="text"
                className="fp-form-input"
                value={form.farm_name}
                onChange={(e) => handleChange('farm_name', e.target.value)}
                placeholder={isAr ? 'ضيعة واحة سوس، مزرعة الأطلس...' : 'Domaine Oasis, Ferme Atlas...'}
              />
            </div>
            <div className="fp-form-group full-width">
              <label>{isAr ? 'نبذة عنك (Bio)' : 'Biographie'}</label>
              <textarea
                className="fp-form-textarea"
                rows={2}
                value={form.bio}
                onChange={(e) => handleChange('bio', e.target.value)}
                placeholder={isAr ? 'تحدث باختصار عن ضيعتك ومحاصيلك...' : 'Parlez de vous et de vos cultures...'}
                maxLength={200}
              />
            </div>
          </div>
        </div>
      )}

      {/* ═══ PROFILE CONTENT TABS ═══ */}
      <div className="fp-tabs-navigation">
        <button
          type="button"
          className={`fp-tab-link ${profileTab === 'posts' ? 'active' : ''}`}
          onClick={() => setProfileTab('posts')}
        >
          <FileText size={17} />
          <span>{isAr ? `المنشورات (${posts.length})` : (isFr ? `Publications (${posts.length})` : `Posts (${posts.length})`)}</span>
        </button>

        {isOwnProfile && (
          <button
            type="button"
            className={`fp-tab-link ${profileTab === 'orders' ? 'active' : ''}`}
            onClick={() => setProfileTab('orders')}
          >
            <ShoppingBag size={17} />
            <span>{isAr ? `مشترياتي وطلباتي (${orders.length})` : (isFr ? `Mes Achats (${orders.length})` : `Purchases (${orders.length})`)}</span>
          </button>
        )}

        <button
          type="button"
          className={`fp-tab-link ${profileTab === 'about' ? 'active' : ''}`}
          onClick={() => setProfileTab('about')}
        >
          <User size={17} />
          <span>{isAr ? 'نبذة ومعلومات' : (isFr ? 'À propos' : 'About')}</span>
        </button>
      </div>

      {/* ═══ TAB 1: SOCIAL PUBLICATIONS TIMELINE ═══ */}
      {profileTab === 'posts' && (
        <div className="fp-timeline-container">
          {/* Create Post Box (Only on own profile) */}
          {isOwnProfile && (
            <div className="fp-create-post-card">
              <div className="fp-create-post-top">
                <img src={avatarSrc} alt={displayName} className="fp-create-avatar" />
                <textarea
                  className="fp-create-textarea"
                  rows={2}
                  placeholder={
                    isAr
                      ? 'ما الجديد في ضيعتك اليوم؟ شارك محصولك، استشارتك أو تجربة الري...'
                      : (isFr
                      ? 'Quoi de neuf sur votre exploitation ? Partagez une récolte, question ou astuce...'
                      : 'What’s new on your farm? Share crops, irrigation advice or tips...')
                  }
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                />
              </div>

              {/* Photo preview */}
              {newPostImagePreview && (
                <div className="fp-create-preview-wrap">
                  <img src={newPostImagePreview} alt="Upload preview" className="fp-create-preview-img" />
                  <button
                    type="button"
                    className="fp-remove-preview-btn"
                    onClick={() => {
                      setNewPostImage(null);
                      setNewPostImagePreview('');
                    }}
                  >
                    <X size={14} />
                  </button>
                </div>
              )}

              <div className="fp-create-post-footer">
                <div className="fp-create-left-controls">
                  <label className="fp-upload-media-btn" title={isAr ? 'إرفاق صورة' : 'Ajouter une photo'}>
                    <ImageIcon size={18} />
                    <span>{isAr ? 'صورة' : 'Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={handlePostImageChange}
                    />
                  </label>

                  <select
                    className="fp-category-select"
                    value={newPostCategory}
                    onChange={(e) => setNewPostCategory(e.target.value)}
                  >
                    <option value="advice">{isAr ? 'نصيحة وتجربة' : 'Conseil'}</option>
                    <option value="question">{isAr ? 'سؤال واستفسار' : 'Question'}</option>
                    <option value="crops">{isAr ? 'محصول وموسم' : 'Récolte'}</option>
                    <option value="general">{isAr ? 'عام' : 'Général'}</option>
                  </select>
                </div>

                <button
                  type="button"
                  className="fp-publish-btn"
                  onClick={handleCreatePost}
                  disabled={isPublishingPost || !newPostContent.trim()}
                >
                  <Send size={15} />
                  <span>{isPublishingPost ? (isAr ? 'نشر...' : 'Publication...') : (isAr ? 'نشر' : 'Publier')}</span>
                </button>
              </div>
            </div>
          )}

          {/* Posts Feed */}
          {posts.length === 0 ? (
            <div className="fp-empty-feed-card">
              <Tractor size={42} className="fp-empty-icon" />
              <h3>{isAr ? 'لا توجد أي منشورات بعد' : (isFr ? 'Aucune publication pour le moment' : 'No posts yet')}</h3>
              <p>
                {isOwnProfile
                  ? (isAr
                    ? 'شارك أول تدوينة أو صورة لضيعتك ليتفاعل معك فلاحو المغرب في منصة سُقيا.'
                    : 'Partagez votre première publication pour échanger avec les agriculteurs.')
                  : (isAr
                    ? 'لم يقم هذا الفلاح بنشر أي محتوى حتى الآن.'
                    : 'Cet agriculteur n’a pas encore publié de contenu.')}
              </p>
            </div>
          ) : (
            <div className="fp-posts-stack">
              {posts.map((post) => {
                const isLiked = Array.isArray(post.likes) && post.likes.includes(currentUserId);
                const likesCount = Array.isArray(post.likes) ? post.likes.length : 0;
                const commentsCount = Array.isArray(post.comments) ? post.comments.length : 0;
                const isCommentsOpen = !!expandedComments[post.id];
                const canDelete = isOwnProfile || isAdmin || post.authorId === currentUserId;

                return (
                  <article key={post.id} className="fp-post-item">
                    {/* Post Header */}
                    <div className="fp-post-top-row">
                      <div className="fp-post-author-box">
                        <img
                          src={avatarSrc}
                          alt={displayName}
                          className="fp-post-avatar-img"
                          onError={(e) => { e.target.src = DEFAULT_AVATAR; }}
                        />
                        <div>
                          <div className="fp-post-author-names" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <strong>{displayName}</strong>
                            {(hasVerifiedBadge || post.isVerified) && (
                              <InstagramVerifiedBadge size={14} title="حساب موثق" />
                            )}
                            <span className="fp-post-username">{displayUsername}</span>
                          </div>
                          <div className="fp-post-sub-line">
                            <span>{post.authorFarm || displayFarm}</span>
                            <span>•</span>
                            <span className="fp-post-date">
                              {new Date(post.createdAt || Date.now()).toLocaleDateString(
                                isAr ? 'ar-MA' : isFr ? 'fr-FR' : 'en-US',
                                { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }
                              )}
                            </span>
                          </div>
                        </div>
                      </div>

                      {canDelete && (
                        <button
                          type="button"
                          className="fp-post-delete-btn"
                          onClick={() => handleDeletePost(post.id)}
                          title={isAr ? 'حذف المنشور' : 'Supprimer'}
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>

                    {/* Post Content */}
                    <p className="fp-post-text-content">{post.content}</p>

                    {/* Post Media Image */}
                    {post.image && (
                      <div className="fp-post-image-container">
                        <img src={post.image} alt="Publication" className="fp-post-image" loading="lazy" />
                      </div>
                    )}

                    {/* Post Interactive Buttons Bar */}
                    <div className="fp-post-interactions-row">
                      <div className="fp-like-action-group" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <button
                          type="button"
                          className={`fp-interact-btn ${isLiked ? 'active' : ''}`}
                          onClick={() => handleToggleLike(post.id)}
                          title={isLiked ? (isAr ? 'إلغاء الإعجاب' : 'Je n’aime plus') : (isAr ? 'إعجاب' : 'J’aime')}
                        >
                          <Heart size={17} fill={isLiked ? '#ef4444' : 'none'} color={isLiked ? '#ef4444' : 'currentColor'} />
                        </button>
                        <button
                          type="button"
                          className="fp-likes-counter-clickable"
                          onClick={() => setLikersModalPostId(post.id)}
                          title={isAr ? 'عرض قائمة المعجبين' : 'Voir les mentions J’aime'}
                        >
                          <span>{likesCount}</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        className="fp-interact-btn"
                        onClick={() => setExpandedComments((prev) => ({ ...prev, [post.id]: !prev[post.id] }))}
                      >
                        <MessageCircle size={17} />
                        <span>{commentsCount}</span>
                      </button>

                      <button
                        type="button"
                        className="fp-interact-btn"
                        onClick={() => {
                          const url = `${window.location.origin}/market?tab=community&post=${post.id}`;
                          navigator?.clipboard?.writeText(url);
                          showToast(isAr ? 'تم نسخ رابط المنشور' : 'Lien copié', 'success');
                        }}
                        title={isAr ? 'مشاركة' : 'Partager'}
                      >
                        <Share2 size={17} />
                      </button>
                    </div>

                    {/* Comments Thread (Expandable) */}
                    {isCommentsOpen && (
                      <div className="fp-comments-thread">
                        {commentsCount > 0 ? (
                          <div className="fp-comments-items-list">
                            {post.comments.map((comm) => {
                              const commLikes = Array.isArray(comm.likes) ? comm.likes : [];
                              const isCommLiked = commLikes.includes(currentUserId);
                              const repliesList = Array.isArray(comm.replies) ? comm.replies : [];
                              const isReplying = activeReplyCommId === comm.id;

                              return (
                                <div key={comm.id} className="fp-comment-block-wrap">
                                  <div className="fp-comment-row">
                                    <img
                                      src={comm.authorAvatar || DEFAULT_AVATAR}
                                      alt={comm.authorName}
                                      className="fp-comment-author-avatar"
                                      onError={(e) => { e.target.src = DEFAULT_AVATAR; }}
                                    />
                                    <div className="fp-comment-bubble-box">
                                      <div className="fp-comment-header-row">
                                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                          <strong
                                            className="fp-comment-author-name clickable"
                                            onClick={() => navigate(`/profile/${comm.authorId || comm.authorUsername}`)}
                                          >
                                            {comm.authorName}
                                          </strong>
                                          {comm.isVerified && <InstagramVerifiedBadge size={12} />}
                                        </div>
                                        <span className="fp-comment-date">
                                          {new Date(comm.createdAt || Date.now()).toLocaleDateString(
                                            isAr ? 'ar-MA' : 'fr-FR',
                                            { hour: '2-digit', minute: '2-digit' }
                                          )}
                                        </span>
                                      </div>
                                      <p className="fp-comment-text-body">{comm.text}</p>
                                      <div className="fp-comment-actions-bar">
                                        <button
                                          type="button"
                                          className={`fp-comment-like-btn ${isCommLiked ? 'liked' : ''}`}
                                          onClick={() => handleToggleCommentLike(post.id, comm.id)}
                                        >
                                          <Heart size={12} fill={isCommLiked ? '#ef4444' : 'none'} color={isCommLiked ? '#ef4444' : 'currentColor'} />
                                          <span>{commLikes.length > 0 ? commLikes.length : ''}</span>
                                        </button>
                                        <button
                                          type="button"
                                          className="fp-comment-reply-btn"
                                          onClick={() => setActiveReplyCommId(isReplying ? null : comm.id)}
                                        >
                                          {isAr ? 'رد' : isFr ? 'Répondre' : 'Reply'}
                                        </button>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Nested Replies */}
                                  {repliesList.length > 0 && (
                                    <div className="fp-nested-replies-list">
                                      {repliesList.map((rep) => (
                                        <div key={rep.id} className="fp-reply-row">
                                          <img
                                            src={rep.authorAvatar || DEFAULT_AVATAR}
                                            alt={rep.authorName}
                                            className="fp-reply-avatar"
                                            onError={(e) => { e.target.src = DEFAULT_AVATAR; }}
                                          />
                                          <div className="fp-reply-bubble">
                                            <div className="fp-comment-header-row">
                                              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                                <strong className="fp-comment-author-name">
                                                  {rep.authorName}
                                                </strong>
                                                {rep.isVerified && <InstagramVerifiedBadge size={11} />}
                                              </div>
                                              <span className="fp-comment-date">
                                                {new Date(rep.createdAt || Date.now()).toLocaleDateString(
                                                  isAr ? 'ar-MA' : 'fr-FR',
                                                  { hour: '2-digit', minute: '2-digit' }
                                                )}
                                              </span>
                                            </div>
                                            <p className="fp-comment-text-body">{rep.text}</p>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}

                                  {/* Inline Reply Input */}
                                  {isReplying && (
                                    <div className="fp-reply-input-box">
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
                                        className="fp-send-reply-btn"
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
                          <span className="fp-no-comments-text">
                            {isAr ? 'كن أول من يشارك بتعليق على هذا المنشور.' : 'Soyez le premier à commenter.'}
                          </span>
                        )}

                        {/* Add Comment Row */}
                        <div className="fp-add-comment-input-row">
                          <input
                            type="text"
                            className="fp-comment-type-input"
                            placeholder={isAr ? 'اكتب تعليقاً فلاحياً...' : 'Écrire un commentaire...'}
                            value={commentInputs[post.id] || ''}
                            onChange={(e) =>
                              setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddComment(post.id);
                              }
                            }}
                          />
                          <button
                            type="button"
                            className="fp-send-comment-btn"
                            disabled={!commentInputs[post.id]?.trim()}
                            onClick={() => handleAddComment(post.id)}
                          >
                            <Send size={15} />
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ═══ TAB 2: USER'S MARKET PURCHASES & ORDERS (Mes Achats) ═══ */}
      {profileTab === 'orders' && isOwnProfile && (
        <div className="fp-orders-container">
          <div className="fp-orders-header">
            <h3>{isAr ? 'طلباتي ومشترياتي من سوق سُقيا' : 'Historique de mes achats sur le marché'}</h3>
            <span className="fp-orders-count-badge">{orders.length}</span>
          </div>

          {orders.length === 0 ? (
            <div className="fp-empty-orders-card">
              <ShoppingBag size={40} className="fp-empty-icon" />
              <h4>{isAr ? 'لم تقم بأي طلب شراء بعد' : 'Aucun achat effectué pour le moment'}</h4>
              <p>
                {isAr
                  ? 'تصفح أحدث معدات الري بالتنقيط، المضخات الشمسية، والبذور المعتمدة في سوق سُقيا.'
                  : 'Découvrez les équipements d’irrigation, semences et pompes solaires sur le marché.'}
              </p>
              <Link to="/market" className="fp-goto-market-btn">
                <span>{isAr ? 'تصفح سوق سُقيا' : 'Visiter le marché'}</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="fp-orders-list-grid">
              {orders.map((ord) => {
                const isConfirmed = ord.status === 'confirmed' || ord.status === 'delivered';
                return (
                  <div key={ord.id} className="fp-order-card">
                    <div className="fp-order-card-top">
                      <span className="fp-order-id">{ord.id}</span>
                      <span className={`fp-order-status-pill ${ord.status}`}>
                        {ord.status === 'delivered'
                          ? (isAr ? 'تم التوصيل' : 'Livré')
                          : ord.status === 'confirmed'
                          ? (isAr ? 'مؤكد' : 'Confirmé')
                          : (isAr ? 'قيد المعالجة' : 'En attente')}
                      </span>
                    </div>

                    <div className="fp-order-card-body">
                      <strong className="fp-order-item-name">{ord.productName}</strong>
                      <div className="fp-order-meta-info">
                        <span className="fp-order-store">{ord.storeName || (isAr ? 'سوق سُقيا' : 'SAQYA Market')}</span>
                        <span>•</span>
                        <span className="fp-order-date">
                          {new Date(ord.createdAt || Date.now()).toLocaleDateString(
                            isAr ? 'ar-MA' : 'fr-FR',
                            { day: 'numeric', month: 'short', year: 'numeric' }
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="fp-order-card-footer">
                      <span className="fp-order-price">
                        {ord.totalPriceMAD?.toLocaleString()} <small>MAD</small>
                      </span>
                      <Link to="/market?tab=orders" className="fp-order-track-link">
                        <span>{isAr ? 'متابعة الطلب' : 'Détails'}</span>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ═══ TAB 3: ABOUT & CONTACT DETAILS (نبذة ومعلومات) ═══ */}
      {profileTab === 'about' && (
        <div className="fp-about-container">
          <div className="fp-about-card">
            <h3 className="fp-about-title">
              {isAr ? 'المعلومات الشخصية والفلاحية' : 'Informations personnelles et exploitation'}
            </h3>

            <div className="fp-about-rows">
              <div className="fp-about-row">
                <span className="fp-about-lbl">{isAr ? 'الاسم الكامل' : 'Nom complet'}</span>
                <span className="fp-about-val">{displayName}</span>
              </div>

              <div className="fp-about-row">
                <span className="fp-about-lbl">{isAr ? 'المعرف الرقمي' : 'Identifiant'}</span>
                <span className="fp-about-val" style={{ color: 'var(--color-primary)' }}>{displayUsername}</span>
              </div>

              <div className="fp-about-row">
                <span className="fp-about-lbl">{isAr ? 'الإقليم / المدينة' : 'Province / Région'}</span>
                <span className="fp-about-val">{displayFarm}</span>
              </div>

              {isOwnProfile && (
                <div className="fp-about-row">
                  <span className="fp-about-lbl">{isAr ? 'رقم الهاتف' : 'Téléphone'}</span>
                  <span className="fp-about-val" dir="ltr">{safePhone}</span>
                </div>
              )}

              {isOwnProfile && user?.email && (
                <div className="fp-about-row">
                  <span className="fp-about-lbl">{isAr ? 'البريد الإلكتروني' : 'Email'}</span>
                  <span className="fp-about-val" dir="ltr">{user.email}</span>
                </div>
              )}

              <div className="fp-about-row">
                <span className="fp-about-lbl">{isAr ? 'نوع الحساب' : 'Statut'}</span>
                <span className="fp-about-val">
                  <span className="fp-role-tag">
                    {isAdmin
                      ? (isAr ? 'مدير المنصة' : 'Admin Plateforme')
                      : storeInfo
                      ? (isAr ? 'فلاح وتاجر معتمد' : 'Agriculteur & Vendeur')
                      : (isAr ? 'فلاح مغربي' : 'Agriculteur')}
                  </span>
                </span>
              </div>
            </div>
          </div>

          {/* Store Card if seller */}
          {storeInfo && (
            <div className="fp-about-store-card">
              <div className="fp-about-store-left">
                <Store size={28} className="fp-store-icon" />
                <div>
                  <h4>{storeInfo.storeName}</h4>
                  <p>{isAr ? 'متجر فلاحي معتمد لبيع عتاد السقي والبذور على منصة سُقيا.' : 'Boutique agricole agréée sur SAQYA Market.'}</p>
                </div>
              </div>
              <button
                type="button"
                className="fp-about-store-btn"
                onClick={() => {
                  setActiveMode('store');
                  setSearchParams({ mode: 'store' });
                }}
              >
                <span>{isAr ? 'عرض بروفايل المتجر' : 'Voir le profil de la boutique'}</span>
                <Store size={15} />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Close fp-personal-profile-mode and ternary */}
      </div>
      )}

      {/* ═══ ADD STORE PRODUCT MODAL ═══ */}
      {showAddProdModal && (
        <div className="admin-modal-overlay" onClick={() => setShowAddProdModal(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <div className="admin-modal-header">
              <h3>{isAr ? 'إضافة منتوج جديد لمتجرك الفلاحي' : 'Ajouter un produit à votre boutique'}</h3>
              <button
                type="button"
                className="admin-close-modal"
                onClick={() => setShowAddProdModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveNewStoreProd} className="admin-modal-form">
              <div className="admin-form-group">
                <label>{isAr ? 'اسم المنتوج بالعربية *' : 'Nom du produit *'}</label>
                <input
                  type="text"
                  required
                  placeholder={isAr ? 'مثال: مضخة ماء تعمل بالطاقة الشمسية 2 خيل' : 'Nom du produit...'}
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                />
              </div>

              <div className="admin-form-group">
                <label>{isAr ? 'التصنيف الفلاحي *' : 'Catégorie *'}</label>
                <select
                  value={newProdCat}
                  onChange={(e) => setNewProdCat(e.target.value)}
                  className="admin-pack-select"
                  style={{ width: '100%', padding: '10px' }}
                >
                  <option value="irrigation">{isAr ? 'معدات الري والسقي' : 'Irrigation'}</option>
                  <option value="seeds">{isAr ? 'البذور والشتائل' : 'Semences'}</option>
                  <option value="fertilizers">{isAr ? 'الأسمدة والمغذيات' : 'Engrais'}</option>
                  <option value="machinery">{isAr ? 'المعدات والآلات' : 'Machines'}</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="admin-form-group">
                  <label>{isAr ? 'السعر (درهم مغربي) *' : 'Prix (MAD) *'}</label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="350"
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(e.target.value)}
                  />
                </div>
                <div className="admin-form-group">
                  <label>{isAr ? 'الكمية في المخزون' : 'Quantité'}</label>
                  <input
                    type="number"
                    min="1"
                    value={newProdStock}
                    onChange={(e) => setNewProdStock(e.target.value)}
                  />
                </div>
              </div>

              <div className="admin-form-group">
                <label>{isAr ? 'رابط صورة المنتوج (URL):' : 'Image URL :'}</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={newProdImage}
                  onChange={(e) => setNewProdImage(e.target.value)}
                />
              </div>

              <div className="admin-form-group">
                <label>{isAr ? 'وصف المنتوج ومواصفاته:' : 'Description :'}</label>
                <textarea
                  rows={2}
                  className="fp-form-textarea"
                  placeholder={isAr ? 'مواصفات المنتوج، التوافق، الضمان...' : 'Détails du produit...'}
                  value={newProdDesc}
                  onChange={(e) => setNewProdDesc(e.target.value)}
                />
              </div>

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowAddProdModal(false)}
                >
                  {isAr ? 'إلغاء' : 'Annuler'}
                </button>
                <button type="submit" className="btn-submit" disabled={isSubmittingProd}>
                  <span>{isSubmittingProd ? (isAr ? 'جارٍ النشر...' : 'Publication...') : (isAr ? 'نشر المنتوج في المتجر' : 'Publier')}</span>
                  <Check size={16} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══ FOLLOWERS & FOLLOWING MODAL ═══ */}
      {showFollowModal && (
        <FollowListModal
          initialTab={followModalTab}
          userId={effectiveProfileId}
          userName={displayName}
          currentUserId={currentUserId}
          onClose={() => setShowFollowModal(false)}
          onSelectFarmer={(farmer) => {
            setShowFollowModal(false);
            navigate(`/profile/${farmer.authorId || farmer.id || farmer.authorUsername}`);
          }}
          onFollowChanged={() => {
            refreshSocialData();
          }}
        />
      )}
      {/* ═══ POST LIKERS LIST MODAL POPUP ═══ */}
      {likersModalPostId && (
        <LikersModal
          postId={likersModalPostId}
          onClose={() => setLikersModalPostId(null)}
        />
      )}
    </div>
  );
}
