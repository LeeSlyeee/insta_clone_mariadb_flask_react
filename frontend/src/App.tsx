import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import NotificationPage from './pages/NotificationPage';
import ProfilePage from './pages/ProfilePage';
import { useAuthStore } from './store/authStore';
import GlobalDialog from './components/GlobalDialog';

// 보호된 라우트 (Protected Route): 로그인이 필요한 페이지 접근 제어
// - 인증되지 않은 사용자가 접근하면 로그인 페이지로 리다이렉트합니다.
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore((state: any) => state.isAuthenticated);
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

// 공개 라우트 (Public Route): 로그인한 사용자가 접근하면 안 되는 페이지 (로그인, 회원가입 등)
// - 이미 로그인한 사용자는 홈으로 리다이렉트합니다.
const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore((state: any) => state.isAuthenticated);
  return isAuthenticated ? <Navigate to="/" replace /> : <>{children}</>;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/signup" element={<PublicRoute><SignupPage /></PublicRoute>} />
        
        {/* 홈 */}
        <Route path="/" element={<HomePage />} />

        {/* 서치 및 알림 (로그인 필수) */}
        <Route path="/search" element={<ProtectedRoute><SearchPage /></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute><NotificationPage /></ProtectedRoute>} />
        
        {/* 프로필 라우트: 내 프로필과 타인 프로필 구분 */}
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/profile/:id" element={<ProfilePage />} />
      </Routes>
      <GlobalDialog />
    </BrowserRouter>
  );
}

export default App;
