import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Scale, 
  Plus, 
  Search, 
  ChevronRight,
  Filter,
  Calendar,
  User as UserIcon,
  Download,
  X
} from 'lucide-react';
import { Card, Button, Input } from '../components/UI';
import { dataService } from '../services/dataService';
import { WeighingTransaction, UserProfile } from '../types';
import { formatRupiah, formatKg, cn } from '../lib/utils';
import * as XLSX from 'xlsx';

export default function WeighingList({ user }: { user: UserProfile }) {
  const [transactions, setTransactions] = useState<WeighingTransaction[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const loadTransactions = async () => {
      if (user.ramId) {
        const data = await dataService.getTransactions(user.ramId);
        setTransactions(data);
        setIsLoading(false);
      }
    };
    loadTransactions();
  }, [user.ramId]);

  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch = 
      tx.notaNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.farmerNameSnapshot.toLowerCase().includes(searchTerm.toLowerCase());
    
    const txDate = new Date(tx.transactionDate).toISOString().split('T')[0];
    const matchesDateStart = !dateStart || txDate >= dateStart;
    const matchesDateEnd = !dateEnd || txDate <= dateEnd;

    return matchesSearch && matchesDateStart && matchesDateEnd;
  }).sort((a, b) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime());

  const handleExport = () => {
    const exportData = filteredTransactions.map(tx => ({
      'No. Nota': tx.notaNumber,
      'Tanggal': new Date(tx.transactionDate).toLocaleDateString('id-ID'),
      'Petani': tx.farmerNameSnapshot,
      'Bruto (kg)': tx.grossWeight,
      'Tara (kg)': tx.tareWeight,
      'Potongan (kg)': tx.deductionWeight,
      'Netto (kg)': tx.netWeight,
      'Harga (Rp)': tx.palmPricePerKg,
      'Total Bayar (Rp)': tx.finalPaidAmountRounded,
      'Metode': tx.paymentMethod
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Riwayat Timbangan");
    XLSX.writeFile(wb, `Riwayat_Timbangan_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const resetFilters = () => {
    setDateStart('');
    setDateEnd('');
    setSearchTerm('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900">Riwayat Timbangan</h2>
          <p className="text-zinc-500">Daftar semua transaksi jual beli sawit di RAM.</p>
        </div>
        <Button onClick={() => navigate('/cashier/weighing/new')}>
          <Plus className="w-5 h-5 mr-2" />
          Input Timbangan Baru
        </Button>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
            <input 
              type="text" 
              placeholder="Cari nomor nota atau nama petani..." 
              className="w-full pl-10 pr-4 h-11 bg-white border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              className={cn("h-11", showFilters && "bg-zinc-100 border-zinc-900")}
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </Button>
            <Button variant="outline" className="h-11" onClick={handleExport}>
              <Download className="w-4 h-4 mr-2" />
              Ekspor
            </Button>
          </div>
        </div>

        {showFilters && (
          <Card className="p-4 border-zinc-200 bg-zinc-50 shadow-inner">
            <div className="flex flex-wrap items-end gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-500 uppercase">Dari Tanggal</label>
                <input 
                  type="date" 
                  className="block h-10 px-3 bg-white border border-zinc-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-zinc-900"
                  value={dateStart}
                  onChange={(e) => setDateStart(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-500 uppercase">Sampai Tanggal</label>
                <input 
                  type="date" 
                  className="block h-10 px-3 bg-white border border-zinc-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-zinc-900"
                  value={dateEnd}
                  onChange={(e) => setDateEnd(e.target.value)}
                />
              </div>
              <Button variant="outline" size="sm" onClick={resetFilters} className="h-10 text-xs">
                <X className="w-3.5 h-3.5 mr-1" />
                Reset
              </Button>
            </div>
          </Card>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1,2,3,4,5].map(i => (
            <div key={i} className="h-20 bg-zinc-200 animate-pulse rounded-xl" />
          ))}
        </div>
      ) : (
        <Card className="p-0 border-zinc-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 border-b border-zinc-200">
                <tr>
                  <th className="px-6 py-4 font-bold text-zinc-600 uppercase tracking-tighter text-xs italic font-serif">Nota</th>
                  <th className="px-6 py-4 font-bold text-zinc-600 uppercase tracking-tighter text-xs italic font-serif">Tanggal</th>
                  <th className="px-6 py-4 font-bold text-zinc-600 uppercase tracking-tighter text-xs italic font-serif">Petani</th>
                  <th className="px-6 py-4 font-bold text-zinc-600 uppercase tracking-tighter text-xs italic font-serif text-right">Net (kg)</th>
                  <th className="px-6 py-4 font-bold text-zinc-600 uppercase tracking-tighter text-xs italic font-serif text-right">Total Bayar</th>
                  <th className="px-6 py-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filteredTransactions.length > 0 ? filteredTransactions.map((tx) => (
                  <tr 
                    key={tx.id} 
                    className="hover:bg-zinc-50 transition-colors cursor-pointer group"
                    onClick={() => navigate(`/cashier/weighing/success?nota=${tx.notaNumber}`)}
                  >
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-mono font-bold text-zinc-900">{tx.notaNumber}</span>
                        <span className="text-[10px] text-zinc-400 uppercase tracking-widest">{tx.paymentMethod}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-zinc-500">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{new Date(tx.transactionDate).toLocaleDateString('id-ID')}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-zinc-700">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-zinc-100 rounded-full flex items-center justify-center text-[10px] font-bold text-zinc-500">
                          {tx.farmerNameSnapshot.charAt(0)}
                        </div>
                        {tx.farmerNameSnapshot}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right font-mono font-bold text-emerald-700">
                      {formatKg(tx.netWeight)}
                    </td>
                    <td className="px-6 py-4 text-right font-mono font-black text-zinc-900">
                      {formatRupiah(tx.finalPaidAmountRounded)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <ChevronRight className="w-4 h-4 text-zinc-300 group-hover:text-zinc-900 transition-colors inline" />
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-zinc-400 italic">
                      Tidak ada data timbangan ditemukan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
