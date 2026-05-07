import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Scale, 
  Users, 
  ArrowUpRight, 
  ArrowDownRight, 
  Wallet, 
  TrendingUp,
  Plus,
  History,
  AlertCircle
} from 'lucide-react';
import { Card, Button } from '../components/UI';
import { dataService } from '../services/dataService';
import { formatRupiah, formatKg } from '../lib/utils';
import { UserProfile, PalmPrice, WeighingTransaction } from '../types';

export default function CashierDashboard({ user }: { user: UserProfile }) {
  const [activePrice, setActivePrice] = useState<PalmPrice | null>(null);
  const [todayTransactions, setTodayTransactions] = useState<WeighingTransaction[]>([]);
  const [stats, setStats] = useState({
    totalWeight: 0,
    totalPayment: 0,
    cashBalance: 10000000, // Mock initial
  });
  const navigate = useNavigate();

  useEffect(() => {
    const loadDashboardData = async () => {
      if (user.ramId) {
        const price = await dataService.getLatestPrice(user.ramId);
        setActivePrice(price);
        
        const txs = await dataService.getTransactions(user.ramId);
        // Filter for today
        const today = new Date().toDateString();
        const todayTxs = txs.filter(tx => new Date(tx.transactionDate).toDateString() === today);
        setTodayTransactions(todayTxs);

        const totalWeight = todayTxs.reduce((sum, tx) => sum + tx.netWeight, 0);
        const totalPayment = todayTxs.reduce((sum, tx) => sum + tx.finalPaidAmountRounded, 0);
        
        setStats(prev => ({
          ...prev,
          totalWeight,
          totalPayment
        }));
      }
    };

    loadDashboardData();
  }, [user.ramId]);

  return (
    <div className="space-y-8">
      {/* Welcome & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900 italic">Selamat datang, {user.name}</h2>
          <p className="text-zinc-500">Berikut ringkasan operasional RAM hari ini.</p>
        </div>
        <div className="flex gap-3">
          <Button 
            className="rounded-full shadow-lg h-12"
            onClick={() => navigate('/cashier/weighing/new')}
          >
            <Plus className="w-5 h-5 mr-2" />
            Timbangan Baru
          </Button>
          <Button 
            variant="outline" 
            className="rounded-full h-12"
            onClick={() => navigate('/cashier/farmers/new')}
          >
            <Users className="w-5 h-5 mr-2" />
            Petani Baru
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-zinc-900 border-none shadow-xl shadow-zinc-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-emerald-400 text-xs font-bold uppercase tracking-widest mb-1">Harga Aktif</p>
              <h3 className="text-white text-2xl font-bold font-mono">
                {activePrice ? formatRupiah(activePrice.pricePerKg) : '---'}
              </h3>
            </div>
            <TrendingUp className="text-emerald-400 w-6 h-6" />
          </div>
          <p className="text-zinc-400 text-xs mt-4">Per kg sawit hari ini</p>
        </Card>

        <Card className="border-zinc-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-1">Total Tonase</p>
              <h3 className="text-zinc-900 text-2xl font-bold font-mono">{formatKg(stats.totalWeight)}</h3>
            </div>
            <Scale className="text-zinc-400 w-6 h-6" />
          </div>
          <div className="flex items-center gap-1 mt-4 text-xs">
            <span className="text-zinc-500">Hari ini:</span>
            <span className="font-bold">{todayTransactions.length} Transaksi</span>
          </div>
        </Card>

        <Card className="border-zinc-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-1">Total Bayar</p>
              <h3 className="text-zinc-900 text-2xl font-bold font-mono">{formatRupiah(stats.totalPayment)}</h3>
            </div>
            <ArrowDownRight className="text-red-500 w-6 h-6" />
          </div>
          <p className="text-zinc-400 text-xs mt-4 italic font-serif">Arus keluar harian</p>
        </Card>

        <Card className="border-zinc-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-1">Saldo Kasir</p>
              <h3 className="text-zinc-900 text-2xl font-bold font-mono">{formatRupiah(stats.cashBalance)}</h3>
            </div>
            <Wallet className="text-zinc-400 w-6 h-6" />
          </div>
          <div className="flex items-center gap-1 mt-4 text-xs">
            <span className="text-zinc-500">Status:</span>
            <span className="text-emerald-600 font-bold">Lancar</span>
          </div>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <History className="w-5 h-5 text-zinc-400" />
              Transaksi Terakhir
            </h3>
            <Button variant="outline" size="sm" onClick={() => navigate('/cashier/reports')}>
              Lihat Semua
            </Button>
          </div>
          
          <Card className="p-0 border-zinc-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-50 border-b border-zinc-200">
                  <tr>
                    <th className="px-6 py-4 font-bold text-zinc-600 uppercase tracking-tighter text-xs italic font-serif">Nomor Nota</th>
                    <th className="px-6 py-4 font-bold text-zinc-600 uppercase tracking-tighter text-xs italic font-serif">Petani</th>
                    <th className="px-6 py-4 font-bold text-zinc-600 uppercase tracking-tighter text-xs italic font-serif">Berat Bersih</th>
                    <th className="px-6 py-4 font-bold text-zinc-600 uppercase tracking-tighter text-xs italic font-serif">Total Bayar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {todayTransactions.length > 0 ? todayTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-zinc-50 transition-colors cursor-pointer" onClick={() => navigate(`/cashier/weighing/success?nota=${tx.notaNumber}`)}>
                      <td className="px-6 py-4 font-mono font-medium text-zinc-900">{tx.notaNumber}</td>
                      <td className="px-6 py-4">{tx.farmerNameSnapshot}</td>
                      <td className="px-6 py-4 font-mono">{formatKg(tx.netWeight)}</td>
                      <td className="px-6 py-4 font-bold font-mono">{formatRupiah(tx.finalPaidAmountRounded)}</td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={4} className="px-6 py-8 text-center text-zinc-400 italic">Belum ada transaksi hari ini.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-zinc-400" />
            Hutang Perlu Perhatian
          </h3>
          <Card className="border-zinc-200">
            <div className="space-y-4">
              {/* This would be populated from dataService.getFarmersWithDebt() */}
              <div className="flex justify-between items-center pb-3 border-b border-zinc-100 last:border-none">
                <div>
                  <p className="font-bold text-zinc-900 italic font-serif">Budi</p>
                  <p className="text-xs text-zinc-500">Sisa Hutang</p>
                </div>
                <p className="font-mono font-bold text-red-600">{formatRupiah(500000)}</p>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-zinc-100 last:border-none">
                <div>
                  <p className="font-bold text-zinc-900 italic font-serif">Ahmad</p>
                  <p className="text-xs text-zinc-500">Sisa Hutang</p>
                </div>
                <p className="font-mono font-bold text-red-600">{formatRupiah(300000)}</p>
              </div>
              <Button variant="secondary" className="w-full text-xs" onClick={() => navigate('/cashier/debts')}>
                Kelola Semua Hutang
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

// Simple AlertCircle mock for visualization if not imported correctly
