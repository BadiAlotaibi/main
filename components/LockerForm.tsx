
import React, { useState, useMemo } from 'react';
import { LockerFormData, LockerStatus } from '../types';
import { suggestLockerNumber } from '../services/geminiService';

interface LockerFormProps {
  onClose: () => void;
  onSubmit: (data: LockerFormData | LockerFormData[]) => void;
  existingNumbers: string[];
}

type FormMode = 'single' | 'bulk';

const LockerForm: React.FC<LockerFormProps> = ({ onClose, onSubmit, existingNumbers }) => {
  const [mode, setMode] = useState<FormMode>('single');
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [isMaintenance, setIsMaintenance] = useState(false);
  
  // Single Mode State
  const [formData, setFormData] = useState<LockerFormData>({
    number: '',
    userName: '',
    status: LockerStatus.OPEN
  });

  // Bulk Mode State
  const [bulkConfig, setBulkConfig] = useState({
    prefix: 'L-',
    start: 1,
    end: 10,
    defaultUser: 'Auto-Provision',
    status: LockerStatus.OPEN
  });

  const handleSuggest = async () => {
    setIsSuggesting(true);
    const suggestion = await suggestLockerNumber(existingNumbers);
    setFormData(prev => ({ ...prev, number: suggestion.suggestedNumber }));
    setIsSuggesting(false);
  };

  const bulkPreview = useMemo(() => {
    const count = Math.max(0, bulkConfig.end - bulkConfig.start + 1);
    if (count <= 0 || count > 100) return null;
    return {
      count,
      first: `${bulkConfig.prefix}${bulkConfig.start.toString().padStart(2, '0')}`,
      last: `${bulkConfig.prefix}${bulkConfig.end.toString().padStart(2, '0')}`
    };
  }, [bulkConfig]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalStatus = isMaintenance ? LockerStatus.NA : 
                      (mode === 'single' ? formData.status : bulkConfig.status);

    if (mode === 'single') {
      if (!formData.number) return;
      onSubmit({ ...formData, status: finalStatus });
    } else {
      const results: LockerFormData[] = [];
      for (let i = bulkConfig.start; i <= bulkConfig.end; i++) {
        results.push({
          number: `${bulkConfig.prefix}${i.toString().padStart(2, '0')}`,
          userName: bulkConfig.defaultUser,
          status: finalStatus
        });
      }
      if (results.length > 0) onSubmit(results);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
      <div className="bg-white rounded-[2.5rem] w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300">
        <div className="bg-slate-900 p-8 text-white">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-black tracking-tight uppercase">Provisioning</h2>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">LOTO Fleet Management</p>
            </div>
            <button onClick={onClose} className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors">
              <i className="fas fa-times"></i>
            </button>
          </div>

          <div className="flex p-1 bg-white/5 rounded-xl border border-white/10">
            <button 
              onClick={() => setMode('single')}
              className={`flex-1 py-2 rounded-lg text-xs font-black tracking-widest uppercase transition-all ${mode === 'single' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-white'}`}
            >
              Single
            </button>
            <button 
              onClick={() => setMode('bulk')}
              className={`flex-1 py-2 rounded-lg text-xs font-black tracking-widest uppercase transition-all ${mode === 'bulk' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-white'}`}
            >
              Bulk Add
            </button>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
          {mode === 'single' ? (
            <>
              <div className="space-y-2">
                <div className="flex justify-between items-end">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Unit Number</label>
                  <button type="button" onClick={handleSuggest} className="text-[9px] font-black text-emerald-600 uppercase">
                    <i className="fas fa-sparkles mr-1"></i> AI Suggest
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={formData.number}
                  onChange={e => setFormData({ ...formData, number: e.target.value })}
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-800"
                  placeholder="ID: ZONE-101"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Assignee</label>
                <input
                  type="text"
                  required
                  value={formData.userName}
                  onChange={e => setFormData({ ...formData, userName: e.target.value })}
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-800"
                  placeholder="Name of Technician"
                />
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Range Prefix</label>
                  <input
                    type="text"
                    value={bulkConfig.prefix}
                    onChange={e => setBulkConfig({ ...bulkConfig, prefix: e.target.value })}
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-800"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Start / End</label>
                  <div className="flex items-center gap-2">
                    <input type="number" min="1" value={bulkConfig.start} onChange={e => setBulkConfig({...bulkConfig, start: parseInt(e.target.value)})} className="w-full p-4 bg-slate-50 rounded-2xl font-bold" />
                    <input type="number" min={bulkConfig.start} value={bulkConfig.end} onChange={e => setBulkConfig({...bulkConfig, end: parseInt(e.target.value)})} className="w-full p-4 bg-slate-50 rounded-2xl font-bold" />
                  </div>
                </div>
              </div>
            </>
          )}

          <div className="space-y-4 pt-4 border-t border-slate-50">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Initial Service State</label>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={isMaintenance}
                  onChange={e => setIsMaintenance(e.target.checked)}
                  className="sr-only peer" 
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-900"></div>
                <span className="ml-3 text-[10px] font-black text-slate-900 uppercase">N/A Mode</span>
              </label>
            </div>

            {!isMaintenance && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => mode === 'single' ? setFormData({...formData, status: LockerStatus.OPEN}) : setBulkConfig({...bulkConfig, status: LockerStatus.OPEN})}
                  className={`py-3 rounded-xl border-2 font-black text-[10px] transition-all flex items-center justify-center gap-2 ${
                    (mode === 'single' ? formData.status : bulkConfig.status) === LockerStatus.OPEN ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-slate-50 text-slate-400'
                  }`}
                >
                  <i className="fas fa-lock-open"></i> OPEN
                </button>
                <button
                  type="button"
                  onClick={() => mode === 'single' ? setFormData({...formData, status: LockerStatus.LOCKED}) : setBulkConfig({...bulkConfig, status: LockerStatus.LOCKED})}
                  className={`py-3 rounded-xl border-2 font-black text-[10px] transition-all flex items-center justify-center gap-2 ${
                    (mode === 'single' ? formData.status : bulkConfig.status) === LockerStatus.LOCKED ? 'bg-red-500 text-white border-red-500' : 'bg-slate-50 text-slate-400'
                  }`}
                >
                  <i className="fas fa-lock"></i> LOCKED
                </button>
              </div>
            )}
          </div>

          <button type="submit" className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest">
            Deploy {mode === 'bulk' ? `${bulkPreview?.count} Units` : 'Unit'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LockerForm;
