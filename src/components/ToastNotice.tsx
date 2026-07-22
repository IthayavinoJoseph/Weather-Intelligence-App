import React, { useEffect } from 'react';
import { AlertCircle, CheckCircle, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'error' | 'success' | 'info' | 'warning';
  message: string;
}

interface ToastNoticeProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export const ToastNotice: React.FC<ToastNoticeProps> = ({ toast, onDismiss }) => {
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        onDismiss();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [toast, onDismiss]);

  if (!toast) return null;

  const getStyle = () => {
    switch (toast.type) {
      case 'error':
        return 'bg-rose-900/90 text-rose-100 border-rose-700/80 shadow-rose-900/30';
      case 'success':
        return 'bg-emerald-900/90 text-emerald-100 border-emerald-700/80 shadow-emerald-900/30';
      case 'warning':
        return 'bg-amber-900/90 text-amber-100 border-amber-700/80 shadow-amber-900/30';
      default:
        return 'bg-sky-900/90 text-sky-100 border-sky-700/80 shadow-sky-900/30';
    }
  };

  const getIcon = () => {
    switch (toast.type) {
      case 'error':
        return <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />;
      case 'success':
        return <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />;
      default:
        return <Info className="w-5 h-5 text-sky-400 shrink-0" />;
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md animate-slide-up">
      <div
        className={`flex items-center gap-3 p-4 rounded-2xl border backdrop-blur-xl shadow-2xl ${getStyle()}`}
      >
        {getIcon()}
        <span className="text-xs sm:text-sm font-medium flex-1">{toast.message}</span>
        <button
          onClick={onDismiss}
          className="p-1 hover:bg-white/10 rounded-lg transition-colors text-slate-300"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
