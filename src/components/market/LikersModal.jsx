import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { X, Heart, Search, User, MapPin } from 'lucide-react';
import InstagramVerifiedBadge from '../common/InstagramVerifiedBadge';
import localDatabase from '../../services/localDatabase';
import './LikersModal.css';

const DEFAULT_AVATAR = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none"><circle cx="60" cy="60" r="60" fill="%234caf50"/><circle cx="60" cy="45" r="22" fill="%23fff" opacity="0.9"/><ellipse cx="60" cy="100" rx="35" ry="28" fill="%23fff" opacity="0.9"/></svg>`;

export default function LikersModal({ postId, onClose }) {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const lang = i18n.language || 'ar';
  const isAr = lang.startsWith('ar');
  const isFr = lang.startsWith('fr');

  const [likers, setLikers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let isMounted = true;
    async function loadLikers() {
      if (!postId) return;
      setLoading(true);
      try {
        const list = await localDatabase.getPostLikers(postId);
        if (isMounted) setLikers(list || []);
      } catch (err) {
        console.warn('Failed to load post likers:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadLikers();
    return () => { isMounted = false; };
  }, [postId]);

  const filteredLikers = likers.filter((u) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (u.name && u.name.toLowerCase().includes(q)) ||
      (u.username && u.username.toLowerCase().includes(q)) ||
      (u.farmName && u.farmName.toLowerCase().includes(q))
    );
  });

  const handleUserClick = (user) => {
    onClose();
    navigate(`/profile/${user.id || user.username}`);
  };

  return (
    <div className="likers-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="likers-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="likers-modal-header">
          <div className="likers-modal-title-row">
            <div className="likers-heart-icon-wrap">
              <Heart size={18} fill="#ef4444" color="#ef4444" />
            </div>
            <h3>
              {isAr ? 'تسجيلات الإعجاب' : isFr ? 'Mentions J’aime' : 'Likes'}
              <span className="likers-count-pill">{likers.length}</span>
            </h3>
          </div>
          <button
            type="button"
            className="likers-close-btn"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق' : 'Fermer'}
          >
            <X size={18} />
          </button>
        </div>

        {/* Search */}
        {likers.length > 5 && (
          <div className="likers-search-box">
            <Search size={16} />
            <input
              type="text"
              placeholder={isAr ? 'البحث عن فلاح...' : isFr ? 'Rechercher un agriculteur...' : 'Search farmer...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        )}

        {/* Likers List */}
        <div className="likers-list-scroll">
          {loading ? (
            <div className="likers-loading-state">
              <div className="likers-spinner" />
              <span>{isAr ? 'جاري تحميل المعجبين...' : 'Chargement...'}</span>
            </div>
          ) : filteredLikers.length === 0 ? (
            <div className="likers-empty-state">
              <User size={36} />
              <p>
                {searchQuery
                  ? (isAr ? 'لم يتم العثور على أي فلاح بهذا الاسم' : 'Aucun utilisateur trouvé')
                  : (isAr ? 'لا توجد تسجيلات إعجاب بعد على هذا المنشور' : 'Aucune mention j’aime pour le moment')}
              </p>
            </div>
          ) : (
            filteredLikers.map((u) => (
              <div
                key={u.id}
                className="liker-row-item"
                onClick={() => handleUserClick(u)}
                title={isAr ? 'عرض الملف الشخصي' : 'Voir le profil'}
              >
                <img
                  src={u.avatar || DEFAULT_AVATAR}
                  alt={u.name}
                  className="liker-avatar-img"
                  onError={(e) => { e.target.src = DEFAULT_AVATAR; }}
                />
                <div className="liker-details-col">
                  <div className="liker-name-line">
                    <strong className="liker-full-name">{u.name}</strong>
                    {u.isVerified && <InstagramVerifiedBadge size={14} />}
                  </div>
                  <div className="liker-meta-line">
                    <span className="liker-username">@{u.username}</span>
                    {u.farmName && (
                      <>
                        <span className="liker-dot">•</span>
                        <span className="liker-farm-name">
                          <MapPin size={11} style={{ display: 'inline', marginInlineEnd: 2 }} />
                          {u.farmName}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  className="liker-view-profile-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleUserClick(u);
                  }}
                >
                  {isAr ? 'الملف الشخصي' : isFr ? 'Voir profil' : 'View Profile'}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
