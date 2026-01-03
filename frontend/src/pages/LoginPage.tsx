import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import api from '../lib/axios';
import { useAuthStore } from '../store/authStore';

export default function LoginPage() {
  const navigate = useNavigate(); // 페이지 이동을 위한 훅
  const login = useAuthStore((state: any) => state.login); // 전역 상태 스토어의 로그인 함수
  
  // 로컬 상태 관리: 사용자 입력 및 UI 상태
  const [userID, setUserID] = useState(''); // 아이디 (또는 이메일/전화번호)
  const [userPW, setUserPW] = useState(''); // 비밀번호
  const [error, setError] = useState(''); // 에러 메시지
  const [loading, setLoading] = useState(false); // 로딩 중 상태 (버튼 비활성화용)

  // 로그인 폼 제출 핸들러
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); // 기본 폼 제출 동작 방지 (새로고침 막기)
    setError('');
    setLoading(true);

    try {
      // 로그인 API 호출
      const response = await api.post('/auth/login', { userID, userPW });
      const { user, access_token, refresh_token } = response.data;
      
      // 전역 상태에 사용자 정보 및 토큰 저장
      login(user, access_token, refresh_token);
      
      // 메인 페이지로 이동
      navigate('/');
    } catch (err: any) {
      console.error("Login Error:", err);
      // 에러 메시지 처리 (서버 응답 메시지 우선 사용)
      const msg = err.response?.data?.message || err.message || '로그인에 실패했습니다.';
      setError(`오류 발생: ${msg} (${err.response?.status || 'No Status'})`);
    } finally {
      setLoading(false); // 로딩 상태 해제
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-sm bg-white border border-gray-300 rounded p-8">
        <h1 className="text-4xl font-satisfy text-center mb-8 font-bold italic">InstaClone</h1>
        
        <form onSubmit={handleSubmit} className="flex flex-col space-y-2">
          <Input 
            placeholder="전화번호, 사용자 이름 또는 이메일" 
            value={userID}
            onChange={(e) => setUserID(e.target.value.trim())}
            required
          />
          <Input 
            type="password"
            placeholder="비밀번호" 
            value={userPW}
            onChange={(e) => setUserPW(e.target.value.trim())}
            required
          />
          
          <Button type="submit" disabled={loading} className="mt-2">
            {loading ? '로그인 중...' : '로그인'}
          </Button>
          
          {error && <p className="text-red-500 text-sm text-center mt-2">{error}</p>}
        </form>

        <div className="flex items-center my-4">
          <div className="flex-1 border-t border-gray-200"></div>
          <div className="px-4 text-gray-400 text-sm font-semibold">또는</div>
          <div className="flex-1 border-t border-gray-200"></div>
        </div>
      </div>

      <div className="w-full max-w-sm bg-white border border-gray-300 rounded p-4 mt-4 text-center">
        <p className="text-sm">
          계정이 없으신가요? <Link to="/signup" className="text-blue-500 font-semibold">가입하기</Link>
        </p>
      </div>
    </div>
  );
}
