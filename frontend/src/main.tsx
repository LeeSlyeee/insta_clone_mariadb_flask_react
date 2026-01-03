import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// 엔트리 포인트: React 애플리케이션의 시작점
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* 메인 앱 컴포넌트 렌더링 */}
    <App />
  </StrictMode>,
)
