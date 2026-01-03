import { useUIStore } from '../store/uiStore';
import { clsx } from 'clsx';
import { Button } from './Button';

export default function GlobalDialog() {
  const { isOpen, type, message, closeDialog, onConfirm } = useUIStore();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-xl shadow-lg w-[400px] max-w-[90%] p-6 flex flex-col items-center animate-fade-in text-center">
        
        {/* Message */}
        <p className="text-gray-800 text-base mb-6 font-medium whitespace-pre-wrap leading-relaxed">
          {message}
        </p>

        {/* Buttons */}
        <div className="flex w-full space-x-3">
          {type === 'confirm' && (
            <Button 
                onClick={closeDialog} 
                variant="secondary"
                className="flex-1 py-3 text-sm"
            >
              취소
            </Button>
          )}
          <Button 
            onClick={() => {
                if (type === 'confirm' && onConfirm) {
                    onConfirm();
                }
                closeDialog();
            }} 
            className={clsx(
                "flex-1 py-3 text-sm font-semibold",
                type === 'confirm' ? "bg-red-500 hover:bg-red-600 text-white" : "bg-blue-500 hover:bg-blue-600 text-white"
            )}
          >
            {type === 'confirm' ? '확인' : '확인'}
          </Button>
        </div>
      </div>
    </div>
  );
}
