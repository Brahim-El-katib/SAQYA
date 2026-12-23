// ==========================================================================
// SAQYA — Farmer Personal Profile Modal (Social Media Profile)
// Displays farmer biography, farm details, and their personal community posts
// Distinct from Storefront Modal (which exclusively holds products for sale)
// ==========================================================================

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  X,
  MapPin,
  Calendar,
  MessageCircle,
  Store,
  Heart,
  Share2,
  Send,
  BadgeCheck,
  FileText,
  Sparkles,
  Tractor,
  UserPlus,
  UserCheck,
} from 'lucide-react';
import localDatabase from '../../services/localDatabase';
import FollowListModal from './FollowListModal';
import './FarmerProfileModal.css';

export default function FarmerProfileModal({
  farmer,
  currentUser,
  isAdmin = false,
  onClose,
  onOpenStore,
  onPostUpdated,
}) {
  const { i18n } = useTranslation();
  const lang = i18n.language || 'ar';
  const isAr = lang.startsWith('ar');
  const isFr = lang.startsWith('fr');

  const [posts, setPosts] = useState([]);
  const [store, setStore] = useState(null);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [showFollowModal, setShowFollowModal] = useState(false);
  const [followModalTab, setFollowModalTab] = useState('followers');
  const [loading, setLoading] = useState(true);
  const [expandedComments, setExpandedComments] = useState({});
  const [commentInputs, setCommentInputs] = useState({});

  const authorId = farmer?.authorId || farmer?.id;
  const effectiveUserId = currentUser?.id || (isAdmin ? 'usr_admin_master' : 'usr_farmer_guest');

  const loadFarmerData = async () => {
    if (!farmer) return;
    setLoading(true);
    try {
      const allPosts = await localDatabase.getCommunityPosts('all');
      const farmerPosts = allPosts.filter(
        (p) =>
          p.authorId === authorId ||
          (farmer.authorUsername && p.authorUsername === farmer.authorUsername) ||
          (farmer.authorName && p.authorName === farmer.authorName)
      );
      setPosts(farmerPosts);

      // Check if this farmer owns a store
      if (authorId) {
        const farmerStore = await localDatabase.getStoreByUserId(authorId);
        setStore(farmerStore);
      }

      // Load followers and following
      if (authorId) {
        const fList = await localDatabase.getUserFollowers(authorId);
        const subList = await localDatabase.getUserFollowing(authorId);
        setFollowers(fList);
        setFollowing(subList);

        const followingStatus = await localDatabase.isFollowingFarmer(effectiveUserId, authorId);
        setIsFollowing(followingStatus);
      }
    } catch (err) {
      console.error('Error loading farmer profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFarmerData();
  }, [farmer, effectiveUserId]);

  const handleToggleFollow = async () => {
    if (!authorId) return;
    try {
      const res = await localDatabase.toggleFollowFarmer(effectiveUserId, {
        id: authorId,
        authorId,
        name: farmer.authorName || farmer.full_name,
        username: farmer.authorUsername || farmer.username,
        avatar: farmer.authorAvatar || farmer.avatar,
        farm: farmer.authorFarm || farmer.province,
      });
      setIsFollowing(res.isFollowing);
      // Reload followers count
      const updatedFollowers = await localDatabase.getUserFollowers(authorId);
      setFollowers(updatedFollowers);
      if (onPostUpdated) onPostUpdated();
    } catch (err) {
      console.error('Error toggling follow:', err);
    }
  };

  if (!farmer) return null;

  const authorName = farmer.authorName || farmer.full_name || (isAr ? 'فلاح سُقيا' : 'SAQYA Farmer');
  const authorUsername = farmer.authorUsername || farmer.username || 'farmer';
  const authorFarm = farmer.authorFarm || farmer.province || (isAr ? 'المملكة المغربية' : 'Maroc');
  const authorAvatar =
    farmer.authorAvatar ||
    farmer.avatar ||
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80';

  const totalLikes = posts.reduce(
    (acc, p) => acc + (Array.isArray(p.likes) ? p.likes.length : 0),
    0
  );

  const handleToggleLike = async (postId) => {
    await localDatabase.togglePostLike(postId, effectiveUserId);
    const updated = await localDatabase.getCommunityPosts('all');
    setPosts(
      updated.filter(
        (p) =>
          p.authorId === (farmer.authorId || farmer.id) ||
          p.authorUsername === authorUsername
      )
    );
    if (onPostUpdated) onPostUpdated();
  };

  const handleAddComment = async (postId) => {
    const text = commentInputs[postId]?.trim();
    if (!text) return;

    await localDatabase.addPostComment(postId, {
      authorId: effectiveUserId,
      authorName: currentUser?.user_metadata?.full_name || (isAdmin ? 'مدير منصة سُقيا' : 'فلاح سُقيا'),
      authorUsername: currentUser?.user_metadata?.username || (isAdmin ? 'saqya_admin' : 'farmer'),
      authorAvatar: currentUser?.user_metadata?.avatar || '',
      text,
    });

    setCommentInputs({ ...commentInputs, [postId]: '' });
    const updated = await localDatabase.getCommunityPosts('all');
    setPosts(
      updated.filter(
        (p) =>
          p.authorId === (farmer.authorId || farmer.id) ||
          p.authorUsername === authorUsername
      )
    );
    if (onPostUpdated) onPostUpdated();
  };

  const formatDateLocale = (isoStr) => {
    if (!isoStr) return '';
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString(isAr ? 'ar-MA' : (isFr ? 'fr-FR' : 'en-US'), {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return '';
    }
  };

  return (
    <div className="farmer-profile-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="farmer-profile-container" onClick={(e) => e.stopPropagation()}>
        {/* Cover Photo Banner */}
        <div className="farmer-cover-banner">
          <button
            type="button"
            className="farmer-profile-close-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Profile Card Header */}
        <div className="farmer-header-card">
          <div className="farmer-avatar-wrap">
            <img src={authorAvatar} alt={authorName} className="farmer-profile-avatar" />
            <span className="farmer-verified-badge" title={isAr ? 'فلاح موثق' : 'Agriculteur Vérifié'}>
              <BadgeCheck size={18} />
            </span>
          </div>

          <div className="farmer-header-info">
            <div className="farmer-title-row">
              <h2>{authorName}</h2>
              <span className="farmer-handle">@{authorUsername}</span>
            </div>

            <div className="farmer-location-row">
              <MapPin size={15} />
              <span>{authorFarm}</span>
            </div>

            <p className="farmer-bio-text">
              {farmer.bio ||
                (isAr
                  ? 'عضو فلاحي في مجتمع سُقيا الذكي. مهتم بتطوير تقنيات الري والاقتصاد في الموارد المائية وتبادل التجارب الزراعية.'
                  : (isFr
                  ? 'Membre actif de la communauté SAQYA. Passionné par l’irrigation de précision et le partage d’expériences agricoles.'
                  : 'Active farming member of SAQYA community. Focused on smart irrigation and agricultural knowledge sharing.'))}
            </p>
          </div>

          {/* Quick Stats with Real Followers & Following */}
          <div className="farmer-stats-strip">
            <div
              className="farmer-stat-cell clickable"
              onClick={() => {
                setFollowModalTab('followers');
                setShowFollowModal(true);
              }}
              title={isAr ? 'عرض قائمة المتابعين' : 'Voir les abonnés'}
            >
              <strong>{followers.length}</strong>
              <small>{isAr ? 'متابع (Abonnés)' : (isFr ? 'Abonnés' : 'Followers')}</small>
            </div>
            <div
              className="farmer-stat-cell clickable"
              onClick={() => {
                setFollowModalTab('following');
                setShowFollowModal(true);
              }}
              title={isAr ? 'عرض قائمة الاشتراكات' : 'Voir les abonnements'}
            >
              <strong>{following.length}</strong>
              <small>{isAr ? 'يتابع (Suivis)' : (isFr ? 'Abonnements' : 'Following')}</small>
            </div>
            <div className="farmer-stat-cell">
              <strong>{posts.length}</strong>
              <small>{isAr ? 'منشورات' : (isFr ? 'Publications' : 'Posts')}</small>
            </div>
            <div className="farmer-stat-cell">
              <strong>{totalLikes}</strong>
              <small>{isAr ? 'إعجابات' : (isFr ? 'J\'aimes' : 'Likes')}</small>
            </div>
          </div>

          {/* Action Row */}
          <div className="farmer-actions-row">
            {authorId !== effectiveUserId && (
              <button
                type="button"
                className={`farmer-follow-toggle-btn ${isFollowing ? 'following' : 'not-following'}`}
                onClick={handleToggleFollow}
              >
                {isFollowing ? (
                  <>
                    <UserCheck size={16} />
                    <span>{isAr ? 'متابَع (Abonné)' : (isFr ? 'Abonné' : 'Following')}</span>
                  </>
                ) : (
                  <>
                    <UserPlus size={16} />
                    <span>{isAr ? 'متابعة (Suivre)' : (isFr ? 'Suivre' : 'Follow')}</span>
                  </>
                )}
              </button>
            )}

            {store && (
              <button
                type="button"
                className="farmer-visit-store-btn"
                onClick={() => {
                  onClose();
                  if (onOpenStore) onOpenStore(store.id);
                }}
              >
                <Store size={16} />
                <span>{isAr ? `زيارة متجر [${store.storeName}]` : (isFr ? `Visiter la boutique [${store.storeName}]` : `Visit Store [${store.storeName}]`)}</span>
              </button>
            )}

            <a
              href={`https://wa.me/212661234567?text=${encodeURIComponent(
                `السلام عليكم الأخ ${authorName}، شفت البروفايل ديالك فمجتمع سُقيا وبغيت نتواصل معاك بخصوص التجارب الفلاحية.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="farmer-wa-contact-btn"
            >
              <MessageCircle size={16} />
              <span>{isAr ? 'تواصل عبر واتساب' : (isFr ? 'Contacter via WhatsApp' : 'Contact via WhatsApp')}</span>
            </a>
          </div>
        </div>

        {/* Farmer's Timeline Posts */}
        <div className="farmer-timeline-section">
          <div className="farmer-timeline-title">
            <FileText size={18} />
            <h3>{isAr ? `منشورات الفلاح في المجتمع (${posts.length})` : (isFr ? `Publications de l’agriculteur (${posts.length})` : `Community Posts (${posts.length})`)}</h3>
          </div>

          {loading ? (
            <div className="farmer-loading-posts">{isAr ? 'جاري تحميل المنشورات...' : (isFr ? 'Chargement...' : 'Loading posts...')}</div>
          ) : posts.length === 0 ? (
            <div className="farmer-empty-posts">
              <Tractor size={36} color="#94A3B8" />
              <p>{isAr ? 'لم يقم هذا الفلاح بنشر أي مقالات أو تجارب بعد.' : (isFr ? 'Aucune publication pour le moment.' : 'No posts published yet.')}</p>
            </div>
          ) : (
            <div className="farmer-posts-stack">
              {posts.map((post) => {
                const isLiked = Array.isArray(post.likes) && post.likes.includes(effectiveUserId);
                const likesCount = Array.isArray(post.likes) ? post.likes.length : 0;
                const commentsCount = Array.isArray(post.comments) ? post.comments.length : 0;
                const showComments = expandedComments[post.id];

                return (
                  <div key={post.id} className="feed-post-card">
                    <div className="feed-post-header">
                      <div className="feed-author-meta">
                        <img src={authorAvatar} alt={authorName} className="feed-author-avatar" />
                        <div>
                          <div className="feed-author-name-row">
                            <strong>{authorName}</strong>
                            <span className="feed-username">@{authorUsername}</span>
                          </div>
                          <span className="feed-farm-name">{post.authorFarm || authorFarm}</span>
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
                        <span className="feed-timestamp">{formatDateLocale(post.createdAt)}</span>
                      </div>
                    </div>

                    <p className="feed-post-text">{post.content}</p>

                    {post.image && (
                      <div className="feed-post-image-wrap">
                        <img src={post.image} alt="Attachment" className="feed-post-img" />
                      </div>
                    )}

                    <div className="feed-post-engagement">
                      <button
                        type="button"
                        className={`engagement-btn ${isLiked ? 'liked' : ''}`}
                        onClick={() => handleToggleLike(post.id)}
                      >
                        <Heart size={18} fill={isLiked ? '#EF4444' : 'none'} color={isLiked ? '#EF4444' : 'currentColor'} />
                        <span>
                          {likesCount} {isAr ? 'إعجاب' : (isFr ? (likesCount <= 1 ? 'J\'aime' : 'J\'aimes') : (likesCount <= 1 ? 'Like' : 'Likes'))}
                        </span>
                      </button>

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
                            `منشور فلاحي من ${authorName} في سُقيا:\n"${post.content}"`
                          );
                          window.open(`https://wa.me/?text=${shareText}`, '_blank');
                        }}
                      >
                        <Share2 size={18} />
                        <span>{isAr ? 'مشاركة' : (isFr ? 'Partager' : 'Share')}</span>
                      </button>
                    </div>

                    {showComments && (
                      <div className="feed-comments-section">
                        {commentsCount > 0 && (
                          <div className="feed-comments-list">
                            {post.comments.map((comm) => (
                              <div key={comm.id} className="comment-item">
                                <img
                                  src={
                                    comm.authorAvatar ||
                                    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'
                                  }
                                  alt={comm.authorName}
                                  className="comment-avatar"
                                />
                                <div className="comment-bubble">
                                  <div className="comment-header">
                                    <strong>{comm.authorName}</strong>
                                    <span>{formatDateLocale(comm.createdAt)}</span>
                                  </div>
                                  <p>{comm.text}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="add-comment-row">
                          <input
                            type="text"
                            placeholder={isAr ? 'اكتب تعليقك هنا...' : (isFr ? 'Écrivez votre commentaire...' : 'Write your comment...')}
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
          )}
        </div>

        {/* Followers / Following Modal */}
        {showFollowModal && (
          <FollowListModal
            initialTab={followModalTab}
            userId={authorId}
            userName={authorName}
            currentUserId={effectiveUserId}
            onClose={() => setShowFollowModal(false)}
            onSelectFarmer={(f) => {
              setShowFollowModal(false);
              loadFarmerData();
            }}
            onFollowChanged={loadFarmerData}
          />
        )}
      </div>
    </div>
  );
}
