import { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  Calendar,
  Users,
  Target,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { Card } from '../components/UI';
import { WeighingTransaction, UserProfile, UserRole } from '../types';
import { dataService } from '../services/dataService';
import { formatRupiah, formatKg } from '../lib/utils';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  Cell
} from 'recharts';

export default function OwnerDashboard({ user }: { user: UserProfile }) {
  const [data, setData] = useState<any[]>([]);
  const [stats, setStats] = useState({
    monthlyTonase: 125.5,
    monthlyPayment: 325000000,
    activeFarmers: 45,
    debtBalance: 12500000
  });

  useEffect(() => {
    // Generate mock graph data for owner
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'];
    const mockData = months.map(m => ({
      name: m,
      tonase: Math.random() * 50 + 100,
      payment: Math.random() * 100000000 + 200000000
    }));
    setData(mockData);
  }, []);

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900 font-serif italic text-zinc-900 underline decoration-zinc-200 underline-offset-4 decoration-4">Dashboard Pemilik RAM</h2>
          <p className="text-zinc-500 mt-1 italic">Analisa perkembangan bisnis RAM HND Jaya bulan ini.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-white border border-zinc-200 rounded-full shadow-sm text-xs font-bold text-zinc-600">
           <Calendar className="w-4 h-4 text-zinc-400" />
           {new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-zinc-200 bg-white">
           <div className="flex justify-between items-start mb-2">
             <p className="text-[10px] uppercase font-bold tracking-widest text-zinc-400 italic font-serif">Tonase Bulan Ini</p>
             <div className="p-1 px-2 bg-emerald-50 text-emerald-700 text-[8px] font-black rounded-full flex items-center gap-1 uppercase tracking-widest">
               <ArrowUpRight className="w-2.5 h-2.5" /> +12%
             </div>
           </div>
           <h3 className="text-2xl font-black font-mono tracking-tighter">{formatKg(stats.monthlyTonase)}</h3>
           <p className="text-[10px] text-zinc-500 mt-2 font-serif italic italic underline underline-offset-2 decoration-zinc-100">Target: 150 Ton</p>
        </Card>

        <Card className="border-zinc-200 bg-white">
           <div className="flex justify-between items-start mb-2">
             <p className="text-[10px] uppercase font-bold tracking-widest text-zinc-400 italic font-serif">Pembayaran Petani</p>
             <div className="p-1 px-2 bg-zinc-50 text-zinc-600 text-[8px] font-black rounded-full flex items-center gap-1 uppercase tracking-widest">
                STABIL
             </div>
           </div>
           <h3 className="text-2xl font-black font-mono tracking-tighter text-zinc-900">{formatRupiah(stats.monthlyPayment)}</h3>
           <p className="text-[10px] text-zinc-500 mt-2 font-serif italic underline underline-offset-2 decoration-zinc-100 italic">Nilai pembelian sawit</p>
        </Card>

        <Card className="border-zinc-200 bg-white">
           <div className="flex justify-between items-start mb-2">
             <p className="text-[10px] uppercase font-bold tracking-widest text-zinc-400 italic font-serif">Petani Aktif</p>
             <Users className="w-4 h-4 text-zinc-300" />
           </div>
           <h3 className="text-2xl font-black font-mono tracking-tighter">{stats.activeFarmers} Petani</h3>
           <p className="text-[10px] text-zinc-500 mt-2 font-serif italic underline underline-offset-2 decoration-zinc-100 italic">Interaksi bulan berjalan</p>
        </Card>

        <Card className="border-zinc-200 bg-red-50 text-red-900">
           <div className="flex justify-between items-start mb-2">
             <p className="text-[10px] uppercase font-bold tracking-widest text-red-600/50 italic font-serif">Total Piutang</p>
             <TrendingUp className="w-4 h-4 text-red-400" />
           </div>
           <h3 className="text-2xl font-black font-mono tracking-tighter">{formatRupiah(stats.debtBalance)}</h3>
           <p className="text-[10px] text-red-600 mt-2 font-serif italic italic underline underline-offset-2 decoration-red-100">Modal tertahan di petani</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card title="Trend Tonase 6 Bulan Terakhir" className="border-zinc-200 h-[400px]">
           <ResponsiveContainer width="100%" height="100%">
             <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
               <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E3E0" />
               <XAxis 
                 dataKey="name" 
                 axisLine={false} 
                 tickLine={false} 
                 tick={{ fontSize: 10, fontWeight: 'bold' }} 
               />
               <YAxis 
                 axisLine={false} 
                 tickLine={false} 
                 tick={{ fontSize: 10, fontWeight: 'bold' }} 
                 tickFormatter={(val: any) => `${val}kg`}
               />
               <Tooltip 
                 cursor={{ fill: 'transparent' }} 
                 contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} 
               />
               <Bar dataKey="tonase" fill="#18181B" radius={[4, 4, 0, 0]} barSize={40}>
                 {data.map((entry, index) => (
                   <Cell key={`cell-${index}`} fill={index === data.length - 1 ? '#059669' : '#18181B'} />
                 ))}
               </Bar>
             </BarChart>
           </ResponsiveContainer>
        </Card>

        <Card title="Trend Pengeluaran Pembelian" className="border-zinc-200 h-[400px]">
           <ResponsiveContainer width="100%" height="100%">
             <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
               <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E3E0" />
               <XAxis 
                 dataKey="name" 
                 axisLine={false} 
                 tickLine={false} 
                 tick={{ fontSize: 10, fontWeight: 'bold' }} 
               />
               <YAxis 
                 hide
               />
               <Tooltip 
                 contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} 
               />
               <Line 
                 type="monotone" 
                 dataKey="payment" 
                 stroke="#18181B" 
                 strokeWidth={4} 
                 dot={{ r: 4, fill: '#18181B', strokeWidth: 2, stroke: '#fff' }} 
                 activeDot={{ r: 8 }}
               />
             </LineChart>
           </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card title="Top 5 Petani Setia" className="border-zinc-200">
             <div className="space-y-4">
               {[
                 { name: 'Budi Santoso', count: 12, total: 15400 },
                 { name: 'Hj. Syarif', count: 9, total: 12100 },
                 { name: 'Pak RT Joko', count: 8, total: 9800 },
                 { name: 'Ahmad Faisal', count: 7, total: 8400 },
                 { name: 'Siti Aminah', count: 6, total: 7200 }
               ].map((f, i) => (
                 <div key={i} className="flex items-center justify-between p-3 border-b border-zinc-100 last:border-none">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-black text-zinc-300">#{i+1}</span>
                      <p className="font-bold text-zinc-900 font-serif italic">{f.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">{f.count}x Antar</p>
                      <p className="font-mono font-bold text-xs">{formatKg(f.total)}</p>
                    </div>
                 </div>
               ))}
             </div>
          </Card>
        </div>

        <div>
           <Card className="bg-zinc-100 border border-zinc-200 p-8 h-full flex flex-col items-center justify-center text-center">
              <Target className="w-16 h-16 text-zinc-300 mb-4" />
              <h4 className="text-xl font-bold font-serif italic text-zinc-600 italic">Target Performa RAM</h4>
              <p className="text-xs text-zinc-400 mt-2 px-6">
                Pantau efisiensi operasional dengan melihat perbandingan tonase masuk harian terhadap rata-rata bulanan.
              </p>
              <div className="w-full mt-8 bg-zinc-200 h-2 rounded-full overflow-hidden">
                <div className="bg-zinc-900 h-full w-[84%]" />
              </div>
              <p className="text-[10px] font-bold uppercase tracking-widest mt-2 text-zinc-500">84% dari target bulanan tercapai</p>
           </Card>
        </div>
      </div>
    </div>
  );
}
