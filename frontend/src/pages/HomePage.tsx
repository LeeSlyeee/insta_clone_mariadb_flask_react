import { useEffect, useState } from 'react';
import api from '../lib/axios';
import Layout from '../components/Layout';
import PostCard, { type Post } from '../components/PostCard';

export default function HomePage() {
  // 상태 관리: 게시물 목록, 로딩, 페이징
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1); // 현재 페이지 번호 (무한 스크롤/더보기용)
  const [hasNext, setHasNext] = useState(true); // 다음 페이지 존재 여부

  // 게시물 목록 조회 함수
  const fetchPosts = async (currentPage: number, reset = false) => {
    try {
      const response = await api.get(`/posts?page=${currentPage}`);
      const { posts: newPosts, has_next } = response.data;
      
      if (reset) {
          // 초기화 (새로고침 등) 시 덮어쓰기
          setPosts(newPosts);
      } else {
          // 더보기 시 기존 목록 뒤에 추가
          setPosts(prev => [...prev, ...newPosts]);
      }
      setHasNext(has_next);
    } catch (error) {
      console.error("Error fetching feed:", error);
    } finally {
      setLoading(false);
    }
  };

  // 컴포넌트 마운트 시 첫 페이지 로드
  useEffect(() => {
    fetchPosts(1, true);
  }, []);

  // 게시물 상태 업데이트 (좋아요, 댓글 등 변경 시 반영)
  const handlePostUpdate = (updatedPost: Post) => {
      setPosts(prev => prev.map(p => p.postKey === updatedPost.postKey ? updatedPost : p));
  };

  // 새 게시물 생성 시 피드 새로고침
  const handlePostCreated = () => {
      setPage(1);
      fetchPosts(1, true);
  };

  return (
    <Layout onPostCreated={handlePostCreated}>
      <div className="flex flex-col items-center py-8 px-2">
        <div className="w-full max-w-[470px] space-y-4">
            {posts.map(post => (
                <PostCard key={post.postKey} post={post} onUpdate={handlePostUpdate} />
            ))}
            
            {loading && <div className="text-center py-4">로딩 중...</div>}
            
            {!loading && posts.length === 0 && (
                <div className="text-center py-10 text-gray-500">
                    <p>게시물이 없습니다.</p>
                    <p>새 게시물을 만들어보세요!</p>
                </div>
            )}
            
            {!loading && hasNext && (
                <button 
                    onClick={() => {
                        const nextPage = page + 1;
                        setPage(nextPage);
                        fetchPosts(nextPage);
                    }}
                    className="w-full py-2 text-blue-500 font-semibold"
                >
                    더 보기
                </button>
            )}
        </div>
      </div>
    </Layout>
  );
}
