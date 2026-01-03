import { useState, useRef, useEffect } from 'react';
import { X, Camera } from 'lucide-react';
import { Button } from './Button';
import { Input } from './Input';
import api from '../lib/axios';
import { useAuthStore } from '../store/authStore';
import { useUIStore } from '../store/uiStore';

interface EditProfileModalProps {
  onClose: () => void;
  onUpdate: () => void; // Trigger refresh of profile
}

export default function EditProfileModal({ onClose, onUpdate }: EditProfileModalProps) {
  const user = useAuthStore((state: any) => state.user);
  const updateUser = useAuthStore((state: any) => state.updateUser); // 로컬 스토어 업데이트용 함수
  const { openDialog } = useUIStore();
  
  // 폼 입력 상태
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [website, setWebsite] = useState('');
  
  // 이미지 관련 상태 (미리보기 URL, 실제 파일 객체)
  const [profileImgPreview, setProfileImgPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  
  const [loading, setLoading] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
        setName(user.name || '');
        setBio(user.bio || '');
        setWebsite(user.website || '');
        setProfileImgPreview(user.profileImg || null);
    }
  }, [user]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
        const selectedFile = e.target.files[0];
        setFile(selectedFile);
        setProfileImgPreview(URL.createObjectURL(selectedFile));
    }
  };

  // 프로필 수정 제출 핸들러
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // 파일 업로드를 위해 FormData 사용
    const formData = new FormData();
    formData.append('name', name);
    formData.append('bio', bio);
    formData.append('website', website);
    if (file) {
        formData.append('profileImg', file);
    }

    try {
        // 중요: 파일 업로드 시 Content-Type 헤더를 수동으로 설정하지 않음
        // Axios와 브라우저가 자동으로 boundary를 포함한 multipart/form-data 헤더를 생성하도록 함
        const response = await api.put('/users/profile', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        
        // 로컬 상태 업데이트 (화면 즉시 반영을 위해)
        updateUser(response.data.user);
        
        openDialog({ 
            type: 'alert', 
            message: '프로필이 수정되었습니다.',
            onConfirm: () => {
                onUpdate(); 
                onClose();
            }
        });

    } catch (error) {
        console.error(error);
        openDialog({ type: 'alert', message: '프로필 수정 실패' });
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-md overflow-hidden animate-fade-in">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="text-lg font-bold">프로필 편집</h2>
            <button onClick={onClose}><X size={24} /></button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {/* Image Upload */}
            <div className="flex flex-col items-center mb-6">
                <div 
                    className="w-24 h-24 rounded-full bg-gray-200 overflow-hidden mb-3 relative cursor-pointer group"
                    onClick={() => fileInputRef.current?.click()}
                >
                    {profileImgPreview ? (
                        <img src={profileImgPreview} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                            <Camera size={32} />
                        </div>
                    )}
                    <div className="absolute inset-0 bg-black/30 hidden group-hover:flex items-center justify-center text-white">
                        <Camera size={24} />
                    </div>
                </div>
                <button 
                  type="button"
                  className="text-blue-500 font-semibold text-sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                    사진 변경
                </button>
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleFileChange}
                />
            </div>
            
            <div>
                <label className="block text-sm font-semibold mb-1">이름</label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="이름" />
            </div>
            
            <div>
                <label className="block text-sm font-semibold mb-1">소개</label>
                <textarea 
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-gray-400"
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="자기소개를 입력하세요."
                />
            </div>
            
            <div>
                <label className="block text-sm font-semibold mb-1">웹사이트</label>
                <Input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://example.com" />
            </div>
            
            <div className="pt-2">
                <Button type="submit" disabled={loading}>
                    {loading ? '저장 중...' : '제출'}
                </Button>
            </div>
        </form>
      </div>
    </div>
  );
}
