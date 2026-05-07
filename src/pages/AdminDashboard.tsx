import { useState, useEffect } from 'react';
import { 
  Building2, 
  Users, 
  Scale, 
  BarChart3, 
  ShieldAlert,
  Edit3,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Card, Button, Input } from '../components/UI';
import { dataService } from '../services/dataService';
import { RAM, UserProfile, UserRole, RoundingMode } from '../types';
import { formatRupiah, cn } from '../lib/utils';

export default function SuperAdminDashboard({ user }: { user: UserProfile }) {
  const [ram, setRam] = useState<RAM | null>(null);
  const [stats, setStats] = useState({
    totalTransactions: 450,
    totalFarmers: 0,
    totalRevenue: 250000000,
    revisionCount: 12
  });

  useEffect(() => {
    const loadAdminData = async () => {
      if (user.ramId || user.role === UserRole.SUPER_ADMIN) {
        // Super admin might look at first RAM if multiple exist later, for now ram_001
        const profile = await dataService.getRAMProfile('ram_001');
        setRam(profile);
        
        const farmers = await dataService.getFarmers('ram_001');
        setStats(prev => ({ ...prev, totalFarmers: farmers.length }));
      }
    };
    loadAdminData();
  }, [user.ramId]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900 font-serif italic">Console Super Admin</h2>
          <p className="text-zinc-500">Overview sistem manajemen RAM HND Jaya secara keseluruhan.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-zinc-200 shadow-sm relative overflow-hidden">
          <div className="absolute right-0 top-0 p-2 opacity-5">
            <Scale className="w-20 h-20" />
          </div>
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1 italic">Total Transaksi</p>
          <h3 className="text-2xl font-black font-mono">{stats.totalTransactions}</h3>
          <p className="text-[10px] text-emerald-600 font-bold mt-2 font-serif italic">+5.2% dari bulan lalu</p>
        </Card>

        <Card className="border-zinc-200 shadow-sm">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1 italic">Jumlah Petani</p>
          <h3 className="text-2xl font-black font-mono">{stats.totalFarmers}</h3>
          <p className="text-[10px] text-zinc-500 font-bold mt-2 font-serif italic">Petani Aktif Terdaftar</p>
        </Card>

        <Card className="border-zinc-200 shadow-sm">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1 italic">Total Tonase Keluar</p>
          <h3 className="text-2xl font-black font-mono">1.250 Ton</h3>
          <p className="text-[10px] text-zinc-500 font-bold mt-2 font-serif italic">Akumulasi Seluruh Waktu</p>
        </Card>

        <Card className="border-red-100 bg-red-50/20 shadow-sm">
          <p className="text-[10px] font-bold text-red-600 uppercase tracking-widest mb-1 italic">Revisi Transaksi</p>
          <h3 className="text-2xl font-black font-mono text-red-900">{stats.revisionCount}</h3>
          <p className="text-[10px] text-red-500 font-bold mt-2 font-serif italic">Perlu Review Integritas</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card title="Konfigurasi Aktif RAM" className="border-zinc-200">
          {ram ? (
            <div className="space-y-6">
              <div className="flex items-center gap-4 p-4 bg-zinc-50 rounded-xl border border-zinc-100">
                <div className="w-16 h-16 bg-white border border-zinc-200 rounded-2xl flex items-center justify-center font-black text-2xl">
                  {ram.name.charAt(0)}
                </div>
                <div>
                  <h4 className="font-black text-xl font-serif italic underline decoration-zinc-200 decoration-4 underline-offset-4">{ram.name}</h4>
                  <p className="text-xs text-zinc-500">{ram.address}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 border border-zinc-100 rounded-lg">
                  <p className="text-[10px] uppercase font-bold text-zinc-400 mb-1">Mode Pembulatan</p>
                  <p className="text-sm font-bold font-mono">{ram.roundingMode}</p>
                </div>
                <div className="p-3 border border-zinc-100 rounded-lg">
                  <p className="text-[10px] uppercase font-bold text-zinc-400 mb-1">Status RAM</p>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                    <span className="text-sm font-bold uppercase tracking-widest">Active</span>
                  </div>
                </div>
              </div>

              <div className="p-3 border border-zinc-100 rounded-lg bg-zinc-50/50">
                <p className="text-[10px] uppercase font-bold text-zinc-400 mb-1 italic">Footer Nota</p>
                <p className="text-xs italic text-zinc-600">"{ram.notaFooterText}"</p>
              </div>

              <Button variant="outline" className="w-full h-12">
                <Edit3 className="w-4 h-4 mr-2" /> Ubah Profil RAM
              </Button>
            </div>
          ) : (
            <div className="p-10 text-center text-zinc-400 italic">Memuat profil RAM...</div>
          )}
        </Card>

        <Card title="Sistem Keamanan & Audit" className="border-zinc-200">
          <div className="space-y-4">
             <div className="flex items-center gap-3 p-3 bg-red-50 rounded-lg border border-red-100 italic font-serif">
               <ShieldAlert className="w-5 h-5 text-red-600" />
               <p className="text-xs text-red-800">Terdapat 3 revisi nota yang belum diaudit hari ini.</p>
             </div>
             
             <div className="space-y-2">
               <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Audit Log Terakhir</p>
               <div className="space-y-2">
                 {[1,2,3].map(i => (
                   <div key={i} className="flex justify-between items-center text-xs p-2 hover:bg-zinc-50 rounded transition-colors group">
                     <div className="flex items-center gap-2">
                       <span className="w-1.5 h-1.5 bg-zinc-300 rounded-full group-hover:bg-zinc-900 transition-colors" />
                       <span className="text-zinc-600">Kasir mengubah harga sawit</span>
                     </div>
                     <span className="text-[10px] text-zinc-400 italic">5 menit lalu</span>
                   </div>
                 ))}
               </div>
             </div>
             
             <Button variant="secondary" className="w-full">
               Lihat Detail Audit Log
             </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
