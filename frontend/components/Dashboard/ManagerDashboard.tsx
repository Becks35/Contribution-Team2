
import React, { useState, useEffect } from 'react';
import { User, Payment, PaymentStatus, UserStatus, PAYMENT_TYPES } from '../../../types';
import { api } from '../../apiService';

interface ManagerDashboardProps {
  onImpersonateClient?: (client: User) => void;
}

const ApprovalForm: React.FC<{ user: User, onProcessed: () => void }> = ({ user, onProcessed }) => {
  const [jersey, setJersey] = useState('');
  const [pass, setPass] = useState('');
  const [loading, setLoading] = useState(false);

  const handleApprove = async () => {
    if (!jersey || !pass) return alert('Please enter both a Jersey Number and Password');
    setLoading(true);
    await api.approveClient(user.id, jersey, pass);
    setLoading(false);
    onProcessed();
  };

  const handleReject = async () => {
    if (!window.confirm(`Reject and delete ${user.name}'s registration?`)) return;
    setLoading(true);
    await api.rejectClient(user.id);
    setLoading(false);
    onProcessed();
  };

  return (
    <div className="group p-8 rounded-[2rem] border border-slate-100 hover:border-indigo-200 transition-all bg-white shadow-sm hover:shadow-2xl hover:shadow-indigo-100/30">
      <div className="flex justify-between items-start mb-6">
        <div>
          <p className="text-xl font-black text-slate-800 leading-none mb-1.5">{user.name}</p>
          <p className="text-xs text-slate-400 font-medium">{user.email}</p>
        </div>
        <span className="text-[10px] font-black text-orange-600 bg-orange-50 px-3 py-1.5 rounded-xl uppercase tracking-widest">Verification Pending</span>
      </div>
      
      <div className="space-y-4 mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Assign ID</label>
            <input 
              type="text" 
              placeholder="JSY-000" 
              className="w-full px-4 py-3 text-sm bg-slate-50 rounded-2xl border-none uppercase font-black text-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all" 
              value={jersey}
              onChange={e => setJersey(e.target.value)} 
            />
          </div>
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Temp Auth</label>
            <input 
              type="text" 
              placeholder="********" 
              className="w-full px-4 py-3 text-sm bg-slate-50 rounded-2xl border-none font-black text-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all" 
              value={pass}
              onChange={e => setPass(e.target.value)} 
            />
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <button 
          disabled={loading}
          className="flex-grow bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest py-4 rounded-2xl hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all active:scale-95 disabled:opacity-50"
          onClick={handleApprove}
        >
          {loading ? 'PROCESSING...' : 'GRANT ACCESS'}
        </button>
        <button 
          disabled={loading}
          className="px-6 bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-widest py-4 rounded-2xl hover:bg-red-50 hover:text-red-500 transition-all disabled:opacity-50"
          onClick={handleReject}
        >
          REJECT
        </button>
      </div>
    </div>
  );
};

export const ManagerDashboard: React.FC<ManagerDashboardProps> = ({ onImpersonateClient }) => {
  const [data, setData] = useState<any>(null);
  const [tab, setTab] = useState<'approvals' | 'payments' | 'ledger' | 'messaging' | 'settings'>('approvals');
  const [paymentFilter, setPaymentFilter] = useState<PaymentStatus | 'ALL'>(PaymentStatus.PENDING);
  const [msgForm, setMsgForm] = useState({ msg: '', target: 'ALL' });
  const [isUpdatingSettings, setIsUpdatingSettings] = useState(false);

  const load = async () => setData(await api.getManagerDashboard());
  useEffect(() => { load(); }, []);

  const handleToggleReminders = async () => {
    setIsUpdatingSettings(true);
    const newSettings = { ...data.settings, automatedRemindersEnabled: !data.settings.automatedRemindersEnabled };
    await api.updateSettings(newSettings);
    await load();
    setIsUpdatingSettings(false);
  };

  if (!data) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-indigo-600"></div>
    </div>
  );

  const totals = PAYMENT_TYPES.reduce((acc, pt) => {
    acc[pt] = data.allPayments.filter((p: Payment) => p.type === pt && p.status === 'APPROVED').reduce((s: number, p: Payment) => s + p.amount, 0);
    return acc;
  }, {} as any);

  const grandTotal = Object.values(totals).reduce((a: any, b: any) => a + b, 0);

  const filteredPayments = data.allPayments.filter((p: Payment) => 
    paymentFilter === 'ALL' ? true : p.status === paymentFilter
  ).sort((a: Payment, b: Payment) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="space-y-12 pb-20">
      <section className="bg-slate-900 rounded-[3rem] p-12 md:p-16 text-white shadow-3xl shadow-slate-200 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-br from-indigo-500/20 to-orange-500/20 rounded-full blur-[120px] -mr-48 -mt-48 animate-pulse duration-[8s]"></div>
        
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5">
            <p className="text-indigo-400 text-xs font-black uppercase tracking-[0.4em] mb-6">Total Equity Pool</p>
            <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-6 tabular-nums">₦{grandTotal.toLocaleString()}</h1>
            <div className="flex items-center space-x-3 text-slate-400">
               <span className="flex h-3 w-3 rounded-full bg-emerald-500 animate-pulse"></span>
               <p className="text-sm font-bold uppercase tracking-widest">System Liquid and Secure</p>
            </div>
          </div>
          
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {PAYMENT_TYPES.map(pt => (
              <div key={pt} className="bg-white/5 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/10 hover:bg-white/10 transition-all group/card">
                <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-3 group-hover/card:text-indigo-400 transition-colors">{pt}</p>
                <p className="text-3xl font-black tracking-tight">₦{totals[pt].toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <nav className="flex flex-wrap gap-2 bg-white p-2.5 rounded-[2rem] w-fit shadow-lg shadow-slate-100 border border-slate-50">
        {[
          { id: 'approvals', label: 'Verifications', count: data.pendingUsers.length, color: 'bg-orange-500' },
          { id: 'payments', label: 'Transactions', count: data.pendingPayments.length, color: 'bg-indigo-500' },
          { id: 'ledger', label: 'Master Ledger', count: 0, color: '' },
          { id: 'messaging', label: 'Broadcast', count: 0, color: '' },
          { id: 'settings', label: 'Protocol', count: 0, color: '' }
        ].map(t => (
          <button 
            key={t.id} 
            onClick={() => setTab(t.id as any)} 
            className={`relative px-8 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all ${
              tab === t.id 
                ? 'bg-slate-900 text-white shadow-2xl shadow-slate-300' 
                : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'
            }`}
          >
            {t.label}
            {t.count > 0 && (
              <span className={`absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full ${t.color} text-[8px] text-white font-black shadow-lg animate-bounce`}>
                {t.count}
              </span>
            )}
          </button>
        ))}
      </nav>

      <div className="animate-in slide-in-from-bottom-4 duration-500">
        {tab === 'approvals' && (
          <div className="space-y-8">
            <h2 className="text-4xl font-black text-slate-800 tracking-tight">Identity Verification</h2>
            {data.pendingUsers.length === 0 ? (
              <div className="py-32 flex flex-col items-center justify-center bg-white rounded-[3.5rem] border-2 border-dashed border-slate-100">
                <p className="text-slate-300 font-black uppercase tracking-[0.4em] text-xs">All Profiles Verified</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {data.pendingUsers.map((u: User) => (
                  <ApprovalForm key={u.id} user={u} onProcessed={load} />
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'payments' && (
          <div className="bg-white rounded-[3.5rem] p-12 shadow-sm border border-slate-100">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-10 mb-12">
              <div>
                <h2 className="text-4xl font-black text-slate-800 tracking-tight">Transaction Desk</h2>
                <p className="text-slate-400 text-sm font-medium mt-2">Manual reconciliation of team fund submissions.</p>
              </div>
              <div className="flex bg-slate-50 p-2 rounded-2xl">
                {[
                  { label: 'Review Required', value: PaymentStatus.PENDING, color: 'text-orange-600' },
                  { label: 'Cleared', value: PaymentStatus.APPROVED, color: 'text-emerald-600' },
                  { label: 'Bounced', value: PaymentStatus.REJECTED, color: 'text-rose-600' },
                  { label: 'Full History', value: 'ALL', color: 'text-slate-800' }
                ].map(f => (
                  <button
                    key={f.value}
                    onClick={() => setPaymentFilter(f.value as any)}
                    className={`px-6 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${
                      paymentFilter === f.value 
                        ? 'bg-white shadow-xl ' + f.color
                        : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b border-slate-50">
                  <tr>
                    <th className="pb-8 px-6">Source Member</th>
                    <th className="pb-8 px-6">Tier</th>
                    <th className="pb-8 px-6">Volume</th>
                    <th className="pb-8 px-6 text-center">Artifact</th>
                    <th className="pb-8 px-6 text-center">Status</th>
                    <th className="pb-8 px-6 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredPayments.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-32 text-center text-slate-400 font-black uppercase tracking-widest text-[10px]">Registry Empty</td>
                    </tr>
                  ) : (
                    filteredPayments.map((p: Payment) => (
                      <tr key={p.id} className="group hover:bg-slate-50/80 transition-colors">
                        <td className="py-8 px-6">
                          <p className="font-black text-slate-800 text-sm">{p.clientName}</p>
                          <p className="text-[10px] text-slate-400 font-bold tracking-tight uppercase mt-1">{new Date(p.date).toLocaleDateString()}</p>
                        </td>
                        <td className="py-8 px-6">
                           <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest bg-slate-100 px-3 py-1 rounded-lg">{p.type}</span>
                        </td>
                        <td className="py-8 px-6 font-black text-slate-900 text-lg">₦{p.amount.toLocaleString()}</td>
                        <td className="py-8 px-6 text-center">
                          <a href={p.receiptUrl} target="_blank" className="text-indigo-600 hover:text-indigo-800 transition-colors group/icon">
                            <svg className="w-7 h-7 mx-auto group-hover/icon:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                          </a>
                        </td>
                        <td className="py-8 px-6 text-center">
                          <span className={`px-5 py-2 rounded-2xl text-[8px] font-black uppercase tracking-[0.2em] ${
                            p.status === PaymentStatus.APPROVED ? 'bg-emerald-50 text-emerald-600' : 
                            p.status === PaymentStatus.REJECTED ? 'bg-rose-50 text-rose-600' : 
                            'bg-orange-50 text-orange-600'
                          }`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="py-8 px-6 text-right space-x-2">
                          {p.status === PaymentStatus.PENDING ? (
                            <>
                              <button className="px-5 py-2.5 bg-indigo-600 text-white text-[9px] font-black uppercase tracking-widest rounded-xl hover:bg-indigo-700 transition-all shadow-lg active:scale-95" onClick={async () => { await api.processPayment(p.id, PaymentStatus.APPROVED); load(); }}>Clear</button>
                              <button className="px-5 py-2.5 bg-slate-900 text-white text-[9px] font-black uppercase tracking-widest rounded-xl hover:bg-rose-600 transition-all shadow-lg active:scale-95" onClick={async () => { await api.processPayment(p.id, PaymentStatus.REJECTED); load(); }}>Bypass</button>
                            </>
                          ) : (
                            <button className="px-5 py-2.5 bg-slate-100 text-slate-400 text-[9px] font-black uppercase tracking-widest rounded-xl hover:bg-slate-200 hover:text-slate-600 transition-all active:scale-95" onClick={async () => { await api.processPayment(p.id, PaymentStatus.PENDING); load(); }}>Recalibrate</button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'ledger' && (
          <div className="bg-white rounded-[3.5rem] p-12 shadow-sm border border-slate-100">
             <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-12">
               <div>
                 <h2 className="text-4xl font-black text-slate-800 tracking-tight">Financial Performance</h2>
                 <p className="text-slate-400 text-sm font-medium mt-2">Granular audit of individual client equity shares.</p>
               </div>
               <div className="bg-indigo-900 px-10 py-6 rounded-[2.5rem] text-right shadow-2xl shadow-indigo-100">
                  <p className="text-[10px] font-black text-indigo-300 uppercase tracking-[0.3em] mb-1">Authenticated Clients</p>
                  <p className="text-3xl font-black text-white">{data.activeClients.length} Members</p>
               </div>
             </div>
             <div className="overflow-x-auto rounded-[2.5rem] border border-slate-50">
                <table className="w-full text-left">
                   <thead className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                      <tr>
                        <th className="p-10">Client Identity</th>
                        {PAYMENT_TYPES.map(pt => <th key={pt} className="p-10">{pt}</th>)}
                        <th className="p-10">Total Balance</th>
                        <th className="p-10 text-right">Audit</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-50">
                      {data.activeClients.map((c: User) => {
                        const cp = data.allPayments.filter((p: Payment) => p.clientId === c.id && p.status === 'APPROVED');
                        let total = 0;
                        return (
                          <tr key={c.id} className="hover:bg-slate-50/50 transition-colors group">
                            <td className="p-10">
                              <p className="font-black text-slate-800 text-base group-hover:text-indigo-600 transition-colors">{c.name}</p>
                              <p className="text-[10px] text-indigo-500 font-black uppercase tracking-widest mt-1">{c.jerseyNumber}</p>
                            </td>
                            {PAYMENT_TYPES.map(pt => {
                              const s = cp.filter((p: Payment) => p.type === pt).reduce((a: number, b: Payment) => a + b.amount, 0);
                              total += s;
                              return <td key={pt} className="p-10 text-slate-500 font-bold text-sm">₦{s.toLocaleString()}</td>;
                            })}
                            <td className="p-10 font-black text-slate-900 text-xl tracking-tighter">₦{total.toLocaleString()}</td>
                            <td className="p-10 text-right">
                              <button 
                                onClick={() => onImpersonateClient?.(c)}
                                className="inline-flex items-center px-8 py-4 bg-slate-900 text-white rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 transition-all shadow-xl active:scale-95"
                              >
                                Review View
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                   </tbody>
                </table>
             </div>
          </div>
        )}

        {tab === 'messaging' && (
          <div className="max-w-3xl mx-auto py-16">
            <div className="text-center mb-16">
              <h2 className="text-5xl font-black text-slate-800 tracking-tight">Dispatch Terminal</h2>
              <p className="text-slate-400 text-sm font-medium mt-4">Broadcast mission-critical directives to the organization.</p>
            </div>
            <div className="bg-white p-14 rounded-[4rem] shadow-3xl shadow-slate-100 border border-slate-50">
               <div className="space-y-10">
                  <div className="space-y-3">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] ml-1">Target Distribution</label>
                    <select className="w-full px-8 py-5 rounded-3xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-500 font-bold text-slate-800 shadow-inner" value={msgForm.target} onChange={e => setMsgForm({...msgForm, target: e.target.value})}>
                       <option value="ALL">Organizational Broadcast (All Members)</option>
                       {data.activeClients.map((c: User) => <option key={c.id} value={c.id}>{c.name} • {c.jerseyNumber}</option>)}
                    </select>
                  </div>
                  <div className="space-y-3">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] ml-1">Directive Message</label>
                    <textarea rows={6} className="w-full px-8 py-6 rounded-[2.5rem] bg-slate-50 border-none focus:ring-2 focus:ring-indigo-500 resize-none font-medium text-slate-800 shadow-inner" placeholder="Enter message parameters..." value={msgForm.msg} onChange={e => setMsgForm({...msgForm, msg: e.target.value})} />
                  </div>
                  <button className="w-full bg-slate-900 text-white text-[10px] font-black uppercase tracking-[0.3em] py-8 rounded-[2rem] hover:bg-black shadow-2xl shadow-indigo-100 transition-all active:scale-[0.98]" onClick={async () => { await api.broadcast(msgForm.target, msgForm.msg); setMsgForm({...msgForm, msg: ''}); alert('Notification Dispatched'); load(); }}>
                    RELEASE NOTIFICATION
                  </button>
               </div>
            </div>
          </div>
        )}

        {tab === 'settings' && (
          <div className="max-w-3xl mx-auto py-16">
            <div className="text-center mb-16">
              <h2 className="text-5xl font-black text-slate-800 tracking-tight">Protocol Suite</h2>
              <p className="text-slate-400 text-sm font-medium mt-4">Calibrate global automation workflows and security logic.</p>
            </div>

            <div className="space-y-8">
              <div className="bg-white p-12 rounded-[3.5rem] border border-slate-100 shadow-sm flex items-center justify-between transition-all hover:shadow-2xl hover:shadow-indigo-50">
                <div className="pr-12">
                  <p className="font-black text-slate-800 text-xl mb-2">Cycle Urgency Reminders</p>
                  <p className="text-sm text-slate-400 font-medium leading-relaxed">Deploys a real-time terminal countdown (13th to 12th) across all client interfaces.</p>
                </div>
                <button 
                  onClick={handleToggleReminders}
                  disabled={isUpdatingSettings}
                  className={`relative inline-flex h-10 w-18 items-center rounded-full transition-colors focus:outline-none ${
                    data.settings.automatedRemindersEnabled ? 'bg-indigo-600' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`inline-block h-8 w-8 transform rounded-full bg-white shadow-lg transition-transform duration-300 ${
                      data.settings.automatedRemindersEnabled ? 'translate-x-9' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="p-12 rounded-[3.5rem] bg-indigo-900 text-indigo-100 flex items-start group relative overflow-hidden shadow-2xl shadow-indigo-200">
                 <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -mr-24 -mt-24 blur-3xl"></div>
                 <div className="bg-white/10 p-5 rounded-3xl mr-8">
                   <svg className="w-8 h-8 text-indigo-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                 </div>
                 <div>
                   <p className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-400 mb-3">System Architecture Note</p>
                   <p className="text-base font-medium leading-relaxed">The 12th of each month is defined as the 'Terminal Node' for contributions. Automations trigger visibility for the countdown exactly 30 days prior.</p>
                 </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
