import { useState, useEffect, useMemo, FormEvent, ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Save, 
  Scale, 
  User as UserIcon, 
  AlertTriangle,
  History,
  Calculator,
  Printer
} from 'lucide-react';
import { Card, Button, Input } from '../components/UI';
import { dataService } from '../services/dataService';
import { calculateTransaction } from '../lib/transactionCalculation';
import { formatRupiah, formatKg, parseNumber, generateNotaNumber, cn } from '../lib/utils';
import { 
  Farmer, 
  PalmPrice, 
  UserProfile, 
  PaymentMethod, 
  TransactionStatus, 
  RoundingMode,
  WeighingTransaction,
  DebtType
} from '../types';

export default function WeighingForm({ user }: { user: UserProfile }) {
  const navigate = useNavigate();
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [activePrice, setActivePrice] = useState<PalmPrice | null>(null);
  const [ramProfile, setRamProfile] = useState<any>(null);
  
  // Form State
  const [selectedFarmerId, setSelectedFarmerId] = useState('');
  const [transactionDate, setTransactionDate] = useState(new Date().toISOString().split('T')[0]);
  const [grossWeight, setGrossWeight] = useState(0);
  const [tareWeight, setTareWeight] = useState(0);
  const [hasDeduction, setHasDeduction] = useState(true);
  const [deductionPercentage, setDeductionPercentage] = useState(3); // Default 3%
  const [palmPricePerKg, setPalmPricePerKg] = useState(0);
  const [hasSorting, setHasSorting] = useState(false);
  const [sortingWeight, setSortingWeight] = useState(0);
  const [sortingPricePerKg, setSortingPricePerKg] = useState(0);
  const [currentFarmerDebt, setCurrentFarmerDebt] = useState(0);
  const [debtPaidAmount, setDebtPaidAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const [notes, setNotes] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadInitialData = async () => {
      if (user.ramId) {
        const fetchedFarmers = await dataService.getFarmers(user.ramId);
        setFarmers(fetchedFarmers);
        
        const price = await dataService.getLatestPrice(user.ramId);
        setActivePrice(price);
        if (price) setPalmPricePerKg(price.pricePerKg);

        const profile = await dataService.getRAMProfile(user.ramId);
        setRamProfile(profile);
      }
    };
    loadInitialData();
  }, [user.ramId]);

  useEffect(() => {
    const fetchDebt = async () => {
      if (user.ramId && selectedFarmerId) {
        const debt = await dataService.getFarmerDebtBalance(user.ramId, selectedFarmerId);
        setCurrentFarmerDebt(debt);
        // Automatically suggest paying full debt if gross amount allows?
        // Let's keep it manual for now but maybe default to 0
        setDebtPaidAmount(0);
      } else {
        setCurrentFarmerDebt(0);
        setDebtPaidAmount(0);
      }
    };
    fetchDebt();
  }, [user.ramId, selectedFarmerId]);

  const selectedFarmer = useMemo(() => 
    farmers.find(f => f.id === selectedFarmerId), 
  [farmers, selectedFarmerId]);

  const previousDebtAmount = 0; // In a real app, fetch from debtService

  const calculation = useMemo(() => {
    return calculateTransaction({
      grossWeight,
      tareWeight,
      hasDeduction,
      deductionPercentage,
      palmPricePerKg,
      hasSorting,
      sortingWeight,
      sortingPricePerKg,
      previousDebtAmount: currentFarmerDebt,
      debtPaidAmount,
      roundingMode: ramProfile?.roundingMode || RoundingMode.NONE
    });
  }, [grossWeight, tareWeight, hasDeduction, deductionPercentage, palmPricePerKg, hasSorting, sortingWeight, sortingPricePerKg, currentFarmerDebt, debtPaidAmount, ramProfile]);

  const handleSave = async () => {
    if (!selectedFarmer || grossWeight <= tareWeight || palmPricePerKg <= 0) {
      setError('Mohon lengkapi data dengan benar. Berat bruto harus > tare.');
      return;
    }

    setIsLoading(true);
    try {
      const allTransactions = await dataService.getTransactions(user.ramId!);
      const today = new Date().toDateString();
      const todayCount = allTransactions.filter(t => new Date(t.transactionDate).toDateString() === today).length;
      
      const notaNumber = generateNotaNumber(new Date(), todayCount + 1);

      const transactionData: Omit<WeighingTransaction, 'id' | 'createdAt' | 'updatedAt'> = {
        ramId: user.ramId!,
        farmerId: selectedFarmer.id,
        farmerNameSnapshot: selectedFarmer.name,
        createdBy: user.id,
        cashierNameSnapshot: user.name,
        notaNumber,
        transactionDate: new Date(transactionDate).toISOString(),
        grossWeight,
        tareWeight,
        initialWeight: calculation.initialWeight || 0,
        hasDeduction,
        deductionPercentage,
        deductionWeight: calculation.deductionWeight || 0,
        netWeight: calculation.netWeight || 0,
        palmPricePerKg,
        palmTotalAmount: calculation.palmTotalAmount || 0,
        hasSorting,
        sortingWeight,
        sortingPricePerKg,
        sortingTotalAmount: calculation.sortingTotalAmount || 0,
        grossTotalAmount: calculation.grossTotalAmount || 0,
        previousDebtAmount,
        debtPaidAmount,
        remainingDebtAmount: calculation.remainingDebtAmount || 0,
        finalPaidAmount: calculation.finalPaidAmount || 0,
        finalPaidAmountRounded: calculation.finalPaidAmountRounded || 0,
        paymentMethod,
        cashierBalanceDeducted: true,
        status: TransactionStatus.PRINTED,
        isLatestVersion: true,
        revisionNumber: 0
      };

      await dataService.saveTransaction(transactionData);

      // Save Debt Payment if any
      if (debtPaidAmount > 0) {
        await dataService.saveFarmerDebt({
          ramId: user.ramId!,
          farmerId: selectedFarmer.id,
          farmerNameSnapshot: selectedFarmer.name,
          type: DebtType.PAYMENT,
          amount: debtPaidAmount,
          debtDate: new Date(transactionDate).toISOString(),
          description: `Pelunasan via Nota #${notaNumber}`,
          createdBy: user.id
        });
      }

      navigate(`/cashier/weighing/success?nota=${notaNumber}`);
    } catch (err: any) {
      setError(err.message || 'Gagal menyimpan transaksi.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Kembali
        </Button>
        <h2 className="text-2xl font-bold text-zinc-900">Input Timbangan Baru</h2>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <p className="text-sm text-red-600 font-medium">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Left Side: Inputs */}
        <div className="xl:col-span-2 space-y-6">
          <Card title="Data Utama" className="border-zinc-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-bold text-zinc-700 italic font-serif">Pilih Petani</label>
                <select 
                  className="h-10 rounded-md border border-zinc-200 px-3 bg-white text-sm focus:ring-2 focus:ring-zinc-900 outline-none"
                  value={selectedFarmerId}
                  onChange={(e) => setSelectedFarmerId(e.target.value)}
                >
                  <option value="">-- Pilih Petani --</option>
                  {farmers.map(f => (
                    <option key={f.id} value={f.id}>{f.name} - {f.address || 'Tanpa Alamat'}</option>
                  ))}
                </select>
              </div>
              <Input 
                label="Tanggal Transaksi" 
                type="date" 
                value={transactionDate} 
                onChange={(e) => setTransactionDate(e.target.value)}
              />
            </div>
          </Card>

          <Card title="Hasil Timbangan" className="border-zinc-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <Input 
                  label="Berat Bruto (gross)" 
                  type="number" 
                  className="text-2xl font-mono"
                  value={grossWeight || ''}
                  onChange={(e) => setGrossWeight(parseNumber(e.target.value))}
                  placeholder="0.00"
                />
                <Input 
                  label="Berat Mobil (tare)" 
                  type="number" 
                  className="text-2xl font-mono"
                  value={tareWeight || ''}
                  onChange={(e) => setTareWeight(parseNumber(e.target.value))}
                  placeholder="0.00"
                />
              </div>
              <div className="bg-zinc-50 rounded-xl p-6 border border-zinc-100 flex flex-col justify-center items-center text-center">
                <Scale className="w-10 h-10 text-zinc-300 mb-2" />
                <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">Netto Kotor</p>
                <h4 className="text-4xl font-bold font-mono text-zinc-900">{formatKg(calculation.initialWeight || 0)}</h4>
              </div>
            </div>
          </Card>

          <Card title="Potongan & Sortiran" className="border-zinc-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 border border-zinc-100 rounded-lg">
                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      id="hasDeduction" 
                      checked={hasDeduction} 
                      onChange={(e) => setHasDeduction(e.target.checked)}
                      className="w-4 h-4 accent-zinc-900"
                    />
                    <label htmlFor="hasDeduction" className="text-sm font-medium">Potongan Wajib</label>
                  </div>
                  {hasDeduction && (
                    <div className="flex items-center gap-2">
                      <input 
                        type="number" 
                        value={deductionPercentage} 
                        onChange={(e) => setDeductionPercentage(parseNumber(e.target.value))}
                        className="w-12 h-8 border border-zinc-200 rounded text-center text-sm font-bold"
                      />
                      <span className="text-sm text-zinc-500">%</span>
                    </div>
                  )}
                </div>
                <Input 
                  label="Harga Sawit Per KG" 
                  type="number" 
                  value={palmPricePerKg || ''} 
                  onChange={(e) => setPalmPricePerKg(parseNumber(e.target.value))}
                  className="font-mono font-bold"
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 border border-zinc-100 rounded-lg">
                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      id="hasSorting" 
                      checked={hasSorting} 
                      onChange={(e) => setHasSorting(e.target.checked)}
                      className="w-4 h-4 accent-zinc-900"
                    />
                    <label htmlFor="hasSorting" className="text-sm font-medium">Ada Sortiran</label>
                  </div>
                </div>
                {hasSorting && (
                  <div className="grid grid-cols-2 gap-2">
                    <Input 
                      label="Berat (kg)" 
                      type="number" 
                      value={sortingWeight || ''} 
                      onChange={(e) => setSortingWeight(parseNumber(e.target.value))}
                    />
                    <Input 
                      label="Harga/kg" 
                      type="number" 
                      value={sortingPricePerKg || ''} 
                      onChange={(e) => setSortingPricePerKg(parseNumber(e.target.value))}
                    />
                  </div>
                )}
              </div>
            </div>
          </Card>

          <Card title="Pembayaran & Hutang" className="border-zinc-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="p-4 bg-red-50 border border-red-100 rounded-xl">
                  <p className="text-red-700 text-xs font-bold uppercase tracking-widest mb-1">Hutang Tersedia</p>
                  <p className="text-red-900 text-xl font-bold font-mono">{formatRupiah(currentFarmerDebt)}</p>
                </div>
                <Input 
                  label="Bayar Hutang Hari Ini" 
                  type="number" 
                  value={debtPaidAmount || ''} 
                  onChange={(e) => setDebtPaidAmount(parseNumber(e.target.value))}
                  className="font-mono text-xl"
                  helperText="Maksimal seharga kotor atau sisa hutang"
                />
              </div>
              <div className="space-y-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-zinc-700">Metode Pembayaran</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button 
                      className={cn(
                        "py-3 rounded-lg text-sm font-bold border transition-all",
                        paymentMethod === PaymentMethod.CASH ? "bg-zinc-900 text-white border-zinc-900" : "bg-white text-zinc-500 border-zinc-200"
                      )}
                      onClick={() => setPaymentMethod(PaymentMethod.CASH)}
                    >
                      Tunai (Cash)
                    </button>
                    <button 
                      className={cn(
                        "py-3 rounded-lg text-sm font-bold border transition-all",
                        paymentMethod === PaymentMethod.TRANSFER ? "bg-zinc-900 text-white border-zinc-900" : "bg-white text-zinc-500 border-zinc-200"
                      )}
                      onClick={() => setPaymentMethod(PaymentMethod.TRANSFER)}
                    >
                      Transfer Bank
                    </button>
                  </div>
                </div>
                <Input 
                  label="Catatan Khusus" 
                  value={notes} 
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Kualitas buah, dsb..."
                />
              </div>
            </div>
          </Card>
        </div>

        {/* Right Side: Summary Card */}
        <div className="space-y-6">
          <Card className="sticky top-8 bg-white border-zinc-900 border-2 overflow-hidden shadow-2xl">
            <div className="bg-zinc-900 p-4 -mx-6 -mt-4 mb-6 flex items-center justify-between">
              <h3 className="text-white font-bold italic font-serif">Kalkulasi Pembayaran</h3>
              <Calculator className="text-white/50 w-5 h-5" />
            </div>

            <div className="space-y-4 font-mono text-sm">
              <div className="flex justify-between pb-2 border-b border-zinc-100">
                <span className="text-zinc-500 italic">Netto Kotor</span>
                <span className="font-bold">{formatKg(calculation.initialWeight || 0)}</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-zinc-100">
                <span className="text-emerald-700 italic">Netto Bersih</span>
                <span className="font-bold text-emerald-700">{formatKg(calculation.netWeight || 0)}</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-zinc-100">
                <span className="text-zinc-500 italic">Total Sawit</span>
                <span className="font-bold">{formatRupiah(calculation.palmTotalAmount || 0)}</span>
              </div>
              {hasSorting && (
                <div className="flex justify-between pb-2 border-b border-zinc-100">
                  <span className="text-zinc-500 italic">Total Sortiran</span>
                  <span className="font-bold text-emerald-600">+{formatRupiah(calculation.sortingTotalAmount || 0)}</span>
                </div>
              )}
              <div className="flex justify-between pb-2 border-b border-zinc-100 font-bold bg-zinc-50 -mx-6 px-6 py-2">
                <span className="text-zinc-900">Total Kotor</span>
                <span className="text-zinc-900">{formatRupiah(calculation.grossTotalAmount || 0)}</span>
              </div>
              
              <div className="flex justify-between pb-2 border-b border-zinc-100">
                <span className="text-red-600 italic">Bayar Hutang</span>
                <span className="font-bold text-red-600">-{formatRupiah(debtPaidAmount)}</span>
              </div>

              <div className="py-6 text-center bg-zinc-900 -mx-6 text-white">
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-50 mb-1">Total Diterima Petani</p>
                <h2 className="text-3xl font-black">{formatRupiah(calculation.finalPaidAmountRounded || 0)}</h2>
                {ramProfile?.roundingMode !== RoundingMode.NONE && (
                  <p className="text-[10px] text-zinc-400 mt-1 italic">Dibulatkan ({ramProfile?.roundingMode})</p>
                )}
              </div>

              <div className="pt-4 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-400 italic">Sisa Hutang Petani</span>
                  <span className="font-bold text-red-500">{formatRupiah(calculation.remainingDebtAmount || 0)}</span>
                </div>
              </div>

              <Button 
                className="w-full h-14 text-lg font-black tracking-tight"
                disabled={isLoading || !selectedFarmer}
                onClick={handleSave}
              >
                {isLoading ? 'Sedang Menyimpan...' : (
                  <span className="flex items-center gap-2">
                    <Save className="w-5 h-5" /> SIMPAN & CETAK NOTA
                  </span>
                )}
              </Button>
              <p className="text-[10px] text-center text-zinc-400 italic mt-4">
                Setelah disimpan, saldo kasir akan otomatis terpotong sesuai total bayar.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
