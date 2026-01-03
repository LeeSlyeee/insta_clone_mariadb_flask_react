import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  userKey: number;
  userID: string;
  name: string;
  bio: string;
  website: string;
  profileImg: string;
}

// Zustand를 사용한 전역 인증 상태 관리 스토어 정의
interface AuthState {
  user: User | null; // 현재 로그인한 사용자 정보 (없으면 null)
  accessToken: string | null; // API 요청 시 사용할 JWT 액세스 토큰
  refreshToken: string | null; // 액세스 토큰 만료 시 사용할 리프레시 토큰
  isAuthenticated: boolean; // 로그인 여부 (UI 조건부 렌더링에 사용)
  
  // 상태 변경 함수들 (Actions)
  login: (user: User, accessToken: string, refreshToken: string) => void; // 로그인 처리
  logout: () => void; // 로그아웃 처리
  setAccessToken: (token: string) => void; // 액세스 토큰 갱신
  updateUser: (updates: Partial<User>) => void; // 사용자 정보 부분 업데이트
}

// create<AuthState>() : Zustand 스토어 생성
// persist 미들웨어 : 브라우저 LocalStorage에 상태를 자동 저장/복구 (새로고침 해도 로그인 유지)
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      // 초기 상태값
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,

      // 로그인: 사용자 정보와 토큰을 받아 상태를 업데이트하고 인증됨으로 설정
      login: (user: User, accessToken: string, refreshToken: string) => set({ 
        user, 
        accessToken, 
        refreshToken, 
        isAuthenticated: true 
      }),

      // 로그아웃: 모든 인증 정보를 초기화
      logout: () => set({ 
        user: null, 
        accessToken: null, 
        refreshToken: null, 
        isAuthenticated: false 
      }),

      // 토큰 갱신: 리프레시 로직에서 호출
      setAccessToken: (token: string) => set({ accessToken: token }),

      // 사용자 정보 수정: 기존 user 객체의 일부 필드만 업데이트 (Spread 연산자 사용)
      updateUser: (updates: Partial<User>) => set((state) => ({ 
        user: state.user ? { ...state.user, ...updates } : null 
      })),
    }),
    {
      name: 'auth-storage', // LocalStorage에 저장될 키 이름
    }
  )
);
