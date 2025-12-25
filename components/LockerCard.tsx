
import React from 'react';
import { Locker, LockerStatus } from '../types';
import Timer from './Timer';

interface LockerCardProps {
  locker: Locker;
  onInitiateChange: (id: string, target: LockerStatus) => void;
  onSetNA: (id: string, isNA: boolean) => void;
  onDelete: (id: string) => void;
}

const LockerCard: React.FC<LockerCardProps> = ({ locker, onInitiateChange, onSetNA, onDelete }) => {
  const isLocked = locker.status === LockerStatus.LOCKED;
  const isNA = locker.status === LockerStatus.NA;
  const isOpen = locker.status === LockerStatus.OPEN;

  const getStatusConfig = () => {
    if (isNA) {
      return {
        color: 'slate',
        bg: 'bg-slate-500',
        lightBg: 'bg-slate-100',
        text: 'text-slate-600',
        icon: 'fa-tools',
        image: 'https://images.unsplash.com/photo-1518331647614-7a1f04cd34cf?q=80&w=500&auto=format&fit=crop',
        label: 'Under Maintenance'
      };
    }
    if (isLocked) {
      return {
        color: 'red',
        bg: 'bg-red-500',
        lightBg: 'bg-red-50',
        text: 'text-red-600',
        icon: 'fa-lock',
        image: 'https://images.unsplash.com/photo-1541829070764-84a7d30dee6d?q=80&w=500&auto=format&fit=crop',
        label: 'LOCKED OUT'
      };
    }
    return {
      color: 'emerald',
      bg: 'bg-emerald-500',
      lightBg: 'bg-emerald-50',
      text: 'text-emerald-600',
      icon: 'fa-lock-open',
      image: 'https://images.unsplash.com/photo-1533227268408-a77469624bad?q=80&w=500&auto=format&fit=crop',
      label: 'SYSTEM OPEN'
    };
  };

  const config = getStatusConfig();

  return (
    <div className={`relative flex flex-col overflow-hidden group rounded-[2.5rem] shadow-sm transition-all duration-300 transform hover:-translate-y-1 hover:shadow-2xl bg-white border border-slate-100 ${isNA ? 'grayscale-[0.5] opacity-80' : ''}`}>
      {/* Visual Header */}
      <div className="relative h-40 w-full overflow-hidden">
        <div className={`absolute inset-0 z-10 transition-colors duration-500 ${config.bg} opacity-20`}></div>
        <img 
          src={config.image} 
          alt={locker.status}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        
        {/* LOTO Badge */}
        <div className="absolute top-6 right-6 z-20">
          <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest text-white shadow-xl backdrop-blur-md bg-black/30 border border-white/20`}>
            {config.label}
          </div>
        </div>

        {/* Lock Icon Circle */}
        <div className={`absolute -bottom-6 left-8 z-20 w-16 h-16 rounded-[1.5rem] bg-white flex items-center justify-center shadow-2xl transition-transform duration-500 group-hover:rotate-12`}>
           <i className={`fas ${config.icon} text-2xl ${config.text}`}></i>
        </div>
      </div>

      <div className="p-8 pt-10 space-y-6">
        <div>
          <div className="flex justify-between items-start">
            <h3 className="text-2xl font-black text-slate-900 tracking-tighter">Unit {locker.number}</h3>
            <button 
              onClick={() => onSetNA(locker.id, !isNA)}
              className={`p-2 rounded-lg text-[9px] font-black uppercase tracking-tighter transition-all ${isNA ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-400 hover:text-slate-900'}`}
            >
              <i className="fas fa-wrench mr-1"></i>
              {isNA ? 'End Service' : 'Service Mode'}
            </button>
          </div>
          
          <div className="flex items-center gap-3 mt-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${isLocked ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
              <i className="fas fa-user text-[10px]"></i>
            </div>
            <div>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest leading-none">Technician</p>
              <p className="text-sm text-slate-700 font-black">{locker.userName || "No User"}</p>
            </div>
          </div>
        </div>

        {/* Timer Bar */}
        <div className={`flex items-center justify-between p-4 rounded-2xl ${config.lightBg} border ${isLocked ? 'border-red-100' : isNA ? 'border-slate-200' : 'border-emerald-100'}`}>
          <div className="flex flex-col">
            <span className="text-[9px] uppercase text-slate-400 font-black tracking-tighter">Time Elapsed</span>
            <div className={`font-mono text-base font-bold ${config.text}`}>
              <Timer startTime={locker.lastStatusChange} />
            </div>
          </div>
          <i className={`fas fa-history text-sm ${config.text} opacity-20`}></i>
        </div>

        <div className="flex gap-2">
          {!isNA && (
            <button
              onClick={() => onInitiateChange(locker.id, isLocked ? LockerStatus.OPEN : LockerStatus.LOCKED)}
              className={`flex-1 py-4 rounded-2xl font-black text-xs uppercase transition-all flex items-center justify-center gap-2 shadow-lg active:scale-95 ${
                isOpen ? 'bg-red-500 hover:bg-red-600 text-white shadow-red-100' : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-100'
              }`}
            >
              <i className={`fas ${isOpen ? 'fa-lock' : 'fa-lock-open'}`}></i>
              {isOpen ? 'Secure Unit' : 'Release Unit'}
            </button>
          )}
          
          <button
            onClick={() => onDelete(locker.id)}
            className="px-5 py-4 bg-slate-50 hover:bg-red-50 text-slate-300 hover:text-red-500 rounded-2xl transition-all border border-slate-100"
          >
            <i className="fas fa-trash-alt text-sm"></i>
          </button>
        </div>
      </div>
    </div>
  );
};

export default LockerCard;
