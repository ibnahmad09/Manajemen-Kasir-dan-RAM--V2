import * as React from 'react';
import { useState, useEffect } from 'react';
import { 
  Plus, 
  Tag, 
  TrendingUp, 
  Calendar, 
  History,
  AlertCircle,
  Save,
  Loader2
} from 'lucide-react';
import { Card, Button, Input } from '../components/UI';
import { dataService } from '../services/dataService';
import { PalmPrice, UserProfile } from '../types';
import { formatRupiah } from '../lib/utils';

export default function PalmPriceList({ user }: { user: UserProfile }) {
  const [prices, setPrices] = useState<PalmPrice[]>([]);
  const [newPrice, setNewPrice] = useState<number>(0);
  const [effectiveDate, setEffectiveDate] = useState(new Date().toISOString().split('T')[0]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  useEffect(() => {
    const loadPrices = async () => {
      if (user.ramId) {
        // In real app, prices might have their own query. For now using demo storage patterns
        const data = JSON.parse(localStorage.getItem('ram_sawit_prices') || '[]').filter((p: any) => p.ramId === user.ramId);
        setPrices(data.sort((a: any, b: any) => new Date(b.effectiveDate).getTime() - new Date(a.effectiveDate).getTime()));
        const latest = data[0];
        if (latest) setNewPrice(latest.pricePerKg);
        setIsFetching(false);
      }
    };
    loadPrices();
  }, [user.ramId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPrice <= 0) return;

    setIsLoading(true);
    const priceData: PalmPrice = {
      id: `p-${Date.now()}`,
      ramId: user.ramId!,
      pricePerKg: newPrice,
      effectiveDate: new Date(effectiveDate).toISOString(),
      createdBy: user.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Update demo data
    const existing = JSON.parse(localStorage.getItem('ram_sawit_prices') || '[]');
    existing.push(priceData);
    localStorage.setItem('ram_sawit_prices', JSON.stringify(existing));
    
    setPrices([priceData, ...prices]);
    setIsLoading(false);
    alert('Harga baru berhasil dipublikasikan!');
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-zinc-900">Pengaturan Harga Sawit</h2>
        <p className="text-zinc-500">Update harga harian yang akan digunakan pada transaksi timbangan.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Update Logic */}
        <div className="lg:col-span-1 space-y-6">
          <Card title="Update Harga Baru" className="border-zinc-200">
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input 
                label="Harga Per KG (Rp)" 
                type="number" 
                value={newPrice || ''} 
                onChange={(e) => setNewPrice(parseFloat(e.target.value))}
                className="text-xl font-bold font-mono"
                required
              />
              <Input 
                label="Tanggal Berlaku" 
                type="date" 
                value={effectiveDate} 
                onChange={(e) => setEffectiveDate(e.target.value)}
                required
              />
              
              <div className="p-3 bg-zinc-50 border border-zinc-100 rounded-lg flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                <p className="text-[10px] text-zinc-500 italic">Harga yang baru diupdate akan otomatis menjadi harga aktif untuk transaksi baru sesuai tanggal efektif.</p>
              </div>

              <Button type="submit" className="w-full h-12" disabled={isLoading}>
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                  <>
                    <Save className="w-5 h-5 mr-2" /> Publikasikan Harga
                  </>
                )}
              </Button>
            </form>
          </Card>

          <Card className="bg-zinc-900 border-none text-white overflow-hidden shadow-xl shadow-zinc-200">
            <div className="p-2 border-b border-white/10 flex items-center justify-between">
              <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">Harga Aktif Saat Ini</p>
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="p-6 text-center">
              <h3 className="text-4xl font-black font-mono">{prices[0] ? formatRupiah(prices[0].pricePerKg) : '---'}</h3>
              <p className="text-xs text-zinc-400 mt-2 italic">Efektif sejak {prices[0] ? new Date(prices[0].effectiveDate).toLocaleDateString() : '---'}</p>
            </div>
          </Card>
        </div>

        {/* Price History */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <History className="w-5 h-5 text-zinc-400" />
            Riwayat Perubahan Harga
          </h3>
          <Card className="p-0 border-zinc-200 overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 border-b border-zinc-200">
                <tr>
                  <th className="px-6 py-4 font-bold text-zinc-600 uppercase text-xs italic font-serif">Tanggal Efektif</th>
                  <th className="px-6 py-4 font-bold text-zinc-600 uppercase text-xs italic font-serif">Harga/KG</th>
                  <th className="px-6 py-4 font-bold text-zinc-600 uppercase text-xs italic font-serif">Diupdate Pada</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {prices.map((p, i) => (
                  <tr key={p.id} className={i === 0 ? "bg-emerald-50/30" : ""}>
                    <td className="px-6 py-4 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-zinc-400" />
                      {new Date(p.effectiveDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                      {i === 0 && <span className="text-[8px] bg-emerald-600 text-white px-1.5 py-0.5 rounded-full font-black uppercase ml-2 tracking-tighter">Aktif</span>}
                    </td>
                    <td className="px-6 py-4 font-bold font-mono text-zinc-900">{formatRupiah(p.pricePerKg)}</td>
                    <td className="px-6 py-4 text-xs text-zinc-500">
                      {new Date(p.createdAt).toLocaleString('id-ID')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      </div>
    </div>
  );
}
