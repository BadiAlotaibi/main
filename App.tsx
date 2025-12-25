
import React, { useState, useEffect, useCallback } from 'react';
import { Locker, LockerStatus, LockerFormData, AppNotification } from './types';
import LockerCard from './components/LockerCard';
import LockerForm from './components/LockerForm';
import StatusModal from './components/StatusModal';
import NotificationToast from './components/NotificationToast';
import { getSecurityReport } from './services/geminiService';
import { announceText } from './services/ttsService';

const App: React.FC = () => {
  const [lockers, setLockers] = useState<Locker[]>(() => {
    const saved = localStorage.getItem('lockers_data');
    return saved ? JSON.parse(saved) : [];
  });
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState<{ id: string, target: LockerStatus } | null>(null);
  const [securityReport, setSecurityReport] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  useEffect(() => {
    localStorage.setItem('lockers_data', JSON.stringify(lockers));
  }, [lockers]);

  const addNotification = useCallback((message: string, type: AppNotification['type'] = 'info') => {
    const newNotif: AppNotification = {
      id: Math.random().toString(36).substr(2, 9),
      message,
      type,
      timestamp: Date.now()
    };
    setNotifications(prev => [newNotif, ...prev]);
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const handleAddLockers = (data: LockerFormData | LockerFormData[]) => {
    const itemsToAdd = Array.isArray(data) ? data : [data];
    const newEntries: Locker[] = itemsToAdd.map(item => ({
      id: Math.random().toString(36).substr(2, 9),
      ...item,
      lastStatusChange: Date.now(),
      createdAt: Date.now()
    }));

    setLockers(prev => [...prev, ...newEntries]);
    addNotification(`Successfully deployed ${itemsToAdd.length} units to the fleet`, 'success');
    if (voiceEnabled) announceText(`Bulk deployment complete.`);
    setIsFormOpen(false);
  };

  const handleStatusTransition = (userName: string) => {
    if (!updatingStatus) return;
    const { id, target } = updatingStatus;
    
    setLockers(prev => prev.map(l => {
      if (l.id === id) {
        const actionText = target === LockerStatus.LOCKED ? 'locked by' : 'released by';
        addNotification(`Locker #${l.number} ${actionText} ${userName}`, 'info');
        if (voiceEnabled) announceText(`Unit ${l.number} status verified by ${userName}.`);
        
        return {
          ...l,
          status: target,
          userName: userName,
          lastStatusChange: Date.now()
        };
      }
      return l;
    }));
    setUpdatingStatus(null);
  };

  const toggleNAStatus = (id: string, isNA: boolean) => {
    setLockers(prev => prev.map(l => {
      if (l.id === id) {
        const newStatus = isNA ? LockerStatus.NA : LockerStatus.OPEN;
        addNotification(`Locker #${l.number} is now ${isNA ? 'Under Maintenance' : 'Operational'}`, 'warning');
        if (voiceEnabled) announceText(`Unit ${l.number} maintenance state updated.`);
        return {
          ...l,
          status: newStatus,
          lastStatusChange: Date.now()
        };
      }
      return l;
    }));
  };

  const deleteLocker = (id: string) => {
    const locker = lockers.find(l => l.id === id);
    if (confirm(`Confirm decommissioning of Unit #${locker?.number}?`)) {
      setLockers(prev => prev.filter(l => l.id !== id));
      addNotification(`Unit #${locker?.number} decommissioned`, 'info');
    }
  };

  const runSecurityAudit = async () => {
    setIsAnalyzing(true);
    const report = await getSecurityReport(lockers);
    setSecurityReport(report || null);
    setIsAnalyzing(false);
    addNotification('Intelligence audit complete', 'info');
  };

  const stats = {
    total: lockers.length,
    locked: lockers.filter(l => l.status === LockerStatus.LOCKED).length,
    open: lockers.filter(l => l.status === LockerStatus.OPEN).length,
    na: lockers.filter(l => l.status === LockerStatus.NA).length,
  };

  return (
    <div className="min-h-screen pb-20 bg-[#f8fafc]">
      {/* Notifications */}
      <div className="fixed top-24 right-4 z-[100] flex flex-col items-end pointer-events-none w-full max-sm">
        <div className="pointer-events-auto">
          {notifications.map(n => (
            <NotificationToast key={n.id} notification={n} onClose={removeNotification} />
          ))}
        </div>
      </div>

      <header className="bg-white border-b sticky top-0 z-40 h-20 flex items-center">
        <div className="max-w-[1600px] mx-auto px-6 w-full flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-lg">
              <i className="fas fa-shield-alt text-xl"></i>
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 leading-tight tracking-tight uppercase">LOTO Management</h1>
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Global Safety Registry</p>
            </div>
          </div>
          
          <div className="hidden xl:flex items-center gap-4">
            <div className="flex gap-2">
              <div className="px-4 py-2 bg-red-50 text-red-600 rounded-xl border border-red-100 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                <span className="text-xs font-black uppercase">{stats.locked} Locked</span>
              </div>
              <div className="px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span className="text-xs font-black uppercase">{stats.open} Open</span>
              </div>
            </div>
            <button 
              onClick={() => setIsFormOpen(true)}
              className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-xl font-black uppercase text-xs tracking-widest transition-all active:scale-95"
            >
              <i className="fas fa-plus mr-2"></i> Deploy Units
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-6 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Fleet Control</h3>
                <button 
                  onClick={() => setVoiceEnabled(!voiceEnabled)}
                  className={`p-2 rounded-lg transition-colors ${voiceEnabled ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-300'}`}
                >
                  <i className={`fas ${voiceEnabled ? 'fa-volume-up' : 'fa-volume-mute'}`}></i>
                </button>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-4 border-b border-slate-50">
                  <span className="text-sm font-bold text-slate-600">Inventory</span>
                  <span className="text-sm font-black text-slate-900">{stats.total} Units</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-slate-600">Maintenance</span>
                  <span className="text-sm font-black text-slate-400">{stats.na} N/A</span>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-[2.5rem] p-8 text-white shadow-2xl">
              <div className="flex items-center gap-2 mb-6">
                <i className="fas fa-brain text-emerald-400"></i>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">AI Safety Analyst</span>
              </div>
              {securityReport ? (
                <div className="text-xs leading-relaxed text-slate-300 bg-white/5 p-4 rounded-2xl border border-white/5 max-h-60 overflow-y-auto font-medium">
                  {securityReport}
                </div>
              ) : (
                <p className="text-xs text-slate-400 mb-6 font-bold uppercase tracking-wider">Analyze locker patterns for potential safety breaches.</p>
              )}
              <button 
                onClick={runSecurityAudit}
                disabled={isAnalyzing || lockers.length === 0}
                className="w-full bg-emerald-500 text-white py-4 rounded-2xl font-black text-[10px] uppercase hover:bg-emerald-600 transition-colors flex items-center justify-center gap-2 mt-4"
              >
                {isAnalyzing ? <i className="fas fa-sync animate-spin"></i> : <i className="fas fa-bolt"></i>}
                {isAnalyzing ? 'Analyzing Fleet...' : 'Run Safety Scan'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-9">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">Operational Grid</h2>
                <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">Hardware Unit Registry</p>
              </div>
            </div>

            {lockers.length === 0 ? (
              <div className="text-center py-32 bg-white border-4 border-dashed border-slate-100 rounded-[3rem] shadow-sm">
                <h3 className="text-2xl font-black text-slate-300 mb-2 uppercase">LOTO Registry Empty</h3>
                <button 
                  onClick={() => setIsFormOpen(true)}
                  className="bg-slate-900 text-white px-12 py-5 rounded-2xl font-black uppercase text-sm tracking-widest shadow-2xl active:scale-95 transition-all mt-6"
                >
                  Initiate Fleet
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                {lockers.map(locker => (
                  <LockerCard 
                    key={locker.id}
                    locker={locker}
                    onInitiateChange={(id, target) => setUpdatingStatus({ id, target })}
                    onSetNA={toggleNAStatus}
                    onDelete={deleteLocker}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Modals */}
      {isFormOpen && (
        <LockerForm 
          onClose={() => setIsFormOpen(false)}
          onSubmit={handleAddLockers}
          existingNumbers={lockers.map(l => l.number)}
        />
      )}

      {updatingStatus && (
        <StatusModal 
          locker={lockers.find(l => l.id === updatingStatus.id)!}
          targetStatus={updatingStatus.target}
          onClose={() => setUpdatingStatus(null)}
          onConfirm={handleStatusTransition}
        />
      )}
    </div>
  );
};

export default App;
