
import React, { useState } from 'react';
import { Locker, LockerStatus } from '../types';

interface StatusModalProps {
  locker: Locker;
  targetStatus: LockerStatus;
  onClose: () => void;
  onConfirm: (userName: string) => void;
}

const StatusModal: React.FC<StatusModalProps> = ({ locker, targetStatus, onClose, onConfirm }) => {
  const [name, setName] = useState(locker.userName || '');
  const isLocking = targetStatus === LockerStatus.LOCKED;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) onConfirm(name.trim());
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-[2rem] w-full max-w-sm overflow-hidden shadow-2xl border border-slate-100">
        <div className={`p-8 text-center ${isLocking ? 'bg-red-50' : 'bg-emerald-50'}`}>
          <div className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center text-2xl ${isLocking ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white'}`}>
            <i className={`fas ${isLocking ? 'fa-lock' : 'fa-lock-open'}`}></i>
          </div>
          <h2 className="text-xl font-black text-slate-800 tracking-tight">
            {isLocking ? 'Authorize Lockout' : 'Authorize Release'}
          </h2>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1">
            Locker Unit {locker.number}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Technician Name</label>
            <input
              autoFocus
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-slate-900/5 outline-none font-bold text-slate-800 placeholder:text-slate-300"
              placeholder="Enter your full name"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-4 text-xs font-black text-slate-400 uppercase hover:bg-slate-50 rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`flex-[2] py-4 rounded-xl font-black text-xs uppercase text-white shadow-lg transition-all active:scale-95 ${
                isLocking ? 'bg-red-500 hover:bg-red-600 shadow-red-100' : 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-100'
              }`}
            >
              Confirm {isLocking ? 'Lockout' : 'Release'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StatusModal;
