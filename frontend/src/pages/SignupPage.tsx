import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import api from '../lib/axios';
import { useUIStore } from '../store/uiStore';

export default function SignupPage() {
  const navigate = useNavigate();
  const { openDialog } = useUIStore();
  
  // 회원가입 폼 데이터 상태 관리 (객체 하나로 묶어서 관리)
  const [formData, setFormData] = useState({
    email: '',
    userID: '', // 사용자 ID (Handle)
    userPW: '',
    name: '',
    bio: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // 입력 필드 변경 핸들러: name 속성을 키로 사용하여 상태 업데이트
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // 회원가입 폼 제출 핸들러
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 회원가입 API 호출
      await api.post('/auth/signup', formData);
      openDialog({ 
          type: 'alert', 
          message: '회원가입이 완료되었습니다. 로그인해주세요.',
          onConfirm: () => navigate('/login')
      });
    } catch (err: any) {
        console.error(err);
      setError(err.response?.data?.message || '회원가입 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-sm bg-white border border-gray-300 rounded p-8">
        <h1 className="text-4xl font-satisfy text-center mb-4 font-bold italic">InstaClone</h1>
        <p className="text-gray-500 font-semibold text-center mb-6">
          친구들의 사진과 동영상을 보려면 가입하세요.
        </p>
        
        <form onSubmit={handleSubmit} className="flex flex-col space-y-2">
          <Input 
            name="email"
            type="email"
            placeholder="이메일 주소" 
            value={formData.email}
            onChange={handleChange}
            required
            autoComplete="email"
          />
          <Input 
            name="userID"
            placeholder="사용자 이름 (Handle)" 
            value={formData.userID}
            onChange={handleChange}
            required
            autoComplete="username"
          />
          <Input 
            name="userPW"
            type="password"
            placeholder="비밀번호" 
            value={formData.userPW}
            onChange={handleChange}
            required
            autoComplete="new-password"
          />
          <Input 
            name="name"
            placeholder="성명" 
            value={formData.name}
            onChange={handleChange}
            required
          />
          <Input 
            name="bio"
            placeholder="소개 (선택)" 
            value={formData.bio}
            onChange={handleChange}
          />
          
          <p className="text-xs text-gray-500 text-center my-2">
            저희 서비스를 이용하면 약관에 동의하게 됩니다.
          </p>

          <Button type="submit" disabled={loading}>
            {loading ? '가입 처리 중...' : '가입'}
          </Button>
          
          {error && <p className="text-red-500 text-sm text-center mt-2">{error}</p>}
        </form>
      </div>

      <div className="w-full max-w-sm bg-white border border-gray-300 rounded p-4 mt-4 text-center">
        <p className="text-sm">
          계정이 있으신가요? <Link to="/login" className="text-blue-500 font-semibold">로그인</Link>
        </p>
      </div>
    </div>
  );
}
