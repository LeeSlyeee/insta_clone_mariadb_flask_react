import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import api from '../lib/axios';
import { useAuthStore } from '../store/authStore';

interface Notification {
    notiKey: number;
    type: string;
    targetId: number | null;
    isRead: boolean;
    createdAt: string;
    sender: {
        userID: string;
        profileImg: string;
    };
}

export default function NotificationPage() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const me = useAuthStore((state: any) => state.user); // 딥 링크 생성을 위해 현재 사용자 정보 필요
    
    useEffect(() => {
        // 알림 목록 조회 함수
        const fetchNotis = async () => {
            try {
                const response = await api.get('/notifications');
                setNotifications(response.data.notifications);
            } catch (error) {
                console.error(error);
            }
        };
        fetchNotis();
    }, []);
    
    // 알림 타입에 따른 메시지 생성 함수
    const getMessage = (type: string) => {
        switch(type) {
            case 'like': return '님이 회원님의 게시물을 좋아합니다.';
            case 'comment': return '님이 댓글을 남겼습니다.';
            case 'follow': return '님이 회원님을 팔로우하기 시작했습니다.';
            default: return '알림이 있습니다.';
        }
    };
    
    return (
        <Layout>
            <div className="p-4 max-w-2xl mx-auto">
                <h1 className="text-2xl font-bold mb-6">알림</h1>
                <div className="space-y-4">
                    {notifications.map(noti => (
                        <div key={noti.notiKey} className="flex items-center space-x-3 p-3 hover:bg-gray-50 rounded border-b border-gray-100">
                             <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden shrink-0">
                                {noti.sender.profileImg && <img src={noti.sender.profileImg} alt={noti.sender.userID} className="w-full h-full object-cover" />}
                             </div>
                             <div className="flex-1 text-sm">
                                 <span className="font-semibold mr-1">{noti.sender.userID}</span>
                                 <span>{getMessage(noti.type)}</span>
                             </div>
                             {/* 딥 링크 (Deep Link) 로직: 알림 클릭 시 해당 콘텐츠로 이동 */}
                             <Link 
                                to={noti.type === 'follow' ? `/profile/${noti.sender.userID}` : `/profile/${me?.userID}?post=${noti.targetId}`}
                                className="shrink-0"
                             >
                                 <div className="w-10 h-10 bg-gray-100 flex items-center justify-center rounded overflow-hidden text-xs text-gray-400">
                                      {noti.type === 'follow' ? (
                                           <span className="bg-blue-500 text-white px-2 py-1 rounded text-[10px] w-full text-center">Follow</span>
                                      ) : (
                                          // 게시물 썸네일 대신 텍스트 표시 (API에서 이미지 미제공 시)
                                          <span>확인</span>
                                      )}
                                 </div>
                             </Link>
                        </div>
                    ))}
                    {notifications.length === 0 && (
                        <p className="text-gray-500 text-center py-10">새로운 알림이 없습니다.</p>
                    )}
                </div>
            </div>
        </Layout>
    );
}
