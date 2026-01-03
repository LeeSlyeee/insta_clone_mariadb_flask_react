import { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Button } from './Button';
import { Input } from './Input';
import api from '../lib/axios';
import { useAuthStore } from '../store/authStore';
import { useNavigate } from 'react-router-dom';
import { useUIStore } from '../store/uiStore';

interface SettingsModalProps {
  onClose: () => void;
}

export default function SettingsModal({ onClose }: SettingsModalProps) {
  // 모달 내부 뷰 상태 ('menu': 기본 메뉴, 'password': 비밀번호 변경 폼)
  const [view, setView] = useState<'menu' | 'password'>('menu');
  
  // 비밀번호 변경 입력 상태
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const logout = useAuthStore((state: any) => state.logout);
  const navigate = useNavigate();
  const { openDialog } = useUIStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
    onClose();
  };

  // 비밀번호 변경 핸들러
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) return;
    
    setLoading(true);
    setError('');
    
    try {
      await api.put('/users/password', { currentPassword, newPassword });
      openDialog({ 
          type: 'alert', 
          message: '비밀번호가 변경되었습니다. 다시 로그인해주세요.',
          onConfirm: () => handleLogout()
      });
      // handleLogout(); // Dialog confirm will handle this
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || '비밀번호 변경 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-sm overflow-hidden">
        {view === 'menu' ? (
          <div className="flex flex-col text-sm text-center">
            <div className="py-3 border-b border-gray-200 font-bold text-base">설정</div>
            
            <button 
              onClick={() => setView('password')}
              className="py-3 border-b border-gray-200 hover:bg-gray-50 active:bg-gray-100"
            >
              비밀번호 변경
            </button>
            
            <button 
              onClick={handleLogout}
              className="py-3 border-b border-gray-200 text-red-500 font-bold hover:bg-gray-50 active:bg-gray-100"
            >
              로그아웃
            </button>
            
            <button 
              onClick={onClose}
              className="py-3 hover:bg-gray-50 active:bg-gray-100"
            >
              취소
            </button>
          </div>
        ) : (
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <button onClick={() => setView('menu')}><ChevronLeft size={24} /></button>
              <h2 className="font-bold text-center flex-1 pr-6">비밀번호 변경</h2>
            </div>
            
            <form onSubmit={handleChangePassword} className="space-y-3">
              <Input
                type="password"
                placeholder="현재 비밀번호"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
              <Input
                type="password"
                placeholder="새 비밀번호"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              
              {error && <p className="text-red-500 text-xs text-center">{error}</p>}
              
              <Button type="submit" disabled={loading}>
                {loading ? '변경 중...' : '비밀번호 변경'}
              </Button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
