
import React, { useState } from 'react';
import { ShieldCheck, Lock, User, Eye, EyeOff, Loader2, AlertTriangle, ArrowRight, Database } from 'lucide-react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import { AuthState } from './types';
import { validateLogin } from './services/sheetService';

const App: React.FC = () => {
  const [auth, setAuth] = useState<AuthState>({
    isLoggedIn: false,
    member: null,
    loading: false,
    error: null
  });

  const [form, setForm] = useState({ membershipNumber: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuth(prev => ({ ...prev, loading: true, error: null }));

    try {
      const member = await validateLogin(form.membershipNumber, form.password);

      if (member) {
        setAuth({
          isLoggedIn: true,
          member: member,
          loading: false,
          error: null
        });
      } else {
        setAuth(prev => ({ 
          ...prev, 
          loading: false, 
          error: 'Nomor Anggota atau Password salah. Pastikan data sesuai dengan data di pusat.' 
        }));
      }
    } catch (err: any) {
      setAuth(prev => ({ 
        ...prev, 
        loading: false, 
        error: err.message || 'Terjadi kesalahan sistem saat menghubungi database.' 
      }));
    }
  };

  if (auth.isLoggedIn && auth.member) {
    return (
      <Layout user={auth.member.Nama} onLogout={() => setAuth({ ...auth, isLoggedIn: false })}>
        <Dashboard member={auth.member} />
      </Layout>
    );
  }

  return (
    <Layout user={null} onLogout={() => {}}>
      <div className="min-h-[calc(100vh-100px)] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500">
          <div className="bg-emerald-600 p-10 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none transform -rotate-12">
              <ShieldCheck size={200} />
            </div>
            <div className="relative z-10">
              <div className="inline-flex bg-white/20 p-4 rounded-3xl mb-4 backdrop-blur-xl border border-white/30 shadow-inner">
                <ShieldCheck className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-3xl font-black text-white tracking-tight">Portal Digital</h2>
              <p className="text-emerald-100 text-sm font-medium mt-1 uppercase tracking-widest">KSP Al Hikmah</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="p-8 md:p-10 space-y-6">
            <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl flex items-start gap-3">
              <Database className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider mb-1">Database Real-time</p>
                <p className="text-xs text-emerald-700 leading-relaxed">
                  Data diambil langsung dari Google Sheets pusat. Silakan masuk menggunakan akun resmi Anda.
                </p>
              </div>
            </div>

            {auth.error && (
              <div className="bg-rose-50 text-rose-600 p-4 rounded-2xl text-xs font-bold border border-rose-100 flex gap-3 animate-in slide-in-from-top-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {auth.error}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Nomor Anggota</label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-emerald-500 transition-colors" />
                <input
                  type="text"
                  required
                  value={form.membershipNumber}
                  onChange={e => setForm({...form, membershipNumber: e.target.value})}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 focus:bg-white outline-none transition-all font-semibold text-slate-700 placeholder:text-slate-300"
                  placeholder="Masukkan Nomor Anggota"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Password</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-emerald-500 transition-colors" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={form.password}
                  onChange={e => setForm({...form, password: e.target.value})}
                  className="w-full pl-12 pr-12 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 focus:bg-white outline-none transition-all font-semibold text-slate-700 placeholder:text-slate-300"
                  placeholder="Masukkan password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-emerald-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={auth.loading}
              className="group w-full py-5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white font-black rounded-2xl shadow-xl shadow-emerald-200 transition-all flex items-center justify-center gap-3 active:scale-95"
            >
              {auth.loading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>
                  MASUK PORTAL
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>
          
          <div className="p-6 bg-slate-50 border-t border-slate-100 text-center">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-loose">
              Lupa password? Hubungi Admin Kantor KSP Al Hikmah <br/>
              untuk reset akses Anda.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default App;
