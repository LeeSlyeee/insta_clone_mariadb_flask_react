import { useState, useEffect, useRef } from 'react';
import { Home, Search, Heart, PlusSquare, Menu, UserCircle, Settings, Activity } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { clsx } from 'clsx';
import { useAuthStore } from '../store/authStore';
import CreatePostModal from './CreatePostModal';

// 메인 레이아웃 컴포넌트: 모든 페이지의 공통 구조(사이드바 등)를 정의합니다.
interface LayoutProps {
  children: React.ReactNode; // 페이지별 콘텐츠가 렌더링될 위치
  onPostCreated?: () => void; // 게시물 생성 후 콜백 (선택적)
}

export default function Layout({ children, onPostCreated }: LayoutProps) {
  // 모달 및 메뉴 상태 관리
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false); // 게시물 업로드 모달 상태
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false); // 더보기 메뉴 상태
  const location = useLocation();
  const logout = useAuthStore((state: any) => state.logout);
  const isAuthenticated = useAuthStore((state: any) => state.isAuthenticated);
  const menuRef = useRef<HTMLDivElement>(null);
  
  // 메뉴 외부 클릭 감지 (더보기 메뉴 닫기용)
  useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
          if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
              setIsMoreMenuOpen(false);
          }
      };
      
      if (isMoreMenuOpen) {
          document.addEventListener('mousedown', handleClickOutside);
      }
      return () => {
          document.removeEventListener('mousedown', handleClickOutside);
      };
  }, [isMoreMenuOpen]);
  
  // 사이드바 네비게이션 아이템 정의
  const navItems = [
    { icon: Home, label: '홈', path: '/' },
    { icon: Search, label: '검색', path: '/search' }, // Placeholder
    { icon: Heart, label: '알림', path: '/notifications' }, // Placeholder
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar (PC) */}
      <aside className="hidden md:flex flex-col w-[245px] fixed h-full bg-white border-r border-gray-200 p-4 z-40">
        <Link to="/" className="mb-8 px-2 pt-4">
           <h1 className="text-2xl font-satisfy font-bold italic">InstaClone</h1>
        </Link>
        
        <nav className="flex-1 space-y-2">
           {navItems.map((item) => {
               const isActive = location.pathname === item.path;
               return (
                   <Link 
                     key={item.label} 
                     to={item.path}
                     className={clsx(
                         "flex items-center space-x-4 p-3 rounded-full hover:bg-gray-100 transition-colors",
                         isActive ? "font-bold" : "font-normal"
                     )}
                   >
                       <item.icon size={24} className={clsx(isActive ? "scale-105 stroke-[2.5px]" : "")} />
                       <span>{item.label}</span>
                   </Link>
               );
           })}
           
           {isAuthenticated && (
               <>
                   <button 
                       onClick={() => setIsUploadModalOpen(true)}
                       className="w-full flex items-center space-x-4 p-3 rounded-full hover:bg-gray-100 transition-colors"
                   >
                       <PlusSquare size={24} />
                       <span>만들기</span>
                   </button>
                   
                   <Link 
                       to="/profile" // Should be dynamic ID
                       className="flex items-center space-x-4 p-3 rounded-full hover:bg-gray-100 transition-colors"
                   >
                       <UserCircle size={24} />
                       <span>프로필</span>
                   </Link>
               </>
           )}
           
           {!isAuthenticated && (
                <Link 
                    to="/login"
                    className="flex items-center space-x-4 p-3 rounded-full hover:bg-gray-100 transition-colors text-blue-500"
                >
                    <UserCircle size={24} />
                    <span>로그인</span>
                </Link>
           )}
        </nav>
        
        <div className="mt-auto relative" ref={menuRef}>
             {isMoreMenuOpen && (
                 <div className="absolute bottom-16 left-0 w-64 bg-white border border-gray-100 rounded-xl shadow-lg py-2 overflow-hidden animate-fade-in-up">
                     <button className="w-full text-left px-4 py-3 hover:bg-gray-50 flex items-center space-x-3 transition-colors">
                         <Settings size={20} />
                         <span>설정</span>
                     </button>
                     <button className="w-full text-left px-4 py-3 hover:bg-gray-50 flex items-center space-x-3 transition-colors">
                         <Activity size={20} />
                         <span>내 활동</span>
                     </button>
                     {isAuthenticated ? (
                        <>
                             <div className="h-px bg-gray-100 my-1" />
                             <button 
                                onClick={() => {
                                    logout();
                                    window.location.href = '/login';
                                }} 
                                className="w-full text-left px-4 py-3 hover:bg-gray-50 text-red-500 font-semibold transition-colors"
                             >
                                 로그아웃
                             </button>
                        </>
                     ) : (
                        <Link 
                            to="/login"
                            className="w-full block text-left px-4 py-3 hover:bg-gray-50 text-blue-500 font-semibold transition-colors"
                        >
                            로그인
                        </Link>
                     )}
                 </div>
             )}
             <button 
                 onClick={() => setIsMoreMenuOpen(prev => !prev)} 
                 className={clsx("flex items-center space-x-4 p-3 rounded-full hover:bg-gray-100 transition-colors w-full", isMoreMenuOpen && "font-bold")}
             >
                 <Menu size={24} className={clsx(isMoreMenuOpen && "stroke-[2.5px]")} />
                 <span>더 보기</span>
             </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-[245px] min-h-screen w-full">
          {children}
      </main>
      
      {/* Upload Modal */}
      <CreatePostModal 
         isOpen={isUploadModalOpen} 
         onClose={() => setIsUploadModalOpen(false)}
         onPostCreated={() => {
             if (onPostCreated) onPostCreated();
         }}
      />
    </div>
  );
}
