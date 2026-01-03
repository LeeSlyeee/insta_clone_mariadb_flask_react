import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { Input } from '../components/Input';
import api from '../lib/axios';

// Debounce hook
// 디바운스 훅: 사용자의 입력이 멈춘 후 일정 시간(delay) 뒤에 값을 업데이트
// 검색 API 호출 과다 방지를 위해 사용
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);
  
  useEffect(() => {
    // delay 시간 후에 값을 업데이트하는 타이머 설정
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    
    // 값이 변경되거나 컴포넌트가 언마운트될 때 이전 타이머 취소 (cleanup)
    return () => {
        clearTimeout(handler);
    };
  }, [value, delay]);
  
  return debouncedValue;
}

interface UserResult {
    userKey: number;
    userID: string;
    name: string;
    profileImg: string;
}

export default function SearchPage() {
    const [query, setQuery] = useState(''); // 검색어 상태
    const debouncedQuery = useDebounce(query, 300); // 300ms 디바운스 적용된 검색어
    const [results, setResults] = useState<UserResult[]>([]); // 검색 결과 목록
    
    // 디바운스된 검색어가 변경될 때마다 API 호출
    useEffect(() => {
        if (debouncedQuery) {
            searchUsers(debouncedQuery);
        } else {
            setResults([]); // 검색어가 없으면 결과 초기화
        }
    }, [debouncedQuery]);
    
    // 사용자 검색 API 함수
    const searchUsers = async (q: string) => {
        try {
            // Note: 백엔드에서 user_bp가 /users 접두사로 등록되어 있으므로
            // 실제 호출 경로는 /users/search/users?q={검색어} 가 됩니다.
            const response = await api.get(`/users/search/users?q=${q}`); 
            setResults(response.data.users);
        } catch (error) {
            console.error(error);
        }
    };
    
    return (
        <Layout>
            <div className="p-4 max-w-2xl mx-auto">
                <h1 className="text-2xl font-bold mb-4">검색</h1>
                <div className="mb-6">
                    <Input 
                        placeholder="검색" 
                        value={query} 
                        onChange={(e) => setQuery(e.target.value)} 
                    />
                </div>
                
                <div className="space-y-4">
                    {results.map(user => (
                        <Link to={`/profile/${user.userID}`} key={user.userKey} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded">
                            <div className="w-12 h-12 rounded-full bg-gray-200 overflow-hidden">
                                {user.profileImg && <img src={user.profileImg} alt={user.userID} className="w-full h-full object-cover" />}
                            </div>
                            <div>
                                <div className="font-semibold">{user.userID}</div>
                                <div className="text-gray-500 text-sm">{user.name}</div>
                            </div>
                        </Link>
                    ))}
                    {debouncedQuery && results.length === 0 && (
                        <p className="text-gray-500 text-center">검색 결과가 없습니다.</p>
                    )}
                </div>
            </div>
        </Layout>
    );
}
