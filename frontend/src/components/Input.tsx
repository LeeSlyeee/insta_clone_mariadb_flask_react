import { type InputHTMLAttributes, forwardRef } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

// 재사용 가능한 입력 필드 컴포넌트
// forwardRef를 사용하여 부모 컴포넌트에서 ref 접근 가능하게 함
export const Input = forwardRef<HTMLInputElement, InputProps>(({ className, error, ...props }, ref) => {
  return (
    <div className="w-full">
      <input
        ref={ref}
        className={twMerge(
          // clsx와 tailwind-merge를 사용하여 클래스 병합 (기본 스타일 + 사용자 정의 스타일)
          clsx(
            "w-full px-2 py-2 border rounded bg-gray-50 border-gray-300 text-gray-900 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300",
            error && "border-red-500 focus:ring-red-500", // 에러 발생 시 붉은 테두리
            className
          )
        )}
        {...props}
      />
      {/* 에러 메시지 표시 */}
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
});

Input.displayName = 'Input';
