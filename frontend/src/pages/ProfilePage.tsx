import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Settings, Grid, Bookmark as BookmarkIcon, List } from 'lucide-react';
import { clsx } from 'clsx';
import Layout from '../components/Layout';
import api from '../lib/axios';
import PostCard, { type Post } from '../components/PostCard';
import { useAuthStore } from '../store/authStore';
import { Button } from '../components/Button';
import SettingsModal from '../components/SettingsModal';
import EditProfileModal from '../components/EditProfileModal';
import { useUIStore } from '../store/uiStore';


interface UserProfile {
    userKey: number;
    userID: string;
    name: string;
    bio: string;
    website: string;
    profileImg: string;
    postCount: number;
    followerCount: number;
    followingCount: number;
    isFollowing: boolean;
    isMe: boolean;
}

export default function ProfilePage() {
    const { id } = useParams<{ id: string }>(); // userID
    const [user, setUser] = useState<UserProfile | null>(null);
    const [posts, setPosts] = useState<Post[]>([]);
    const [savedPosts, setSavedPosts] = useState<Post[]>([]);
    const [activeTab, setActiveTab] = useState<'posts' | 'feed' | 'saved'>('posts');
    const [savedViewMode, setSavedViewMode] = useState<'grid' | 'list'>('grid');
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const { openDialog } = useUIStore();
    const isAuthenticated = useAuthStore((state: any) => state.isAuthenticated);
    
    // 현재 로그인된 사용자
    const me = useAuthStore((state: any) => state.user);
    // ID 파라미터가 없으면 'me'로 간주하거나 리다이렉트 처리
    // 통상적으로 /profile은 내 프로필, /profile/:id는 타인 프로필
    
    useEffect(() => {
        if (id) {
            fetchProfile(id);
        } else if (me) {
            fetchProfile(me.userID); 
        } else if (!id && !isAuthenticated) {
             // /profile 로 접근했는데 로그인이 안되어있으면 로그인 페이지로 (App.tsx에서 막히겠지만 중복 방어)
             window.location.href = '/login';
        }
    }, [id, me, isAuthenticated]);

    const fetchProfile = async (targetID: string) => {
        setLoading(true);
        try {
            // 사용자 정보 조회
            const userRes = await api.get(`/users/${targetID}`);
            setUser(userRes.data.user);
            
            // 게시물 조회
            const postsRes = await api.get(`/users/${targetID}/posts`);
            setPosts(postsRes.data.posts);
            
            // 저장된 게시물 조회 (본인인 경우에만)
            if (userRes.data.user.isMe) {
                 const savedRes = await api.get(`/users/${targetID}/bookmarks`);
                 setSavedPosts(savedRes.data.posts);
            }
            
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };
    
    // 딥 링크 스크롤 처리 (알림 등에서 접근 시) - Ref 124
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const postKey = params.get('post');
        
        if (postKey && posts.length > 0) {
            setActiveTab('feed');
            // 렌더링 시간 확보를 위한 지연
            setTimeout(() => {
                const el = document.getElementById(`post-${postKey}`);
                if (el) {
                    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    // Optional: Highlight effect
                    el.classList.add('ring-2', 'ring-blue-500');
                    setTimeout(() => el.classList.remove('ring-2', 'ring-blue-500'), 2000);
                }
            }, 500);
        }
    }, [posts, window.location.search]); // Depend on posts load
    
    const toggleFollow = async () => {
        if (!isAuthenticated) {
            openDialog({
                type: 'confirm',
                message: '로그인이 필요한 서비스입니다.\n로그인 페이지로 이동하시겠습니까?',
                onConfirm: () => window.location.href = '/login'
            });
            return;
        }

        if (!user) return;
        
        // 낙관적 업데이트 (Optimistic Update)
        const prevFollowing = user.isFollowing;
        setUser(prev => prev ? ({ 
            ...prev, 
            isFollowing: !prev.isFollowing, 
            followerCount: prev.followerCount + (!prev.isFollowing ? 1 : -1) 
        }) : null);
        
        try {
            await api.post(`/users/${user.userID}/follow`);
        } catch (error) {
            // 실패 시 롤백
            setUser(prev => prev ? ({ 
                ...prev, 
                isFollowing: prevFollowing,
                followerCount: prev.followerCount + (prevFollowing ? 1 : -1)
            }) : null);
        }
    };

    const scrollToPost = (postKey: number) => {
        setTimeout(() => {
            const el = document.getElementById(`post-${postKey}`);
            if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }, 100);
    };

    const handlePostClick = (postKey: number) => {
        setActiveTab('feed');
        scrollToPost(postKey);
    };

    const handleSavedPostClick = (postKey: number) => {
        setSavedViewMode('list');
        scrollToPost(postKey);
    };

    if (loading) return <Layout><div className="flex justify-center p-10">로딩 중...</div></Layout>;
    if (!user) return <Layout><div className="flex justify-center p-10">사용자를 찾을 수 없습니다.</div></Layout>;

    return (
        <Layout>
            <div className="max-w-[935px] mx-auto p-5">
                {/* Profile Header */}
                <header className="flex flex-col md:flex-row items-center mb-10 md:space-x-24">
                    <div className="w-[150px] h-[150px] md:w-[150px] md:h-[150px] rounded-full bg-gray-200 overflow-hidden mb-6 md:mb-0 shrink-0">
                         {user.profileImg ? (
                             <img src={user.profileImg} alt={user.userID} className="w-full h-full object-cover" />
                         ) : (
                             <div className="w-full h-full bg-gray-300" />
                         )}
                    </div>
                    
                    <section className="flex-1">
                        <div className="flex flex-col md:flex-row items-center mb-4 space-y-2 md:space-y-0 md:space-x-4">
                            <h2 className="text-xl font-normal">{user.userID}</h2>
                            
                            {user.isMe ? (
                                <div className="flex space-x-2">
                                     <Button 
                                        variant="secondary" 
                                        className="px-4 py-1 text-sm"
                                        onClick={() => setIsEditProfileOpen(true)}
                                     >
                                        프로필 편집
                                     </Button>
                                     <button onClick={() => setIsSettingsOpen(true)}><Settings size={24} /></button>
                                </div>
                            ) : (
                                 <Button 
                                     variant={user.isFollowing ? "secondary" : "primary"} 
                                     onClick={toggleFollow}
                                     className={clsx("px-6 py-1 text-sm", user.isFollowing && "text-black")}
                                 >
                                     {user.isFollowing ? '팔로잉' : '팔로우'}
                                 </Button>
                            )}
                        </div>
                        
                        <ul className="flex space-x-10 mb-4 text-base">
                            <li>게시물 <span className="font-semibold">{user.postCount}</span></li>
                            <li>팔로워 <span className="font-semibold">{user.followerCount}</span></li>
                            <li>팔로우 <span className="font-semibold">{user.followingCount}</span></li>
                        </ul>
                        
                        <div>
                            <div className="font-semibold">{user.name}</div>
                            <div className="whitespace-pre-wrap">{user.bio}</div>
                            {user.website && <a href={user.website} target="_blank" rel="noreferrer" className="text-blue-900 font-semibold">{user.website}</a>}
                        </div>
                    </section>
                </header>
                
                {/* Tabs */}
                <div className="border-t border-gray-200 flex justify-center space-x-12 mb-4">
                    <button 
                        onClick={() => setActiveTab('posts')}
                        className={clsx("flex items-center space-x-2 py-4 border-t border-transparent", activeTab === 'posts' && "border-black font-semibold text-black", activeTab !== 'posts' && "text-gray-500")}
                    >
                        <Grid size={12} />
                        <span className="text-xs tracking-widest">게시물</span>
                    </button>
                    
                    <button 
                        onClick={() => setActiveTab('feed')}
                        className={clsx("flex items-center space-x-2 py-4 border-t border-transparent", activeTab === 'feed' && "border-black font-semibold text-black", activeTab !== 'feed' && "text-gray-500")}
                    >
                        <List size={12} />
                        <span className="text-xs tracking-widest">피드</span> {/* Reference 118: FEED 탭 */}
                    </button>

                    {user.isMe && (
                        <button 
                            onClick={() => setActiveTab('saved')}
                            className={clsx("flex items-center space-x-2 py-4 border-t border-transparent", activeTab === 'saved' && "border-black font-semibold text-black", activeTab !== 'saved' && "text-gray-500")}
                        >
                            <BookmarkIcon size={12} />
                            <span className="text-xs tracking-widest">저장됨</span>
                        </button>
                    )}
                </div>
                
                {/* Content */}
                <div>
                    {activeTab === 'posts' && (
                        <div className="grid grid-cols-3 gap-1 md:gap-7">
                            {posts.map(post => (
                                <div 
                                    key={post.postKey} 
                                    className="aspect-square bg-gray-100 relative group cursor-pointer"
                                    onClick={() => handlePostClick(post.postKey)}
                                >
                                    {post.media && post.media.length > 0 && (
                                        post.media[0].type === 'video' ? (
                                            <video src={post.media[0].url} className="w-full h-full object-cover" />
                                        ) : (
                                            <img src={post.media[0].url} alt="" className="w-full h-full object-cover" />
                                        )
                                    )}
                                    <div className="absolute inset-0 bg-black/30 hidden group-hover:flex items-center justify-center space-x-6 text-white font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                                        <div className="flex items-center"><HeartIcon filled className="mr-2" /> {post.likeCount}</div>
                                        <div className="flex items-center"><MessageIcon filled className="mr-2" /> {post.commentCount}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                    
                    {activeTab === 'feed' && (
                        <div className="flex flex-col items-center w-full">
                            <div className="w-full max-w-[470px] space-y-4">
                                {posts.map(post => (
                                    <div key={post.postKey} id={`post-${post.postKey}`}>
                                        <PostCard post={post} onUpdate={() => {
                                            if (user) fetchProfile(user.userID);
                                        }} />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    
                    {activeTab === 'saved' && (
                        <div>
                             {/* ... buttons ... */}
                             
                             {savedViewMode === 'grid' ? (
                                <div className="grid grid-cols-3 gap-1 md:gap-7">
                                    {savedPosts.map(post => (
                                        <div 
                                            key={post.postKey} 
                                            className="aspect-square bg-gray-100 relative group cursor-pointer"
                                            onClick={() => handleSavedPostClick(post.postKey)}
                                        >
                                            {/* ... media content ... */}
                                            {post.media && post.media.length > 0 && (
                                                post.media[0].type === 'video' ? (
                                                    <video src={post.media[0].url} className="w-full h-full object-cover" />
                                                ) : (
                                                    <img src={post.media[0].url} alt="" className="w-full h-full object-cover" />
                                                )
                                            )}
                                            <div className="absolute inset-0 bg-black/30 hidden group-hover:flex items-center justify-center space-x-6 text-white font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                                                <div className="flex items-center"><HeartIcon filled className="mr-2" /> {post.likeCount}</div>
                                                <div className="flex items-center"><MessageIcon filled className="mr-2" /> {post.commentCount}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                             ) : (
                                // ... list view ...
                                <div className="flex flex-col items-center space-y-6">
                                    {savedPosts.map(post => (
                                        <div key={post.postKey} id={`post-${post.postKey}`}>
                                            <PostCard post={post} onUpdate={() => {
                                                fetchProfile(user?.userID || '');
                                            }} />
                                        </div>
                                    ))}
                                </div>
                             )}
                        </div>
                    )}
                </div>
                {/* Settings Modal */}
                {isSettingsOpen && (
                    <SettingsModal onClose={() => setIsSettingsOpen(false)} />
                )}
                
                {isEditProfileOpen && (
                    <EditProfileModal 
                        onClose={() => setIsEditProfileOpen(false)} 
                        onUpdate={() => {
                            if (user) fetchProfile(user.userID);
                        }}
                    />
                )}
            </div>
        </Layout>
    );
}

// Simple icons for hover overlay
const HeartIcon = ({ filled, className }: { filled?: boolean, className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill={filled ? "white" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
);
const MessageIcon = ({ filled, className }: { filled?: boolean, className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill={filled ? "white" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
);
