import * as React from 'react';
import { useState, useEffect } from 'react';
import { 
  Wallet, 
  ArrowUpRight, 
  ArrowDownRight, 
  Plus, 
  Minus,
  Search,
  Filter,
  CreditCard,
  Banknote,
  MoreVertical,
  History,
  AlertCircle,
  X,
  Check
} from 'lucide-react';
import { Card, Button, Input } from '../components/UI';
import { Modal } from '../components/Modal';
import { CashierCashEntry, UserProfile, CashEntryType, CashCategory, PaymentMethod } from '../types';
import { formatRupiah, cn, parseNumber } from '../lib/utils';
import { dataService } from '../services/dataService';

export default function CashierCashFlow({ user }: { user: UserProfile }) {
  const [entries, setEntries] = useState<CashierCashEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>('all');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<CashEntryType>(CashEntryType.CASH_IN);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<CashCategory>(CashCategory.MODAL_KASIR);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const [isSaving, setIsSaving] = useState(false);

  const loadCashData = async () => {
    if (user.ramId) {
      setIsLoading(true);
      const data = await dataService.getCashEntries(user.ramId);
      setEntries(data);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCashData();
  }, [user.ramId]);

  const openModal = (type: CashEntryType) => {
    setModalType(type);
    setAmount('');
    setDescription('');
    setCategory(type === CashEntryType.CASH_IN ? CashCategory.MODAL_KASIR : CashCategory.ADMIN_BANK);
    setPaymentMethod(PaymentMethod.CASH);
    setIsModalOpen(true);
  };

  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !user.ramId) return;

    setIsSaving(true);
    try {
      await dataService.saveCashEntry({
        ramId: user.ramId,
        cashierId: user.id,
        cashierNameSnapshot: user.name,
        type: modalType,
        amount: parseNumber(amount),
        paymentMethod,
        category,
        description,
        entryDate: new Date().toISOString(),
        createdBy: user.id
      });
      
      await loadCashData();
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error saving cash entry:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const totalIn = entries.filter(e => e.type === CashEntryType.CASH_IN).reduce((sum, e) => sum + e.amount, 0);
  const totalOut = entries.filter(e => e.type !== CashEntryType.CASH_IN).reduce((sum, e) => sum + e.amount, 0);
  const balance = totalIn - totalOut;

  const filteredEntries = entries.filter(e => {
    if (filterType === 'all') return true;
    return e.type === filterType;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900 italic font-serif">Alur Kas Kasir</h2>
          <p className="text-zinc-500">Monitor saldo operasional harian dan detail pengeluaran.</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => openModal(CashEntryType.CASH_IN)} className="rounded-full shadow-lg h-11">
            <Plus className="w-4 h-4 mr-2" />
            Modal Masuk
          </Button>
          <Button onClick={() => openModal(CashEntryType.EXPENSE)} variant="outline" className="rounded-full h-11">
            <Minus className="w-4 h-4 mr-2" />
            Input Pengeluaran
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-zinc-900 border-none shadow-xl">
          <div className="flex justify-between items-start mb-4">
            <p className="text-zinc-400 text-[10px] font-bold uppercase tracking-widest italic">Saldo Operasional</p>
            <Wallet className="text-zinc-500 w-5 h-5" />
          </div>
          <h3 className="text-white text-3xl font-black font-mono tracking-tighter">{formatRupiah(balance)}</h3>
          <div className="mt-6 flex items-center gap-2">
            <div className="flex -space-x-2">
              <div className="w-6 h-6 rounded-full bg-emerald-500 border-2 border-zinc-900 flex items-center justify-center text-[10px] text-white">
                <Banknote className="w-3 h-3" />
              </div>
              <div className="w-6 h-6 rounded-full bg-blue-500 border-2 border-zinc-900 flex items-center justify-center text-[10px] text-white">
                <CreditCard className="w-3 h-3" />
              </div>
            </div>
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest italic">Tunai & Transfer</p>
          </div>
        </Card>

        <Card className="border-dashed border-emerald-200 bg-emerald-50/20">
          <div className="flex justify-between items-start mb-4">
            <p className="text-emerald-700 text-[10px] font-bold uppercase tracking-widest italic">Total Kas Masuk</p>
            <ArrowUpRight className="text-emerald-500 w-5 h-5" />
          </div>
          <h3 className="text-emerald-900 text-3xl font-black font-mono tracking-tighter">{formatRupiah(totalIn)}</h3>
          <p className="text-[10px] text-emerald-600 mt-2 font-bold uppercase tracking-widest italic">Akumulasi Deposit</p>
        </Card>

        <Card className="border-dashed border-red-100 bg-red-50/20">
          <div className="flex justify-between items-start mb-4">
            <p className="text-red-700 text-[10px] font-bold uppercase tracking-widest italic">Total Pengeluaran</p>
            <ArrowDownRight className="text-red-500 w-5 h-5" />
          </div>
          <h3 className="text-red-900 text-3xl font-black font-mono tracking-tighter">{formatRupiah(totalOut)}</h3>
          <p className="text-[10px] text-red-600 mt-2 font-bold uppercase tracking-widest italic">Biaya & Pembayaran</p>
        </Card>
      </div>

      {/* History & Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <History className="w-5 h-5 text-zinc-400" />
            Riwayat Arus Kas
          </h3>
          <div className="flex gap-2">
             <Button 
               variant={filterType === 'all' ? 'primary' : 'outline'} 
               size="sm" 
               className="text-[10px] h-8 rounded-full"
               onClick={() => setFilterType('all')}
             >
               Semua
             </Button>
             <Button 
               variant={filterType === CashEntryType.CASH_IN ? 'primary' : 'outline'} 
               size="sm" 
               className="text-[10px] h-8 rounded-full"
               onClick={() => setFilterType(CashEntryType.CASH_IN)}
             >
               Masuk
             </Button>
             <Button 
               variant={filterType === CashEntryType.EXPENSE ? 'primary' : 'outline'} 
               size="sm" 
               className="text-[10px] h-8 rounded-full"
               onClick={() => setFilterType(CashEntryType.EXPENSE)}
             >
               Biaya
             </Button>
          </div>
        </div>

        <Card className="p-0 border-zinc-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 border-b border-zinc-200">
                <tr>
                  <th className="px-6 py-4 font-bold text-zinc-600 uppercase text-xs italic font-serif">Waktu</th>
                  <th className="px-6 py-4 font-bold text-zinc-600 uppercase text-xs italic font-serif">Kategori</th>
                  <th className="px-6 py-4 font-bold text-zinc-600 uppercase text-xs italic font-serif">Keterangan</th>
                  <th className="px-6 py-4 font-bold text-zinc-600 uppercase text-xs italic font-serif text-right">Nominal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {isLoading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={4} className="px-6 py-4 bg-zinc-50/50">
                        <div className="h-4 bg-zinc-200 rounded w-full"></div>
                      </td>
                    </tr>
                  ))
                ) : filteredEntries.map(entry => (
                  <tr key={entry.id} className="hover:bg-zinc-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-bold text-zinc-900">{new Date(entry.entryDate).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</p>
                      <p className="text-[10px] text-zinc-500 font-mono tracking-tighter">{new Date(entry.entryDate).toLocaleDateString('id-ID')}</p>
                    </td>
                    <td className="px-6 py-4 uppercase text-[10px] font-black tracking-widest text-zinc-400 italic">
                      {entry.category.replace('_', ' ')}
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-zinc-600">{entry.description || 'Tanpa Keterangan'}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <span className="text-[8px] border border-zinc-200 px-1.5 py-0.5 rounded text-zinc-400 font-bold tracking-widest">
                          {entry.paymentMethod}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className={cn(
                        "font-mono font-black text-base",
                        entry.type === CashEntryType.CASH_IN ? "text-emerald-600" : "text-red-600"
                      )}>
                        {entry.type === CashEntryType.CASH_IN ? '+' : '-'}{formatRupiah(entry.amount)}
                      </span>
                    </td>
                  </tr>
                ))}
                {!isLoading && filteredEntries.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-zinc-400 italic">Tidak ada catatan kas untuk filter ini.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={modalType === CashEntryType.CASH_IN ? 'Input Modal Masuk' : 'Input Pengeluaran'}
      >
        <form onSubmit={handleSaveEntry} className="space-y-4">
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
            <label className="text-sm font-medium text-zinc-700">Kategori</label>
            <select 
              className="w-full h-11 bg-white border border-zinc-200 rounded-xl px-4 text-sm outline-none focus:ring-2 focus:ring-zinc-900 transition-all"
              value={category}
              onChange={(e) => setCategory(e.target.value as CashCategory)}
            >
              {modalType === CashEntryType.CASH_IN ? (
                <>
                  <option value={CashCategory.MODAL_KASIR}>Modal Kasir</option>
                  <option value={CashCategory.LAIN_LAIN}>Lain-lain</option>
                </>
              ) : (
                <>
                  <option value={CashCategory.ADMIN_BANK}>Biaya Admin Bank</option>
                  <option value={CashCategory.LAIN_LAIN}>Lain-lain / Biaya Operasional</option>
                </>
              )}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-zinc-700">Metode Pembayaran</label>
            <div className="flex gap-2">
              <Button 
                type="button"
                variant={paymentMethod === PaymentMethod.CASH ? 'primary' : 'outline'}
                className="flex-1 rounded-xl h-10 border-zinc-200"
                onClick={() => setPaymentMethod(PaymentMethod.CASH)}
              >
                Tunai
              </Button>
              <Button 
                type="button"
                variant={paymentMethod === PaymentMethod.TRANSFER ? 'primary' : 'outline'}
                className="flex-1 rounded-xl h-10 border-zinc-200"
                onClick={() => setPaymentMethod(PaymentMethod.TRANSFER)}
              >
                Transfer
              </Button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-zinc-700">Keterangan (Opsional)</label>
            <textarea 
              className="w-full min-h-[100px] bg-white border border-zinc-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-zinc-900 transition-all"
              placeholder="Contoh: Tambah modal pagi hari, atau ongkos kirim..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="pt-4 flex gap-3">
            <Button 
              type="button" 
              variant="secondary" 
              className="flex-1 rounded-xl"
              onClick={() => setIsModalOpen(false)}
            >
              Batal
            </Button>
            <Button 
              type="submit" 
              className="flex-1 rounded-xl shadow-lg"
              disabled={isSaving || !amount}
            >
              {isSaving ? 'Menyimpan...' : 'Simpan Transaksi'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

