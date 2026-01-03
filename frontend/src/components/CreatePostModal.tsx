import { useState, useRef } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { Button } from './Button';
import api from '../lib/axios';
import { useAuthStore } from '../store/authStore';
import { useUIStore } from '../store/uiStore';

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPostCreated: () => void;
}

// 게시물 생성 모달 컴포넌트
export default function CreatePostModal({ isOpen, onClose, onPostCreated }: CreatePostModalProps) {
  // 파일 및 미리보기 상태
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  // 게시물 입력 데이터 상태
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  
  // 파일 입력 요소 참조 (버튼 클릭으로 파일창 열기 위함)
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const user = useAuthStore((state: any) => state.user);
  const { openDialog } = useUIStore();

  if (!isOpen) return null;

  // 파일 선택 핸들러
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files);
      setFiles(prev => [...prev, ...newFiles]);
      
      // 미리보기 URL 생성 (브라우저 메모리상 URL)
      const newPreviews = newFiles.map(file => URL.createObjectURL(file));
      setPreviews(prev => [...prev, ...newPreviews]);
    }
  };

  // 게시물 업로드 핸들러
  const handleSubmit = async () => {
    if (files.length === 0) return;
    
    setLoading(true);
    // FormData 객체 생성 (파일 전송 시 필수)
    const formData = new FormData();
    files.forEach(file => {
        formData.append('files', file); // 'files' 키로 여러 파일 추가
    });
    formData.append('caption', caption);
    formData.append('location', location);
    
    try {
        await api.post('/posts', formData, {
            headers: { 'Content-Type': 'multipart/form-data' } // 파일 업로드 헤더 명시 (단, Axios 자동 설정에 맡길 수도 있음)
        });
        
        onPostCreated(); // 부모 컴포넌트에 업로드 완료 알림 (피드 새로고침 등)
        onClose();
        
        // 상태 초기화
        setFiles([]);
        setPreviews([]);
        setCaption('');
        setLocation('');
        setCaption('');
        setLocation('');
    } catch (error) {
        console.error(error);
        openDialog({ type: 'alert', message: '게시글 업로드 실패' });
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
       <div className="bg-white rounded-xl w-full max-w-4xl h-[80vh] flex flex-col md:flex-row overflow-hidden">
           {/* Left: Image/Drop Area */}
           <div className="flex-1 bg-gray-50 flex flex-col items-center justify-center border-r border-gray-200 relative">
               {previews.length > 0 ? (
                   <div className="w-full h-full flex items-center justify-center bg-black">
                       <img src={previews[0]} alt="preview" className="max-h-full max-w-full object-contain" />
                       {previews.length > 1 && (
                           <div className="absolute bottom-4 right-4 bg-black/60 text-white px-2 py-1 rounded text-sm">
                               +{previews.length - 1} 더보기
                           </div>
                       )}
                   </div>
               ) : (
                   <div className="text-center p-10">
                       <div className="mb-4">
                           <ImageIcon size={64} className="mx-auto text-gray-400" />
                       </div>
                       <p className="text-xl font-light mb-4">사진과 동영상을 여기에 끌어다 놓으세요</p>
                       <Button onClick={() => fileInputRef.current?.click()}>컴퓨터에서 선택</Button>
                       <input 
                         type="file" 
                         className="hidden" 
                         ref={fileInputRef} 
                         multiple 
                         accept="image/*,video/*"
                         onChange={handleFileChange}
                        />
                   </div>
               )}
           </div>

           {/* Right: Caption & Details */}
           <div className="w-full md:w-[340px] flex flex-col bg-white">
               <div className="flex items-center justify-between p-4 border-b border-gray-200">
                   <button onClick={onClose} className="font-semibold text-gray-600">취소</button>
                   <h2 className="font-semibold">새 게시물 만들기</h2>
                   <button 
                     onClick={handleSubmit} 
                     className="font-semibold text-blue-500 disabled:opacity-50"
                     disabled={files.length === 0 || loading}
                   >
                       {loading ? '공유 중...' : '공유하기'}
                   </button>
               </div>
               
               <div className="p-4 flex-1">
                   {/* User Info */}
                   <div className="flex items-center mb-4 space-x-2">
                       <div className="w-8 h-8 bg-gray-200 rounded-full overflow-hidden">
                            {user?.profileImg && <img src={user.profileImg} alt="" className="w-full h-full object-cover" />}
                       </div>
                       <span className="font-semibold text-sm">{user?.userID}</span>
                   </div>
                   
                   <textarea 
                       className="w-full h-40 resize-none focus:outline-none text-sm"
                       placeholder="문구 입력..."
                       value={caption}
                       onChange={(e) => setCaption(e.target.value)}
                   />
                   
                   <div className="border-t border-gray-200 py-2">
                       <input 
                           type="text" 
                           placeholder="위치 추가" 
                           className="w-full py-2 text-sm focus:outline-none"
                           value={location}
                           onChange={(e) => setLocation(e.target.value)}
                       />
                   </div>
               </div>
           </div>
       </div>
    </div>
  );
}
