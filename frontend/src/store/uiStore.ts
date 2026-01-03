import { create } from 'zustand';

interface DialogState {
  isOpen: boolean;
  type: 'alert' | 'confirm';
  message: string;
  onConfirm?: () => void;
  openDialog: (params: { type: 'alert' | 'confirm'; message: string; onConfirm?: () => void }) => void;
  closeDialog: () => void;
}

export const useUIStore = create<DialogState>((set) => ({
  isOpen: false,
  type: 'alert',
  message: '',
  onConfirm: undefined,
  openDialog: ({ type, message, onConfirm }) => set({ isOpen: true, type, message, onConfirm }),
  closeDialog: () => set({ isOpen: false, message: '', onConfirm: undefined }),
}));
