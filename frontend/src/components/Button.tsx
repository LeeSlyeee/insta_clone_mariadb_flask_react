import React, { type ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  fullWidth?: boolean;
}

// 재사용 가능한 버튼 컴포넌트
export const Button: React.FC<ButtonProps> = ({ 
  children, 
  className, 
  variant = 'primary', // 기본값: primary 스타일
  fullWidth = false,
  ...props 
}) => {
  // 기본 스타일 정의
  const baseStyles = "py-2 px-4 rounded font-semibold text-sm transition-colors focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed";
  
  // 변형(Variant)별 스타일 정의
  const variants = {
    primary: "bg-blue-500 text-white hover:bg-blue-600 active:bg-blue-700",
    secondary: "bg-gray-200 text-gray-800 hover:bg-gray-300",
    ghost: "bg-transparent text-blue-500 hover:text-blue-700"
  };

  return (
    <button 
      className={twMerge(
        // 스타일 조건부 병합
        clsx(baseStyles, variants[variant], fullWidth && "w-full", className)
      )} 
      {...props}
    >
      {children}
    </button>
  );
};
