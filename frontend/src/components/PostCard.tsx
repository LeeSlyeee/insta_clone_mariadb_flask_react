import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Bookmark, MessageCircle, Send, MoreHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';
import api from '../lib/axios';
import { useAuthStore } from '../store/authStore';
import { useUIStore } from '../store/uiStore';
import ImageModal from './ImageModal';

interface Media {
  mediaKey: number;
  url: string;
  type: string;
  order: number;
}

interface Comment {
    commentKey: number;
    content: string;
    parentKey: number | null;
    depth: number;
    createdAt: string;
    author: {
        userID: string;
        profileImg: string;
    };
    replies?: Comment[];
}

export interface Post {
  postKey: number;
  userKey: number;
  caption: string;
  location: string;
  createdAt: string;
  likeCount: number;
  commentCount: number;
  media: Media[];
  author: {
    userID: string;
    profileImg: string;
  };
  isLiked: boolean;
  isBookmarked: boolean;
  preview_comments?: Comment[]; // 참조 111
}

interface PostCardProps {
  post: Post;
  onUpdate: (updatedPost: Post) => void;
}

export default function PostCard({ post, onUpdate }: PostCardProps) {
  // 기본 상태 관리
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0); // 현재 표시 중인 미디어 인덱스 (캐러셀)
  const [commentText, setCommentText] = useState(''); // 댓글 입력창 텍스트
  const [isSubmittingComment, setIsSubmittingComment] = useState(false); // 댓글 전송 중 상태 (중복 방지)
  const [showAllComments, setShowAllComments] = useState(false); // 댓글 전체 보기 여부
  const user = useAuthStore((state: any) => state.user); // 현재 로그인한 사용자 정보
  const { openDialog } = useUIStore(); // 전역 다이얼로그 훅

  // 대댓글(Nested Comment) 관련 상태
  const [comments, setComments] = useState<Comment[]>([]); // 서버에서 가져온 댓글 목록
  const [replyingTo, setReplyingTo] = useState<{ commentKey: number, username: string } | null>(null); // 답글 작성 시 대상 정보
  const [showOptions, setShowOptions] = useState(false); // 더보기 메뉴 표시 여부
  const isAuthenticated = useAuthStore((state: any) => state.isAuthenticated);

  // 이미지 모달 상태
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [modalImageUrl, setModalImageUrl] = useState('');

  // 인증 확인 및 로그인 유도 헬퍼 함수
  const requireAuth = () => {
      if (!isAuthenticated) {
          openDialog({
              type: 'confirm',
              message: '로그인이 필요한 서비스입니다.\n로그인 페이지로 이동하시겠습니까?',
              onConfirm: () => window.location.href = '/login'
          });
          return false;
      }
      return true;
  };

  // 전체 댓글 보기 시 댓글 가져오기
  useEffect(() => {
    if (showAllComments) {
        fetchComments();
    }
  }, [showAllComments]);
  
  // 댓글 조회 함수: 전체 보기 클릭 시 로드
  const fetchComments = async () => {
    try {
        const res = await api.get(`/interactions/post/${post.postKey}/comments`);
        setComments(res.data.comments);
    } catch (err) {
        console.error(err);
    }
  };

  const handleReplyClick = (commentKey: number, username: string) => {
    setReplyingTo({ commentKey, username });
    setCommentText(`@${username} `);
    // 입력창에 포커스
    setTimeout(() => {
        const input = document.getElementById(`comment-input-${post.postKey}`);
        if (input) input.focus();
    }, 100);
  };

  // 낙관적 업데이트(Optimistic Updates): 좋아요
  const handleLike = async () => {
    if (!requireAuth()) return;
    const previousState = { ...post };
    const newLiked = !post.isLiked;
    
    // UI 우선 업데이트 (즉각적인 사용자 피드백)
    onUpdate({
      ...post,
      isLiked: newLiked,
      likeCount: post.likeCount + (newLiked ? 1 : -1)
    });

    try {
      await api.post(`/interactions/post/${post.postKey}/like`);
    } catch (error) {
      console.error(error);
      onUpdate(previousState); // 실패 시 롤백
    }
  };

  const handleBookmark = async () => {
     if (!requireAuth()) return;
     const previousState = { ...post };
    const newBookmarked = !post.isBookmarked;

    onUpdate({
        ...post,
        isBookmarked: newBookmarked
    });
    
    try {
      await api.post(`/interactions/post/${post.postKey}/bookmark`);
    } catch (error) {
        console.error(error);
        onUpdate(previousState);
    }
  };

  // 댓글 및 답글 작성 핸들러
  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireAuth()) return;
    if (!commentText.trim()) return;

    setIsSubmittingComment(true);
    try {
       // 답글 작성인지 확인 (입력창에 @username이 그대로 있는지 체크)
       let parentKey = null;
       let content = commentText;
       
       if (replyingTo && commentText.startsWith(`@${replyingTo.username}`)) {
           parentKey = replyingTo.commentKey;
           // 내용은 @username 포함해서 그대로 전송
       }

       await api.post(`/interactions/post/${post.postKey}/comments`, {
          content: content,
          parentKey: parentKey
       });
       
       setCommentText('');
       setReplyingTo(null); // 답글 모드 초기화
       fetchComments(); // 댓글 목록 갱신
       
        onUpdate({
            ...post,
            commentCount: post.commentCount + 1
        });
       openDialog({ type: 'alert', message: "댓글이 작성되었습니다." });

    } catch (error) {
       console.error(error);
       openDialog({ type: 'alert', message: "댓글 작성 실패" });
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleShare = async () => {
    const link = `${window.location.origin}/profile/${post.author.userID}?post=${post.postKey}`;
    try {
      await navigator.clipboard.writeText(link);
      openDialog({ type: 'alert', message: '게시물 링크가 복사되었습니다.\n' + link });
    } catch (err) {
      console.error('Failed to copy: ', err);
      // 클립보드 실패 시 폴백 - 간단한 프롬프트 사용 또는 향후 다이얼로그 입력 사용
      prompt('링크를 복사하세요:', link);
    }
  };

  const nextMedia = () => {
    if (currentMediaIndex < post.media.length - 1) {
      setCurrentMediaIndex(prev => prev + 1);
    }
  };

  const prevMedia = () => {
    if (currentMediaIndex > 0) {
      setCurrentMediaIndex(prev => prev - 1);
    }
  };

  // 댓글 구조화 헬퍼 함수 (1단계 중첩 또는 재귀?)
  // 인스타그램/표준의 경우, 일반적으로 1단계 시각적 중첩 또는 재귀 사용
  // API에서 가져온 'comments'는 평면 구조임
  const structuredComments = comments.filter(c => !c.parentKey).map(parent => ({
      ...parent,
      replies: comments.filter(c => c.parentKey === parent.commentKey)
  }));
  
  // 단일 댓글 라인 렌더링 함수 (미리보기에서 사용)
  const renderPreviewComment = (comment: Comment) => (
       <div key={comment.commentKey} className="text-sm truncate">
           <Link to={`/profile/${comment.author?.userID}`} className="font-semibold mr-2 hover:underline">
               {comment.author?.userID}
           </Link>
           <span>{comment.content}</span>
       </div>
  );

  return (
    <article className="bg-white border border-gray-200 rounded-sm mb-4 w-full max-w-[470px] mx-auto">
      {/* 헤더 */}
      <div className="flex items-center justify-between p-3">
        <div className="flex items-center space-x-3">
           <Link to={`/profile/${post.author.userID}`} className="block w-8 h-8 rounded-full bg-gray-200 overflow-hidden">
             {post.author.profileImg ? (
                 <img src={post.author.profileImg} alt={post.author.userID} className="w-full h-full object-cover" />
             ) : (
                 <div className="w-full h-full bg-gray-300" />
             )}
           </Link>
           <Link to={`/profile/${post.author.userID}`} className="font-semibold text-sm hover:underline">
               {post.author.userID}
           </Link>
           {post.location && <span className="text-xs text-gray-500">• {post.location}</span>}
        </div>
        <div className="relative">
             <button onClick={() => setShowOptions(!showOptions)}><MoreHorizontal size={20} /></button>
             
             {/* 옵션 드롭다운 */}
             {showOptions && (
                 <div className="absolute right-0 top-8 bg-white border border-gray-200 rounded shadow-lg z-10 w-32 py-1">
                     {user?.userID === post.author.userID ? (
                         <button 
                             onClick={() => {
                                 setShowOptions(false);
                                 openDialog({
                                     type: 'confirm',
                                     message: '게시물을 삭제하시겠습니까?',
                                     onConfirm: async () => {
                                         try {
                                             await api.delete(`/posts/${post.postKey}`);
                                             openDialog({ 
                                                 type: 'alert', 
                                                 message: '삭제되었습니다.',
                                                 onConfirm: () => window.location.reload()
                                             });
                                         } catch (e) {
                                             console.error(e);
                                         }
                                     }
                                 });
                             }} 
                             className="block w-full text-left px-4 py-2 text-sm text-red-500 font-semibold hover:bg-gray-50"
                         >
                             삭제
                         </button>
                     ) : (
                         <div className="px-4 py-2 text-sm text-gray-500">옵션 없음</div>
                     )}
                     <button 
                        onClick={() => setShowOptions(false)}
                        className="block w-full text-left px-4 py-2 text-sm text-black hover:bg-gray-50"
                     >
                        취소
                     </button>
                 </div>
             )}
        </div>
      </div>

      {/* 미디어 (캐러셀) */}
      <div className="relative bg-black flex items-center justify-center overflow-hidden" style={{ maxHeight: '600px', minHeight: '300px' }}>
         {post.media.length > 0 && (
             post.media[currentMediaIndex].type === 'video' ? (
                 <video src={post.media[currentMediaIndex].url} controls className="max-h-[600px] w-full object-contain" />
             ) : (
                 <img 
                   src={post.media[currentMediaIndex].url} 
                   alt="Post content" 
                   className="max-h-[600px] w-full object-contain cursor-pointer" 
                   onClick={() => {
                     setModalImageUrl(post.media[currentMediaIndex].url);
                     setIsImageModalOpen(true);
                   }}
                 />
             )
         )}
         
         {post.media.length > 1 && (
             <>
                 {currentMediaIndex > 0 && (
                     <button onClick={prevMedia} className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/70 rounded-full p-1 shadow">
                        <ChevronLeft size={16} />
                     </button>
                 )}
                 {currentMediaIndex < post.media.length - 1 && (
                     <button onClick={nextMedia} className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/70 rounded-full p-1 shadow">
                        <ChevronRight size={16} />
                     </button>
                 )}
                 <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-1">
                    {post.media.map((_, idx) => (
                        <div key={idx} className={clsx("w-1.5 h-1.5 rounded-full transition-colors", idx === currentMediaIndex ? "bg-blue-500" : "bg-gray-300/60")} />
                    ))}
                 </div>
             </>
         )}
      </div>

      {/* 액션 버튼 */}
      <div className="p-3">
        <div className="flex justify-between mb-2">
            <div className="flex space-x-4">
                <button onClick={handleLike}>
                    <Heart size={24} className={clsx(post.isLiked ? "fill-red-500 text-red-500" : "text-black hover:text-gray-600")} />
                </button>
                <button onClick={() => {
                    if (requireAuth()) {
                        setShowAllComments(true);
                        setTimeout(() => document.getElementById(`comment-input-${post.postKey}`)?.focus(), 100);
                    }
                }}>
                    <MessageCircle size={24} className="text-black hover:text-gray-600" />
                </button>
                <button onClick={handleShare} title="공유하기">
                    <Send size={24} className="text-black hover:text-gray-600" />
                </button>
            </div>
            <button onClick={handleBookmark}>
                 <Bookmark size={24} className={clsx(post.isBookmarked ? "fill-black text-black" : "text-black hover:text-gray-600")} />
            </button>
        </div>
        
        {/* 좋아요 수 */}
        <div className="font-semibold text-sm mb-2">좋아요 {post.likeCount}개</div>
        
        {/* 캡션 */}
        <div className="text-sm mb-2">
            <Link to={`/profile/${post.author.userID}`} className="font-semibold mr-2 hover:underline">{post.author.userID}</Link>
            {post.caption}
        </div>
        
        {/* 댓글 섹션 */}
        {/* 미리보기 모드 (참조 111) */}
        {!showAllComments && (
            <div className="space-y-1 mb-2">
                {post.postKey > 0 && post.commentCount > 3 && ( // 댓글이 3개보다 많을 때만 "모두 보기" 표시 (또는 설정된 미리보기 제한)
                    <button className="text-sm text-gray-500" onClick={() => setShowAllComments(true)}>
                        댓글 {post.commentCount}개 모두 보기
                    </button>
                )}
                
                {/* 미리보기가 있으면 렌더링 */}
                {post.preview_comments && post.preview_comments.map(c => renderPreviewComment(c))}
                
                {/* 미리보기는 없지만 count > 0인 경우 (오래된 데이터) -> 위의 버튼만 표시 */}
            </div>
        )}
        
        {/* 댓글 목록 (전체) */}
        {showAllComments && (
            <div className="mb-4 space-y-3 max-h-60 overflow-y-auto custom-scrollbar">
                {structuredComments.map(comment => (
                    <div key={comment.commentKey}>
                        {/* 부모 댓글 */}
                        <div className="flex space-x-2 text-sm">
                            <Link to={`/profile/${comment.author?.userID}`} className="font-semibold shrink-0 hover:underline">{comment.author?.userID}</Link>
                            <div className="flex-1">
                                <span className="mr-2">{comment.content}</span>
                                <div className="flex items-center mt-1 space-x-3">
                                    <span className="text-xs text-gray-400">{new Date(comment.createdAt).toLocaleDateString()}</span>
                                    <button 
                                        className="text-xs text-gray-500 font-semibold"
                                        onClick={() => handleReplyClick(comment.commentKey, comment.author.userID)}
                                    >
                                        답글 달기
                                    </button>
                                </div>
                            </div>
                        </div>
                        
                        {/* 답글 */}
                        {comment.replies && comment.replies.length > 0 && (
                            <div className="ml-8 mt-2 space-y-2 border-l-2 border-gray-100 pl-2">
                                {comment.replies.map(reply => (
                                    <div key={reply.commentKey} className="flex space-x-2 text-sm">
                                        <Link to={`/profile/${reply.author?.userID}`} className="font-semibold shrink-0 hover:underline">{reply.author?.userID}</Link>
                                        <div>
                                            <span>{reply.content}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        )}
        
        {/* 댓글 입력 */}
        <form onSubmit={handleCommentSubmit} className="flex items-center border-t border-gray-100 pt-3 relative">
            <input 
                id={`comment-input-${post.postKey}`}
                type="text" 
                placeholder={isAuthenticated ? (replyingTo ? `@${replyingTo.username}님에게 답글 남기는 중...` : "댓글 달기...") : "로그인 후 댓글을 남겨보세요."}
                className="flex-grow text-sm focus:outline-none"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onClick={() => !isAuthenticated && requireAuth()}
                readOnly={!isAuthenticated}
            />
            {commentText && (
                <button type="submit" disabled={isSubmittingComment} className="text-blue-500 font-semibold text-sm ml-2">
                    게시
                </button>
            )}
        </form>
      </div>

      {/* 이미지 모달 */}
      <ImageModal 
        imageUrl={modalImageUrl}
        isOpen={isImageModalOpen}
        onClose={() => setIsImageModalOpen(false)}
      />
    </article>
  );
}
