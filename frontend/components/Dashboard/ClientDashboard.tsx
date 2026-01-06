
import React, { useState, useEffect } from 'react';
import { User, Payment, PaymentType, PaymentStatus, Notification, PAYMENT_TYPES } from '../../../types';
import { api } from '../../apiService';
import { CountdownTimer } from './CountdownTimer';

interface ClientDashboardProps {
  user: User;
  isManagerPreview?: boolean;
  onBackToManager?: () => void;
}

export const ClientDashboard: React.FC<ClientDashboardProps> = ({ 
  user, 
  isManagerPreview = false, 
  onBackToManager 
}) => {
  const [data, setData] = useState<{ payments: Payment[], notifications: Notification[], settings?: any }>({ payments: [], notifications: [] });
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<PaymentType>(PaymentType.CONTRIBUTION);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [historyFilter, setHistoryFilter] = useState<PaymentStatus | 'ALL'>('ALL');

  const loadData = async () => {
    const res = await api.getClientDashboard(user.id);
    setData(res);
  };

  useEffect(() => { loadData(); }, [user.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isManagerPreview) return;
    if (!amount || !file) return;
    setLoading(true);
    
    const reader = new FileReader();
    reader.onloadend = async () => {
      await api.submitPayment({
        clientId: user.id,
        clientName: user.name,
        amount: parseFloat(amount),
        type,
        receiptUrl: reader.result as string
      });
      setAmount('');
      setFile(null);
      setLoading(false);
      loadData();
    };
    reader.readAsDataURL(file);
  };

  const totals = PAYMENT_TYPES.reduce((acc, pt) => {
    acc[pt] = data.payments
      .filter(p => p.type === pt && p.status === PaymentStatus.APPROVED)
      .reduce((sum, p) => sum + p.amount, 0);
    return acc;
  }, {} as Record<string, number>);

  const grandTotal = Object.values(totals).reduce((a, b) => a + b, 0);

  const filteredHistory = data.payments
    .filter(p => historyFilter === 'ALL' || p.status === historyFilter)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const remindersEnabled = data.settings?.automatedRemindersEnabled ?? true;

  return (
    <div className="space-y-16 animate-in fade-in duration-1000 pb-32">
      {isManagerPreview && (
        <div className="bg-slate-900 border-l-[12px] border-orange-500 p-10 rounded-[2.5rem] flex flex-col md:flex-row justify-between items-center shadow-3xl sticky top-24 z-40 animate-in slide-in-from-top-6 duration-700">
          <div className="flex items-center mb-6 md:mb-0">
            <div className="w-16 h-16 bg-white/5 rounded-3xl flex items-center justify-center mr-8 text-orange-400">
              <svg className="w-9 h-9" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
            </div>
            <div>
              <p className="text-orange-400 font-black text-[10px] uppercase tracking-[0.5em] mb-1">AUDIT MODE ACTIVE</p>
              <p className="text-white text-base font-medium">Inspecting portfolio for <span className="font-black text-indigo-400">{user.name}</span></p>
            </div>
          </div>
          <button 
            onClick={onBackToManager}
            className="bg-white text-slate-900 text-[10px] font-black uppercase tracking-[0.2em] px-10 py-5 rounded-2xl hover:bg-slate-100 transition-all shadow-2xl active:scale-95"
          >
            TERMINATE REVIEW
          </button>
        </div>
      )}

      {remindersEnabled && <CountdownTimer />}

      <header className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-10">
        <div>
          <h1 className="text-6xl font-black text-slate-900 tracking-tighter">Hello, {user.name.split(' ')[0]}</h1>
          <p className="text-slate-400 font-black uppercase tracking-[0.3em] text-[10px] mt-4">Corporate Identifier: <span className="text-indigo-600">{user.jerseyNumber}</span></p>
        </div>
        <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm flex items-center group transition-all hover:shadow-2xl hover:shadow-indigo-50">
          <div className="mr-10 pr-10 border-r border-slate-50">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Verified Equity</p>
            <p className="text-5xl font-black text-slate-900 tabular-nums tracking-tighter">₦{grandTotal.toLocaleString()}</p>
          </div>
          <div className="w-16 h-16 bg-indigo-50 rounded-3xl flex items-center justify-center text-indigo-600 group-hover:rotate-6 transition-transform">
             <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {PAYMENT_TYPES.map(pt => (
          <div key={pt} className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-50 transition-all hover:-translate-y-3 hover:shadow-2xl hover:shadow-slate-200/50 group/tile">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 group-hover/tile:text-indigo-600 transition-colors">{pt}</p>
            <p className="text-4xl font-black text-slate-800 tracking-tight">₦{totals[pt].toLocaleString()}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <section className="lg:col-span-4">
          <div className={`bg-white p-12 rounded-[3.5rem] shadow-3xl shadow-slate-100 border border-slate-50 sticky top-32 ${isManagerPreview ? 'opacity-40 pointer-events-none' : ''}`}>
            <h2 className="text-2xl font-black text-slate-800 mb-10 flex items-center">
              <span className="w-14 h-14 bg-slate-900 text-white rounded-[1.5rem] flex items-center justify-center mr-5 shadow-2xl">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" /></svg>
              </span>
              Asset Transfer
            </h2>
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="space-y-3">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Transfer Volume (₦)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  required 
                  className="w-full px-8 py-5 rounded-3xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-500 transition-all font-black text-slate-900 text-2xl shadow-inner" 
                  value={amount} 
                  onChange={e => setAmount(e.target.value)} 
                />
              </div>
              <div className="space-y-3">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Account Tier</label>
                <select 
                  className="w-full px-8 py-5 rounded-3xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-500 transition-all font-bold text-slate-800 shadow-inner" 
                  value={type} 
                  onChange={e => setType(e.target.value as PaymentType)}
                >
                  {PAYMENT_TYPES.map(pt => <option key={pt} value={pt}>{pt}</option>)}
                </select>
              </div>
              <div className="space-y-3">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Artifact Submission</label>
                <div className="relative group/upload">
                  <input 
                    type="file" 
                    required 
                    className="w-full text-[9px] text-slate-400 file:mr-6 file:py-4 file:px-8 file:rounded-2xl file:border-0 file:bg-slate-900 file:text-white file:text-[9px] file:font-black file:uppercase file:tracking-[0.2em] hover:file:bg-black transition-all cursor-pointer" 
                    onChange={e => setFile(e.target.files?.[0] || null)} 
                  />
                </div>
              </div>
              <button 
                disabled={loading} 
                className="w-full bg-indigo-600 text-white text-[10px] font-black uppercase tracking-[0.3em] py-7 rounded-[2.5rem] hover:bg-indigo-700 shadow-2xl shadow-indigo-100 transition-all active:scale-[0.98] disabled:opacity-50"
              >
                {loading ? 'UPLOADING...' : 'SUBMIT ARTIFACT'}
              </button>
            </form>
          </div>
        </section>

        <section className="lg:col-span-8 space-y-12">
          <div className="bg-slate-900 rounded-[4rem] p-12 text-white shadow-3xl shadow-slate-200 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-600/30 rounded-full blur-[100px] -mr-40 -mt-40 transition-all group-hover:bg-indigo-600/40"></div>
            <h3 className="text-2xl font-black mb-10 flex items-center relative z-10 tracking-tight">
              <svg className="w-8 h-8 mr-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
              Organizational Updates
            </h3>
            <div className="space-y-6 relative z-10 max-h-[400px] overflow-y-auto pr-6 custom-scrollbar">
              {data.notifications.length === 0 ? (
                <div className="py-20 flex flex-col items-center justify-center border border-white/5 rounded-[3rem] bg-white/5">
                  <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em]">No Directives Available</p>
                </div>
              ) : (
                data.notifications.map(n => (
                  <div key={n.id} className="bg-white/5 p-8 rounded-[2.5rem] border border-white/5 backdrop-blur-md transition-all hover:bg-white/10">
                    <p className="text-base font-medium leading-relaxed">{n.message}</p>
                    <div className="flex items-center mt-6 pt-6 border-t border-white/5">
                      <span className="text-[9px] text-indigo-400 font-black uppercase tracking-[0.3em]">{new Date(n.date).toLocaleString([], { dateStyle: 'long', timeStyle: 'short' })}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white rounded-[4rem] shadow-sm border border-slate-50 overflow-hidden">
             <div className="px-12 py-12 border-b border-slate-50 flex flex-col xl:flex-row xl:items-center justify-between gap-8">
                <div>
                  <h3 className="text-4xl font-black text-slate-800 tracking-tight">Financial Ledger</h3>
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em] mt-2">Audit history of your equity submissions</p>
                </div>
                
                <div className="flex bg-slate-50 p-2 rounded-2xl">
                  {['ALL', PaymentStatus.PENDING, PaymentStatus.APPROVED, PaymentStatus.REJECTED].map((status) => (
                    <button
                      key={status}
                      onClick={() => setHistoryFilter(status as any)}
                      className={`px-6 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${
                        historyFilter === status 
                          ? 'bg-white text-indigo-600 shadow-2xl' 
                          : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      {status === 'ALL' ? 'Everything' : status}
                    </button>
                  ))}
                </div>
             </div>

             <div className="overflow-x-auto">
               <table className="w-full text-left">
                 <thead className="bg-slate-50/30 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                   <tr>
                     <th className="px-12 py-8">Cycle Point</th>
                     <th className="px-12 py-8">Tier</th>
                     <th className="px-12 py-8">Volume</th>
                     <th className="px-12 py-8">Verification</th>
                     <th className="px-12 py-8 text-right">Receipt</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-50">
                   {filteredHistory.length === 0 ? (
                     <tr>
                       <td colSpan={5} className="py-40 text-center text-slate-400 font-black uppercase tracking-widest text-[10px]">No Artifacts Recorded</td>
                     </tr>
                   ) : (
                     filteredHistory.map(p => (
                       <tr key={p.id} className="hover:bg-slate-50/40 transition-colors group">
                         <td className="px-12 py-8">
                            <p className="font-black text-slate-800 text-base">{new Date(p.date).toLocaleDateString()}</p>
                            <p className="text-[10px] text-slate-400 font-black tracking-widest uppercase mt-1">{new Date(p.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                         </td>
                         <td className="px-12 py-8">
                            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest bg-slate-50 px-3 py-1 rounded-lg">{p.type}</span>
                         </td>
                         <td className="px-12 py-8">
                            <p className="text-xl font-black text-slate-900 tabular-nums">₦{p.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                         </td>
                         <td className="px-12 py-8">
                            <span className={`px-5 py-2.5 rounded-2xl text-[8px] font-black uppercase tracking-[0.2em] ${
                              p.status === PaymentStatus.APPROVED ? 'bg-emerald-50 text-emerald-600' : 
                              p.status === PaymentStatus.PENDING ? 'bg-orange-50 text-orange-600' : 
                              'bg-rose-50 text-rose-600'
                            }`}>
                              {p.status}
                            </span>
                         </td>
                         <td className="px-12 py-8 text-right">
                            <a 
                              href={p.receiptUrl} 
                              target="_blank" 
                              rel="noreferrer" 
                              className="inline-flex items-center px-8 py-4 bg-slate-900 text-white text-[9px] font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-indigo-600 transition-all shadow-xl active:scale-95"
                            >
                              VERIFY
                            </a>
                         </td>
                       </tr>
                     ))
                   )}
                 </tbody>
               </table>
             </div>
          </div>
        </section>
      </div>
    </div>
  );
};
