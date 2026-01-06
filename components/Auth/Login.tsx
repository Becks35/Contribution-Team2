
import React, { useState } from 'react';
import { User, UserRole, UserStatus } from '../../types';
import { storageService } from '../../services/storageService';

interface LoginProps {
  onLoginSuccess: (user: User) => void;
  onNavigateToRegister: () => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess, onNavigateToRegister }) => {
  const [jerseyNumber, setJerseyNumber] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const users = storageService.getUsers();
    const user = users.find(u => u.jerseyNumber?.toUpperCase() === jerseyNumber.toUpperCase());

    if (!user) {
      setError('Invalid ID or User not found.');
      return;
    }

    if (user.password !== password) {
      setError('Incorrect password.');
      return;
    }

    if (user.status !== UserStatus.APPROVED) {
      setError('Registration pending manager verification.');
      return;
    }

    onLoginSuccess(user);
  };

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
          Welcome Back
        </h2>
        <p className="text-slate-400 text-sm font-medium mt-2">Executive Access Portal</p>
      </div>

      <form onSubmit={handleLogin} className="space-y-6">
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-[10px] font-black uppercase tracking-wider border border-red-100 animate-in fade-in slide-in-from-top-2">
            {error}
          </div>
        )}
        
        <div className="space-y-2">
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Jersey Number / ID</label>
          <input
            type="text"
            required
            className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-500 outline-none transition-all uppercase font-bold text-slate-800"
            placeholder="E.G. JSY-123"
            value={jerseyNumber}
            onChange={(e) => setJerseyNumber(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Secure Password</label>
          <input
            type="password"
            required
            className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-bold text-slate-800"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button
          type="submit"
          className="w-full bg-slate-900 text-white font-black py-5 rounded-2xl hover:bg-black transition-all shadow-xl shadow-slate-200 active:scale-95 text-xs tracking-[0.2em]"
        >
          AUTHENTICATE
        </button>
      </form>

      <div className="mt-10 text-center space-y-6">
        <p className="text-xs font-bold text-slate-400">
          New to the team?{' '}
          <button
            onClick={onNavigateToRegister}
            className="text-indigo-600 font-black hover:underline ml-1"
          >
            REGISTER HERE
          </button>
        </p>
        <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 flex items-center justify-between">
          <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Demo Admin</span>
          <span className="text-[10px] font-black text-indigo-700">ADMIN / admin</span>
        </div>
      </div>
    </div>
  );
};

export default Login;
