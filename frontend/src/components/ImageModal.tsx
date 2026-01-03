import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

interface ImageModalProps {
  imageUrl: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function ImageModal({ imageUrl, isOpen, onClose }: ImageModalProps) {
  const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    // ESC 키로 닫기
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    // 이미지 로드하여 가로/세로 비율 확인
    const img = new Image();
    img.onload = () => {
      setImageDimensions({ width: img.width, height: img.height });
    };
    img.src = imageUrl;

    document.addEventListener('keydown', handleEscape);
    // 스크롤 방지
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose, imageUrl]);

  if (!isOpen) return null;

  // 이미지 비율에 따라 크기 결정
  const isLandscape = imageDimensions && imageDimensions.width > imageDimensions.height;
  const imageStyle = isLandscape
    ? { maxWidth: '70vw', maxHeight: '90vh' } // 가로 긴 이미지: 화면 가로의 70%
    : { maxHeight: '70vh', maxWidth: '90vw' }; // 세로 긴 이미지: 화면 세로의 70%

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
      onClick={onClose}
    >
      {/* 닫기 버튼 */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors z-10"
        aria-label="닫기"
      >
        <X size={32} />
      </button>

      {/* 이미지 */}
      <img
        src={imageUrl}
        alt="확대 보기"
        className="object-contain"
        style={imageStyle}
        onClick={(e) => e.stopPropagation()} // 이미지 클릭 시 모달이 닫히지 않도록
      />
    </div>
  );
}
