
import React, { useEffect } from 'react';
import { AppNotification } from '../types';

interface NotificationToastProps {
  notification: AppNotification;
  onClose: (id: string) => void;
}

const NotificationToast: React.FC<NotificationToastProps> = ({ notification, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(notification.id);
    }, 5000);
    return () => clearTimeout(timer);
  }, [notification.id, onClose]);

  const icons = {
    success: 'fa-check-circle text-emerald-500',
    info: 'fa-info-circle text-blue-500',
    warning: 'fa-exclamation-triangle text-amber-500'
  };

  const bgColors = {
    success: 'bg-emerald-50 border-emerald-100',
    info: 'bg-blue-50 border-blue-100',
    warning: 'bg-amber-50 border-amber-100'
  };

  return (
    <div className={`flex items-start gap-3 p-4 rounded-2xl border shadow-lg mb-3 animate-in slide-in-from-right fade-in duration-300 max-w-sm w-full ${bgColors[notification.type]}`}>
      <i className={`fas ${icons[notification.type]} mt-1 text-lg`}></i>
      <div className="flex-1">
        <p className="text-sm font-semibold text-slate-800">{notification.message}</p>
        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Just now</span>
      </div>
      <button onClick={() => onClose(notification.id)} className="text-slate-400 hover:text-slate-600 transition-colors">
        <i className="fas fa-times"></i>
      </button>
    </div>
  );
};

export default NotificationToast;
