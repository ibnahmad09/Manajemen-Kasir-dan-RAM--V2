import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { dataService } from '../services/dataService';
import { WeighingTransaction, RAM, UserProfile } from '../types';
import { ThermalNota } from '../components/ThermalNota';
import { Loader2 } from 'lucide-react';

export default function WeighingSuccess({ user }: { user: UserProfile }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [transaction, setTransaction] = useState<WeighingTransaction | null>(null);
  const [ram, setRam] = useState<RAM | null>(null);
  const [loading, setLoading] = useState(true);

  const notaNumber = searchParams.get('nota');

  useEffect(() => {
    const fetchData = async () => {
      if (notaNumber && user.ramId) {
        const txs = await dataService.getTransactions(user.ramId);
        const tx = txs.find(t => t.notaNumber === notaNumber);
        
        const profile = await dataService.getRAMProfile(user.ramId);
        
        if (tx && profile) {
          setTransaction(tx);
          setRam(profile);
        }
        setLoading(false);
      }
    };
    fetchData();
  }, [notaNumber, user.ramId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 space-y-4">
        <Loader2 className="w-8 h-8 animate-spin text-zinc-900" />
        <p className="text-zinc-500 font-medium">Memuat Nota...</p>
      </div>
    );
  }

  if (!transaction || !ram) {
    return (
      <div className="p-8 text-center bg-white rounded-xl shadow-sm border border-zinc-200 mt-8">
        <h2 className="text-xl font-bold text-red-600">Terjadi Kesalahan</h2>
        <p className="text-zinc-500 mt-2">Nota {notaNumber} tidak ditemukan.</p>
        <button 
          onClick={() => navigate('/cashier')}
          className="mt-6 text-zinc-900 font-bold underline"
        >
          Kembali ke Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
        </div>
        <h2 className="text-2xl font-bold text-zinc-900">Transaksi Berhasil!</h2>
        <p className="text-zinc-500">Nomor Nota: {notaNumber}</p>
      </div>
      
      <ThermalNota 
        transaction={transaction} 
        ram={ram} 
        onBack={() => navigate('/cashier')}
      />
    </div>
  );
}
