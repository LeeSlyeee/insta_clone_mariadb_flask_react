import axios, { type InternalAxiosRequestConfig, type AxiosError, type AxiosResponse } from 'axios';
import { useAuthStore } from '../store/authStore';

const api = axios.create({
  baseURL: '/', // Proxy is handled by Vite
  headers: {
    'Content-Type': 'application/json',
  },
});

// 요청 인터셉터 (Request Interceptor)
// : API 요청을 보내기 직전에 실행됩니다.
// - 스토어에서 액세스 토큰을 가져와 Authorization 헤더에 자동으로 추가합니다.
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = useAuthStore.getState().accessToken;
    if (token) {
      // Bearer 스키마를 사용하여 토큰 전달
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// 응답 인터셉터 (Response Interceptor)
// : API 응답을 받은 직후(또는 에러 발생 시) 실행됩니다.
// - 401 Unauthorized 에러 발생 시 토큰 갱신을 시도합니다.
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: any) => {
    const originalRequest = error.config;
    
    // 에러 상태가 401이고, 아직 재시도하지 않은 요청인 경우 (무한 루프 방지)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true; // 재시도 플래그 설정
      
      try {
        const refreshToken = useAuthStore.getState().refreshToken;
        if (!refreshToken) {
           // 리프레시 토큰이 없으면 강제 로그아웃
           useAuthStore.getState().logout();
           return Promise.reject(error);
        }

        // 리프레시 토큰으로 새로운 액세스 토큰 발급 요청
        const response = await axios.post('/auth/refresh', {}, {
             headers: { Authorization: `Bearer ${refreshToken}` }
        });
        
        const { access_token } = response.data;
        
        // 새 토큰을 스토어에 저장하고 기존 요청 헤더 업데이트
        useAuthStore.getState().setAccessToken(access_token);
        originalRequest.headers.Authorization = `Bearer ${access_token}`;
        
        // 실패했던 요청을 새로운 토큰으로 재시도
        return api(originalRequest);
        
      } catch (refreshError) {
        // 토큰 갱신 실패 시 (리프레시 토큰 만료 등) 로그아웃 처리
        useAuthStore.getState().logout();
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export default api;
