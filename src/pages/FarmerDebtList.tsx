import * as React from 'react';
import { useState, useEffect } from 'react';
import { 
  CreditCard, 
  Search, 
  ArrowRight, 
  PlusCircle, 
  History,
  AlertCircle,
  TrendingDown,
  TrendingUp,
  User,
  X,
  Calendar,
  ChevronRight
} from 'lucide-react';
import { Card, Button, Input } from '../components/UI';
import { Modal } from '../components/Modal';
import { dataService } from '../services/dataService';
import { Farmer, FarmerDebt, UserProfile, DebtType, CashEntryType, CashCategory, PaymentMethod } from '../types';
import { formatRupiah, cn, parseNumber } from '../lib/utils';

export default function FarmerDebtList({ user }: { user: UserProfile }) {
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [debts, setDebts] = useState<FarmerDebt[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Modal States
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [selectedFarmer, setSelectedFarmer] = useState<Farmer | null>(null);
  const [actionType, setActionType] = useState<DebtType>(DebtType.LOAN);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const loadData = async () => {
    if (user.ramId) {
      setIsLoading(true);
      const fData = await dataService.getFarmers(user.ramId);
      setFarmers(fData);
      
      const dData = await dataService.getFarmerDebts(user.ramId);
      setDebts(dData);
      
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user.ramId]);

  const getFarmerDebtTotal = (farmerId: string) => {
    return debts
      .filter(d => d.farmerId === farmerId)
      .reduce((sum, d) => {
        if (d.type === DebtType.LOAN || (d.type === DebtType.ADJUSTMENT && d.amount > 0)) return sum + d.amount;
        if (d.type === DebtType.PAYMENT || (d.type === DebtType.ADJUSTMENT && d.amount < 0)) return sum - Math.abs(d.amount);
        return sum;
      }, 0);
  };

  const filteredFarmers = farmers.filter(f => 
    f.name.toLowerCase().includes(searchTerm.toLowerCase())
  ).map(f => ({
    ...f,
    totalDebt: getFarmerDebtTotal(f.id)
  })).sort((a, b) => b.totalDebt - a.totalDebt);

  const totalAllDebt = filteredFarmers.reduce((sum, f) => sum + f.totalDebt, 0);

  const openHistory = (farmer: Farmer) => {
    setSelectedFarmer(farmer);
    setIsHistoryModalOpen(true);
  };

  const openAction = (type: DebtType, farmer?: Farmer) => {
    setActionType(type);
    setSelectedFarmer(farmer || null);
    setAmount('');
    setDescription('');
    setIsActionModalOpen(true);
  };

  const handleSaveAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !selectedFarmer || !user.ramId) return;

    setIsSaving(true);
    try {
      const numAmount = parseNumber(amount);
      
      // 1. Save Debt Record
      await dataService.saveFarmerDebt({
        ramId: user.ramId,
        farmerId: selectedFarmer.id,
        farmerNameSnapshot: selectedFarmer.name,
        type: actionType,
        amount: numAmount,
        debtDate: new Date().toISOString(),
        description: description || (actionType === DebtType.LOAN ? 'Pinjaman Baru' : 'Pelunasan Manual'),
        createdBy: user.id
      });

      // 2. If it's a LOAN, it should reduce Cashier Balance (CASH OUT)
      // If it's a PAYMENT, it should increase Cashier Balance (CASH IN)
      await dataService.saveCashEntry({
        ramId: user.ramId,
        cashierId: user.id,
        cashierNameSnapshot: user.name,
        type: actionType === DebtType.LOAN ? CashEntryType.EXPENSE : CashEntryType.CASH_IN,
        amount: numAmount,
        paymentMethod: PaymentMethod.CASH,
        category: actionType === DebtType.LOAN ? CashCategory.LAIN_LAIN : CashCategory.LAIN_LAIN,
        description: `${actionType === DebtType.LOAN ? 'Pinjaman' : 'Pelunasan'} Petani: ${selectedFarmer.name}`,
        entryDate: new Date().toISOString(),
        createdBy: user.id
      });

      await loadData();
      setIsActionModalOpen(false);
    } catch (error) {
      console.error('Error saving debt action:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const farmerDebts = selectedFarmer 
    ? debts.filter(d => d.farmerId === selectedFarmer.id)
    : [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900 italic font-serif">Manajemen Hutang Petani</h2>
          <p className="text-zinc-500">Pantau pinjaman dan riwayat cicilan mitra petani.</p>
        </div>
        <div className="bg-red-50 border border-red-100 p-4 rounded-xl flex items-center gap-4">
          <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center text-white">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-red-600 uppercase tracking-widest">Total Piutang RAM</p>
            <p className="text-xl font-black font-mono text-red-900">{formatRupiah(totalAllDebt)}</p>
          </div>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
        <input 
          type="text" 
          placeholder="Cari nama petani..." 
          className="w-full pl-10 pr-4 h-11 bg-white border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none text-sm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Farmers with Debt */}
        <div className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredFarmers.map(farmer => (
              <Card key={farmer.id} className="hover:border-zinc-900 transition-all cursor-pointer group border-zinc-200 p-0 overflow-hidden">
                <div className="p-4 flex justify-between items-start" onClick={() => openHistory(farmer)}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-zinc-100 rounded-lg flex items-center justify-center text-zinc-600 font-bold group-hover:bg-zinc-900 group-hover:text-white transition-colors">
                      {farmer.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold underline decoration-zinc-100 underline-offset-4 font-serif italic">{farmer.name}</h4>
                      <p className="text-[10px] text-zinc-500">{farmer.address || 'Tanpa Alamat'}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Sisa Hutang</p>
                    <p className={cn(
                      "font-mono font-bold text-lg",
                      farmer.totalDebt > 0 ? "text-red-600" : "text-emerald-600"
                    )}>
                      {formatRupiah(farmer.totalDebt)}
                    </p>
                  </div>
                </div>
                <div className="bg-zinc-50 px-4 py-2 border-t border-zinc-100 flex justify-between items-center">
                  <span className="text-[10px] text-zinc-400 italic">Klik untuk detail</span>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="h-7 text-[10px] font-black uppercase tracking-tighter"
                      onClick={(e) => { e.stopPropagation(); openAction(DebtType.LOAN, farmer); }}
                    >
                      Loan <TrendingUp className="w-3 h-3 ml-1 text-red-500" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="h-7 text-[10px] font-black uppercase tracking-tighter"
                      onClick={(e) => { e.stopPropagation(); openAction(DebtType.PAYMENT, farmer); }}
                    >
                      Pay <TrendingDown className="w-3 h-3 ml-1 text-emerald-500" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
            {filteredFarmers.length === 0 && !isLoading && (
              <div className="col-span-full py-12 text-center text-zinc-400 italic bg-zinc-50 rounded-2xl border border-dashed border-zinc-200">
                Data petani tidak ditemukan.
              </div>
            )}
            {isLoading && (
               [1,2,3,4].map(i => <div key={i} className="h-32 bg-zinc-100 animate-pulse rounded-2xl" />)
            )}
          </div>
        </div>

        {/* Global Debt Actions */}
        <div className="space-y-6">
          <Card title="Quick Action" className="border-zinc-200">
            <div className="space-y-3">
              <Button 
                variant="outline" 
                className="w-full justify-start text-sm h-11"
                onClick={() => openAction(DebtType.LOAN)}
              >
                <PlusCircle className="w-4 h-4 mr-2 text-zinc-400" /> Tambah Pinjaman Baru
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start text-sm h-11"
                onClick={() => openAction(DebtType.PAYMENT)}
              >
                <TrendingDown className="w-4 h-4 mr-2 text-emerald-500" /> Input Pelunasan Manual
              </Button>
              <div className="p-4 bg-zinc-50 border border-zinc-100 rounded-xl space-y-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-2">Statistik Hutang</p>
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-500 italic">Petani Berhutang</span>
                  <span className="font-bold">{filteredFarmers.filter(f => f.totalDebt > 0).length} Orang</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-500 italic">Estimasi Cair</span>
                  <span className="font-bold text-emerald-600">{formatRupiah(totalAllDebt)}</span>
                </div>
              </div>
            </div>
          </Card>

          <Card title="Alur Hutang" className="border-zinc-200">
             <div className="space-y-4">
               <div className="flex gap-3">
                 <div className="w-1 h-auto bg-zinc-900 rounded-full" />
                 <p className="text-[10px] text-zinc-500 leading-relaxed italic">
                   Hutang petani dapat dicicil setiap kali melakukan penimbangan. Kasir dapat memilih nominal cicilan yang tidak melebihi sisa hutang atau total kotor timbangan.
                 </p>
               </div>
               <div className="flex gap-3">
                 <div className="w-1 h-auto bg-red-400 rounded-full" />
                 <p className="text-[10px] text-zinc-500 leading-relaxed italic">
                   Dana pinjaman baru akan mengurangi saldo operasional kasir (cash).
                 </p>
               </div>
             </div>
          </Card>
        </div>
      </div>

      {/* Action Modal (Loan/Payment) */}
      <Modal
        isOpen={isActionModalOpen}
        onClose={() => setIsActionModalOpen(false)}
        title={actionType === DebtType.LOAN ? 'Input Pinjaman Baru' : 'Input Pelunasan Manual'}
      >
        <form onSubmit={handleSaveAction} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-zinc-700">Pilih Petani</label>
            <select 
              className="w-full h-11 bg-white border border-zinc-200 rounded-xl px-4 text-sm outline-none focus:ring-2 focus:ring-zinc-900 transition-all"
              value={selectedFarmer?.id || ''}
              onChange={(e) => setSelectedFarmer(farmers.find(f => f.id === e.target.value) || null)}
              required
            >
              <option value="">-- Pilih Petani --</option>
              {farmers.map(f => (
                <option key={f.id} value={f.id}>{f.name}</option>
              ))}
            </select>
          </div>

          <Input 
            label="Nominal (Rp)" 
            type="text" 
            placeholder="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            className="font-mono"
          />

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-zinc-700">Keterangan</label>
            <textarea 
              className="w-full min-h-[80px] bg-white border border-zinc-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-zinc-900 transition-all"
              placeholder="Contoh: Pinjaman modal pupuk, pelunasan darurat..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="pt-4 flex gap-3">
            <Button 
              type="button" 
              variant="secondary" 
              className="flex-1 rounded-xl"
              onClick={() => setIsActionModalOpen(false)}
            >
              Batal
            </Button>
            <Button 
              type="submit" 
              className={cn(
                "flex-1 rounded-xl shadow-lg",
                actionType === DebtType.LOAN ? "bg-red-600 hover:bg-red-700" : "bg-emerald-600 hover:bg-emerald-700"
              )}
              disabled={isSaving || !amount || !selectedFarmer}
            >
              {isSaving ? 'Menyimpan...' : `Simpan ${actionType === DebtType.LOAN ? 'Pinjaman' : 'Pelunasan'}`}
            </Button>
          </div>
        </form>
      </Modal>

      {/* History Modal */}
      <Modal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        title={`Riwayat Hutang: ${selectedFarmer?.name}`}
        className="max-w-2xl"
      >
        <div className="space-y-4">
          <div className="flex justify-between items-center p-4 bg-zinc-50 rounded-xl border border-zinc-100">
            <div>
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest leading-none mb-1">Status Saat Ini</p>
              <h3 className="text-2xl font-black font-mono text-zinc-900">
                {selectedFarmer && formatRupiah(getFarmerDebtTotal(selectedFarmer.id))}
              </h3>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="h-9" onClick={() => { setIsHistoryModalOpen(false); openAction(DebtType.LOAN, selectedFarmer!); }}>
                Pinjam <PlusCircle className="ml-2 w-4 h-4 text-red-500" />
              </Button>
              <Button size="sm" variant="outline" className="h-9" onClick={() => { setIsHistoryModalOpen(false); openAction(DebtType.PAYMENT, selectedFarmer!); }}>
                Bayar <TrendingDown className="ml-2 w-4 h-4 text-emerald-500" />
              </Button>
            </div>
          </div>

          <div className="overflow-hidden border border-zinc-100 rounded-xl">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 border-b border-zinc-100">
                <tr>
                  <th className="px-4 py-3 font-bold text-[10px] uppercase tracking-widest italic text-zinc-500">Tanggal</th>
                  <th className="px-4 py-3 font-bold text-[10px] uppercase tracking-widest italic text-zinc-500">Keterangan</th>
                  <th className="px-4 py-3 font-bold text-[10px] uppercase tracking-widest italic text-zinc-500 text-right">Nominal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50">
                {farmerDebts.length > 0 ? farmerDebts.map(d => (
                  <tr key={d.id} className="hover:bg-zinc-50/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex flex-col">
                        <span className="font-bold">{new Date(d.debtDate).toLocaleDateString('id-ID')}</span>
                        <span className="text-[10px] text-zinc-400 font-mono">{new Date(d.debtDate).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-zinc-600 line-clamp-1">{d.description}</p>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className={cn(
                        "font-mono font-bold",
                        (d.type === DebtType.LOAN || (d.type === DebtType.ADJUSTMENT && d.amount > 0)) ? "text-red-600" : "text-emerald-600"
                      )}>
                        {(d.type === DebtType.LOAN || (d.type === DebtType.ADJUSTMENT && d.amount > 0)) ? '+' : '-'}
                        {formatRupiah(Math.abs(d.amount))}
                      </span>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={3} className="px-4 py-8 text-center text-zinc-400 italic">Belum ada riwayat hutang.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </Modal>
    </div>
  );
}
