// ==========================================================================
// SAQYA — Interactive Followers & Following Modal Component
// Allows viewing who follows a farmer, who they follow, following/unfollowing,
// and clicking any farmer card to view their complete personal profile.
// ==========================================================================

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  X,
  Users,
  UserCheck,
  UserPlus,
  Search,
  MapPin,
  BadgeCheck,
  Tractor,
} from 'lucide-react';
import localDatabase from '../../services/localDatabase';
import './FollowListModal.css';

export default function FollowListModal({
  initialTab = 'followers',
  userId,
  userName,
  currentUserId,
  onClose,
  onSelectFarmer,
  onFollowChanged,
}) {
  const { i18n } = useTranslation();
  const lang = i18n.language || 'ar';
  const isAr = lang.startsWith('ar');
  const isFr = lang.startsWith('fr');

  const [activeTab, setActiveTab] = useState(initialTab);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [followingMap, setFollowingMap] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const targetUserId = userId || currentUserId || 'usr_farmer_guest';

  const loadData = async () => {
    setLoading(true);
    try {
      const followersList = await localDatabase.getUserFollowers(targetUserId);
      const followingList = await localDatabase.getUserFollowing(targetUserId);
      setFollowers(followersList);
      setFollowing(followingList);

      // Check current user's follow status for all farmers in list
      const myFollowing = await localDatabase.getUserFollowing(currentUserId);
      const map = {};
      myFollowing.forEach((f) => {
        map[f.id] = true;
      });
      setFollowingMap(map);
    } catch (err) {
      console.error('Error loading follows:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [targetUserId, currentUserId]);

  const handleToggleFollow = async (farmer, e) => {
    e.stopPropagation();
    try {
      const res = await localDatabase.toggleFollowFarmer(currentUserId, farmer);
      setFollowingMap((prev) => ({
        ...prev,
        [farmer.id]: res.isFollowing,
      }));
      await loadData();
      if (onFollowChanged) onFollowChanged();
    } catch (err) {
      console.error('Error toggling follow:', err);
    }
  };

  const currentList = activeTab === 'followers' ? followers : following;
  const filteredList = currentList.filter((f) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      (f.name && f.name.toLowerCase().includes(q)) ||
      (f.username && f.username.toLowerCase().includes(q)) ||
      (f.province && f.province.toLowerCase().includes(q)) ||
      (f.farm && f.farm.toLowerCase().includes(q))
    );
  });

  return (
    <div className="follow-modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="follow-modal-box" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="follow-modal-header">
          <div className="follow-header-title">
            <Users size={22} color="#10B981" />
            <div>
              <h3>
                {isAr
                  ? `شبكة الفلاحين والمتابعة — ${userName || 'الفلاح'}`
                  : (isFr
                  ? `Réseau de contact — ${userName || 'Agriculteur'}`
                  : `Farmer Social Network — ${userName || 'Farmer'}`)}
              </h3>
              <p>
                {isAr
                  ? 'تصفح قائمة الفلاحين، تابع حساباتهم، واطلع على تجاربهم الزراعية'
                  : 'Consultez la liste des agriculteurs, suivez leurs activités et profils'}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="follow-close-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab switch */}
        <div className="follow-tabs-nav">
          <button
            type="button"
            className={`follow-tab-btn ${activeTab === 'followers' ? 'active' : ''}`}
            onClick={() => setActiveTab('followers')}
          >
            <span>{isAr ? 'المتابعون' : (isFr ? 'Abonnés' : 'Followers')}</span>
            <span className="follow-tab-badge">{followers.length}</span>
          </button>

          <button
            type="button"
            className={`follow-tab-btn ${activeTab === 'following' ? 'active' : ''}`}
            onClick={() => setActiveTab('following')}
          >
            <span>{isAr ? 'يتابعهم' : (isFr ? 'Abonnements' : 'Following')}</span>
            <span className="follow-tab-badge">{following.length}</span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="follow-search-wrap">
          <Search size={16} className="follow-search-icon" />
          <input
            type="text"
            className="follow-search-input"
            placeholder={
              isAr
                ? 'ابحث باسم الفلاح، اسم المستخدم (@)، أو الإقليم...'
                : (isFr
                ? 'Rechercher par nom, @pseudo ou région...'
                : 'Search by farmer name, @handle, or province...')
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="follow-search-clear"
              onClick={() => setSearchQuery('')}
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Farmer List */}
        <div className="follow-list-content">
          {loading ? (
            <div className="follow-loading-state">
              <span>{isAr ? 'جاري تحميل قائمة الفلاحين...' : 'Chargement...'}</span>
            </div>
          ) : filteredList.length === 0 ? (
            <div className="follow-empty-state">
              <Tractor size={38} color="#94A3B8" />
              <p>
                {searchQuery
                  ? (isAr ? 'لا يوجد فلاح يطابق بحثك.' : 'Aucun agriculteur trouvé pour cette recherche.')
                  : activeTab === 'followers'
                  ? (isAr ? 'لا يوجد متابعون حالياً.' : 'Aucun abonné pour le moment.')
                  : (isAr ? 'لا يتابع أي فلاح حالياً.' : 'Aucun abonnement pour le moment.')}
              </p>
            </div>
          ) : (
            <div className="follow-farmers-grid">
              {filteredList.map((f) => {
                const isMe = f.id === currentUserId;
                const isSubbed = followingMap[f.id];

                return (
                  <div
                    key={f.id}
                    className="follow-farmer-card"
                    onClick={() => {
                      if (onSelectFarmer) {
                        onSelectFarmer({
                          authorId: f.id,
                          id: f.id,
                          authorName: f.name,
                          full_name: f.name,
                          authorUsername: f.username,
                          username: f.username,
                          authorAvatar: f.avatar,
                          avatar: f.avatar,
                          authorFarm: f.farm,
                          province: f.province,
                          bio: f.bio,
                          isVerified: f.isVerified,
                        });
                      }
                    }}
                    title={isAr ? 'انقر لعرض البروفايل الكامل' : 'Cliquer pour voir le profil'}
                  >
                    <div className="farmer-card-avatar-wrap">
                      <img src={f.avatar} alt={f.name} className="farmer-card-avatar" />
                      {f.isVerified && (
                        <span className="farmer-card-verified" title={isAr ? 'فلاح موثق' : 'Vérifié'}>
                          <BadgeCheck size={14} />
                        </span>
                      )}
                    </div>

                    <div className="farmer-card-info">
                      <div className="farmer-card-name-row">
                        <strong>{f.name}</strong>
                        <span className="farmer-card-handle">@{f.username}</span>
                      </div>
                      <div className="farmer-card-location">
                        <MapPin size={12} />
                        <span>{f.farm || f.province}</span>
                      </div>
                      {f.bio && <p className="farmer-card-bio">{f.bio}</p>}
                    </div>

                    {!isMe && (
                      <button
                        type="button"
                        className={`follow-action-btn ${isSubbed ? 'following' : 'not-following'}`}
                        onClick={(e) => handleToggleFollow(f, e)}
                      >
                        {isSubbed ? (
                          <>
                            <UserCheck size={14} />
                            <span className="btn-text-subbed">{isAr ? 'متابَع' : (isFr ? 'Abonné' : 'Following')}</span>
                            <span className="btn-text-unsub">{isAr ? 'إلغاء' : (isFr ? 'Se désabonner' : 'Unfollow')}</span>
                          </>
                        ) : (
                          <>
                            <UserPlus size={14} />
                            <span>{isAr ? 'متابعة' : (isFr ? 'Suivre' : 'Follow')}</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
