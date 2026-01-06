
import React, { useState } from 'react';
import { User, UserRole, UserStatus } from '../../types';
import { storageService } from '../../services/storageService';

interface RegisterProps {
  onRegisterSuccess: () => void;
  onNavigateToLogin: () => void;
}

const Register: React.FC<RegisterProps> = ({ onRegisterSuccess, onNavigateToLogin }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const users = storageService.getUsers();
    
    const newUser: User = {
      id: `u-${Date.now()}`,
      name: formData.name,
      email: formData.email,
      role: UserRole.CLIENT,
      status: UserStatus.PENDING,
      isFirstLogin: true,
      registrationDate: new Date().toISOString(),
    };

    storageService.saveUsers([...users, newUser]);
    
    setTimeout(() => {
      setIsSubmitting(false);
      setSuccess(true);
    }, 1000);
  };

  if (success) {
    return (
      <div className="max-w-md mx-auto bg-white p-12 rounded-[2.5rem] shadow-2xl text-center mt-10 animate-in zoom-in duration-500">
        <div className="bg-green-50 text-green-600 p-6 rounded-3xl w-20 h-20 flex items-center justify-center mx-auto mb-6">
          <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-2xl font-black text-slate-800">Application Sent</h2>
        <p className="text-slate-400 text-sm font-medium mt-4 mb-8 leading-relaxed">
          Your request is being processed. A manager will verify your details and issue your team credentials shortly.
        </p>
        <button
          onClick={onNavigateToLogin}
          className="bg-slate-900 text-white font-black py-4 px-10 rounded-2xl hover:bg-black transition-all text-xs tracking-widest shadow-xl active:scale-95"
        >
          BACK TO PORTAL
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-white p-10 rounded-[2.5rem] shadow-2xl shadow-indigo-100 border border-slate-50 mt-10">
      <div className="text-center mb-10">
        <div className="flex justify-center mb-6">
          <img 
            src="logo.png" 
            alt="Logo" 
            className="w-24 h-24 object-contain animate-in zoom-in duration-500"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        </div>
        <h2 className="text-3xl font-black bg-gradient-to-b from-orange-400 to-indigo-700 bg-clip-text text-transparent">
          Join the Team
        </h2>
        <p className="text-slate-400 text-sm font-medium mt-2">Account Registration Request</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Legal Name</label>
          <input
            type="text"
            required
            className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-bold text-slate-800"
            placeholder="E.G. John Doe"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Corporate Email</label>
          <input
            type="email"
            required
            className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-bold text-slate-800"
            placeholder="E.G. name@company.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-slate-900 text-white font-black py-5 rounded-2xl hover:bg-black transition-all shadow-xl shadow-slate-200 active:scale-95 text-xs tracking-[0.2em] disabled:opacity-50"
        >
          {isSubmitting ? 'PROCESSING...' : 'SUBMIT REQUEST'}
        </button>
      </form>

      <div className="mt-10 text-center">
        <p className="text-xs font-bold text-slate-400">
          Already registered?{' '}
          <button
            onClick={onNavigateToLogin}
            className="text-indigo-600 font-black hover:underline ml-1"
          >
            LOGIN HERE
          </button>
        </p>
      </div>
    </div>
  );
};

export default Register;
