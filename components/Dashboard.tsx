
import React, { useState, useEffect, useRef } from 'react';
import { MemberData, ChatMessage } from '../types';
import { 
  Wallet, 
  CreditCard, 
  Calendar, 
  PieChart, 
  Banknote, 
  BellRing, 
  MessageSquare, 
  Send,
  Info,
  ArrowUpRight
} from 'lucide-react';
import { getFinancialAdvice } from '../services/geminiService';

interface DashboardProps {
  member: MemberData;
}

const Dashboard: React.FC<DashboardProps> = ({ member }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const formatCurrency = (val: any) => {
    const num = parseFloat(val);
    if (isNaN(num)) return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(num);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role as string,
        parts: [{ text: m.text }]
      }));
      history.push({ role: 'user', parts: [{ text: input }] });

      const reply = await getFinancialAdvice(history, member?.Nama || 'Anggota');
      setMessages(prev => [...prev, { role: 'model', text: reply }]);
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error && err.message
          ? err.message
          : 'Gagal menghubungi asisten AI.';
      setMessages(prev => [...prev, { role: 'model', text: errorMessage }]);
    } finally {
      setLoading(false);
    }
  };

  if (!member) {
    return <div className="p-20 text-center font-bold text-rose-600">Sesi error: Data anggota tidak termuat. Silakan login ulang.</div>;
  }

  const totalSaldo = member['Total Saldo'] || 0;
  const sisaPokok = member['Sisa Pokok Pinjaman'] || 0;
  const isLoanActive = sisaPokok > 0;

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8 animate-in">
      {/* Header Profile */}
      <div className="bg-emerald-900 rounded-[2.5rem] p-8 md:p-12 text-white relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full -mr-20 -mt-20 blur-3xl"></div>
        <div className="relative z-10">
          <h2 className="text-emerald-400 font-bold uppercase tracking-widest text-[10px] mb-2">Anggota KSP Al Hikmah</h2>
          <h1 className="text-4xl md:text-5xl font-black mb-6">{member.Nama || 'Tanpa Nama'}</h1>
          <div className="flex flex-wrap gap-4 text-xs font-mono">
             <div className="bg-white/10 px-4 py-2 rounded-xl border border-white/5">ID: {member['Nomor Anggota'] || '-'}</div>
             <div className="bg-white/10 px-4 py-2 rounded-xl border border-white/5">NIP: {member.NIP || '-'}</div>
          </div>
        </div>
      </div>

      {/* Stats Summary Quick View */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          icon={<Wallet className="text-emerald-600 w-6 h-6" />} 
          title="Total Simpanan" 
          value={formatCurrency(totalSaldo)} 
          color="text-emerald-600"
        />
        <StatCard 
          icon={<CreditCard className="text-rose-600 w-6 h-6" />} 
          title="Status Pinjaman" 
          value={member['Status Pinjaman'] || 'TIDAK ADA'} 
          color="text-rose-600"
        />
        <StatCard 
          icon={<Calendar className="text-blue-600 w-6 h-6" />} 
          title="Terakhir Update" 
          value={member['Terakhir Update'] || '-'} 
          color="text-blue-600"
        />
      </div>

      {/* Rincian Simpanan */}
      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
        <h3 className="font-black text-slate-800 mb-8 flex items-center gap-3 uppercase text-xs tracking-widest">
          <PieChart className="text-emerald-600 w-5 h-5" />
          RINCIAN SIMPANAN
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
              <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Simpanan Pokok</p>
              <p className="text-xl font-bold">{formatCurrency(member['Simpanan Pokok'])}</p>
           </div>
           <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
              <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Simpanan Wajib</p>
              <p className="text-xl font-bold">{formatCurrency(member['Simpanan Wajib'])}</p>
           </div>
           <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100">
              <p className="text-[10px] font-black text-emerald-600 uppercase mb-2">Simpanan Sukarela (Total)</p>
              <p className="text-xl font-bold text-emerald-700">{formatCurrency(member['Simpanan Sukarela'])}</p>
              <div className="mt-4 pt-4 border-t border-emerald-100 space-y-2">
                 <div className="flex justify-between text-[10px] font-medium text-emerald-600">
                    <span>Rencana Pegawai:</span>
                    <span>{formatCurrency(member['Tabungan Rencana Pegawai'])}</span>
                 </div>
                 <div className="flex justify-between text-[10px] font-medium text-emerald-600">
                    <span>Berjangka:</span>
                    <span>{formatCurrency(member['Simpanan Berjangka'])}</span>
                 </div>
                 <div className="flex justify-between text-[10px] font-medium text-emerald-600">
                    <span>Al Hikmah:</span>
                    <span>{formatCurrency(member['Tabungan Al Hikmah'])}</span>
                 </div>
              </div>
           </div>
        </div>
      </div>

      {/* Detail Pinjaman Lengkap */}
      {isLoanActive && (
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-black text-rose-800 flex items-center gap-3 uppercase text-xs tracking-widest">
              <Banknote className="text-rose-600 w-5 h-5" />
              RINCIAN PINJAMAN LENGKAP
            </h3>
            <span className="bg-rose-100 text-rose-600 px-3 py-1 rounded-full text-[10px] font-black uppercase">Aktif</span>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Informasi Kontrak */}
            <div className="space-y-6">
              <h4 className="text-[10px] font-black text-slate-300 uppercase tracking-widest border-b pb-2 flex items-center gap-2">
                <Info size={14} /> Data Kontrak
              </h4>
              <div className="grid grid-cols-1 gap-4">
                <InfoItem label="Plafon Pinjaman" value={formatCurrency(member['Plafon Pinjaman'])} />
                <InfoItem label="Jangka Waktu" value={`${member['Jangka Waktu'] || 0} Bulan`} />
                <InfoItem label="Tanggal Pencairan" value={member['Tanggal Pencairan'] || '-'} />
              </div>
            </div>

            {/* Status Saat Ini */}
            <div className="space-y-6">
              <h4 className="text-[10px] font-black text-slate-300 uppercase tracking-widest border-b pb-2 flex items-center gap-2">
                <PieChart size={14} /> Status Saldo
              </h4>
              <div className="grid grid-cols-1 gap-4">
                <InfoItem label="Sisa Pokok Pinjaman" value={formatCurrency(sisaPokok)} isRed />
                <InfoItem label="Jasa Simpanan /Bulan" value={formatCurrency(member['Jasa Simpanan Perbulan'])} />
                <InfoItem label="Sisa Tenor" value={`${member['Sisa Jangka Waktu Angsuran'] || 0} Bulan`} />
              </div>
            </div>

            {/* Rincian Pembayaran */}
            <div className="space-y-6 bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-200 pb-2 flex items-center gap-2">
                <ArrowUpRight size={14} /> Pembayaran Mendatang
              </h4>
              <div className="grid grid-cols-1 gap-4">
                <InfoItem label="Angsuran Pokok /Bulan" value={formatCurrency(member['Angsuran Perbulan'])} />
                <InfoItem label="Tagihan Pokok Bulan Depan" value={formatCurrency(member['Tagihan Pokok Pinjaman Bulan Berikutnya'])} />
                <InfoItem label="Tagihan Jasa Bulan Depan" value={formatCurrency(member['Tagihan Jasa Pinjaman Bulan Berikutnya'])} />
                <div className="pt-2 border-t border-slate-200">
                  <InfoItem label="Tanggal Jatuh Tempo" value={member['Tanggal Jatuh Tempo'] || '-'} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Chat AI Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-12">
        <div className="lg:col-span-1">
          <div className="bg-white p-8 rounded-[2.5rem] border-2 border-emerald-100 shadow-xl h-full flex flex-col">
            <h3 className="text-[11px] font-black text-emerald-800 uppercase tracking-widest mb-6 flex items-center gap-2">
              <BellRing className="w-4 h-4" /> INFORMASI TERBARU
            </h3>
            <div className="flex-1 bg-emerald-50/50 p-6 rounded-3xl border border-emerald-100">
              <p className="text-sm text-slate-600 leading-relaxed italic">
                "{member.Informasi || 'Selamat datang di portal KSP Al Hikmah.'}"
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-200 shadow-xl h-[550px] flex flex-col overflow-hidden">
          <div className="p-6 bg-slate-50 border-b flex items-center gap-3">
             <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-100">
                <MessageSquare className="text-white w-5 h-5" />
             </div>
             <div>
                <p className="font-black text-slate-800">Asisten Hikmah</p>
                <p className="text-[9px] font-bold text-emerald-600 uppercase tracking-tighter">AI Financial Support</p>
             </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/30 custom-scrollbar">
            {messages.length === 0 && (
              <div className="text-center py-10 opacity-30">
                <MessageSquare className="w-12 h-12 mx-auto mb-2" />
                <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Mulai obrolan dengan asisten</p>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-4 rounded-2xl text-sm ${
                  m.role === 'user' ? 'bg-emerald-600 text-white rounded-tr-none shadow-md' : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none shadow-sm'
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
            {loading && <div className="text-xs text-emerald-600 font-bold animate-pulse px-4 py-2 bg-emerald-50 rounded-full w-fit">Asisten sedang mengetik...</div>}
            <div ref={chatEndRef} />
          </div>

          <form onSubmit={handleSend} className="p-4 border-t bg-white flex gap-2">
            <input 
              className="flex-1 px-6 py-4 bg-slate-100 rounded-2xl outline-none text-sm font-semibold text-slate-700 focus:ring-4 focus:ring-emerald-500/10 focus:bg-white focus:border-emerald-500 transition-all placeholder:text-slate-400" 
              placeholder="Tanya tentang simpanan atau pinjaman Anda..."
              value={input}
              onChange={e => setInput(e.target.value)}
            />
            <button className="p-4 bg-emerald-600 text-white rounded-2xl shadow-xl shadow-emerald-100 active:scale-95 hover:bg-emerald-700 transition-all">
              <Send className="w-6 h-6" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, title, value, color }: any) => (
  <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col items-center text-center group hover:shadow-xl transition-all">
    <div className="p-3 bg-slate-50 rounded-2xl mb-4 group-hover:bg-white transition-colors">
      {icon}
    </div>
    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{title}</p>
    <p className={`text-2xl font-black ${color}`}>{value}</p>
  </div>
);

const InfoItem = ({ label, value, isRed = false }: any) => (
  <div className="space-y-1">
    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{label}</p>
    <p className={`text-base font-bold tracking-tight ${isRed ? 'text-rose-600' : 'text-slate-800'}`}>{value}</p>
  </div>
);

export default Dashboard;
