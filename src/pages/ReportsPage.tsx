import { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Download, 
  FileSpreadsheet, 
  FileText, 
  Calendar,
  Filter,
  Search,
  Scale,
  TrendingDown,
  TrendingUp,
  User,
  MoreHorizontal
} from 'lucide-react';
import { Card, Button, Input } from '../components/UI';
import { dataService } from '../services/dataService';
import { WeighingTransaction, UserProfile, UserRole } from '../types';
import { formatRupiah, formatKg, cn } from '../lib/utils';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function ReportsPage({ user }: { user: UserProfile }) {
  const [data, setData] = useState<WeighingTransaction[]>([]);
  const [filterFarmer, setFilterFarmer] = useState('');
  const [dateStart, setDateStart] = useState(new Date().toISOString().split('T')[0]);
  const [dateEnd, setDateEnd] = useState(new Date().toISOString().split('T')[0]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (user.ramId) {
        const txs = await dataService.getTransactions(user.ramId);
        setData(txs);
        setIsLoading(false);
      }
    };
    fetchData();
  }, [user.ramId]);

  const filteredData = data.filter(tx => {
    const farmerMatch = tx.farmerNameSnapshot.toLowerCase().includes(filterFarmer.toLowerCase());
    const date = tx.transactionDate.split('T')[0];
    const dateMatch = date >= dateStart && date <= dateEnd;
    return farmerMatch && dateMatch;
  });

  const totals = filteredData.reduce((acc, tx) => ({
    netWeight: acc.netWeight + tx.netWeight,
    initialWeight: (acc.initialWeight || 0) + tx.initialWeight,
    totalPaid: acc.totalPaid + tx.finalPaidAmountRounded,
    totalDebt: acc.totalDebt + tx.debtPaidAmount,
    totalGross: acc.totalGross + tx.grossTotalAmount,
  }), { netWeight: 0, initialWeight: 0, totalPaid: 0, totalDebt: 0, totalGross: 0 });

  const exportToExcel = () => {
    if (user.role === UserRole.OWNER) return;

    const ws = XLSX.utils.json_to_sheet(filteredData.map(tx => ({
      'Nota': tx.notaNumber,
      'Tanggal': new Date(tx.transactionDate).toLocaleDateString(),
      'Nama': tx.farmerNameSnapshot,
      'Brutto': tx.grossWeight,
      'Tarra': tx.tareWeight,
      'Netto Kotor': tx.initialWeight,
      'Potongan (%)': tx.deductionPercentage,
      'Netto Bersih': tx.netWeight,
      'Harga/kg': tx.palmPricePerKg,
      'Jumlah (Total)': tx.finalPaidAmountRounded,
      'Metode': tx.paymentMethod,
      'Kasir': tx.cashierNameSnapshot
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Laporan Timbangan");
    XLSX.writeFile(wb, `Laporan_RAM_${dateStart}_SD_${dateEnd}.xlsx`);
  };

  const exportToPDF = () => {
    if (user.role === UserRole.OWNER) return;

    const doc = new jsPDF();
    doc.text(`Laporan Timbangan RAM SAWTI HND JAYA`, 14, 15);
    doc.text(`Periode: ${dateStart} s/d ${dateEnd}`, 14, 22);

    autoTable(doc, {
      head: [['Nota', 'Tgl', 'Nama', 'Brutto', 'Tarra', 'N.Kotor', '%', 'N.Bersih', 'Harga', 'Jumlah']],
      body: filteredData.map(tx => [
        tx.notaNumber,
        new Date(tx.transactionDate).toLocaleDateString(),
        tx.farmerNameSnapshot,
        tx.grossWeight,
        tx.tareWeight,
        tx.initialWeight,
        `${tx.deductionPercentage}%`,
        tx.netWeight,
        formatRupiah(tx.palmPricePerKg).replace('Rp', ''),
        formatRupiah(tx.finalPaidAmountRounded)
      ]),
      startY: 30,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [24, 24, 27] }
    });

    doc.save(`Laporan_RAM_${dateStart}_SD_${dateEnd}.pdf`);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900 italic font-serif underline decoration-zinc-200 underline-offset-8">Pusat Laporan & Analisa</h2>
          <p className="text-zinc-500 mt-2">Filter data transaksi untuk evaluasi performa operasional.</p>
        </div>
        
        {user.role !== UserRole.OWNER && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={exportToExcel} className="h-11">
              <FileSpreadsheet className="w-4 h-4 mr-2 text-emerald-600" />
              Export Excel
            </Button>
            <Button variant="outline" onClick={exportToPDF} className="h-11">
              <FileText className="w-4 h-4 mr-2 text-red-600" />
              Export PDF
            </Button>
          </div>
        )}
      </div>

      {/* Filters Toolbar */}
      <Card className="border-zinc-200 bg-white p-6 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-1 block">Nama Petani</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input 
                type="text" 
                placeholder="Cari petani..."
                className="w-full pl-10 pr-4 h-10 border border-zinc-200 rounded-lg text-sm bg-zinc-50 focus:bg-white focus:ring-2 focus:ring-zinc-900 outline-none"
                value={filterFarmer}
                onChange={(e) => setFilterFarmer(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-1 block">Tanggal Mulai</label>
            <Input type="date" value={dateStart} onChange={(e) => setDateStart(e.target.value)} className="h-10 border-zinc-200 bg-zinc-50" />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-1 block">Tanggal Akhir</label>
            <Input type="date" value={dateEnd} onChange={(e) => setDateEnd(e.target.value)} className="h-10 border-zinc-200 bg-zinc-50" />
          </div>
          <div className="flex items-end">
            <Button variant="secondary" className="w-full h-10">
              <Filter className="w-4 h-4 mr-2" /> Terapkan Filter
            </Button>
          </div>
        </div>
      </Card>

      {/* Summary View */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="p-4 border border-zinc-200 rounded-xl bg-white shadow-sm">
          <p className="text-amber-600 text-[10px] uppercase font-bold tracking-widest mb-1 italic">Netto Kotor</p>
          <p className="text-zinc-900 text-xl font-mono font-black">{formatKg(totals.initialWeight)}</p>
        </div>
        <div className="p-4 bg-zinc-900 rounded-xl shadow-lg">
          <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest mb-1 italic">Netto Bersih</p>
          <p className="text-white text-xl font-mono font-black">{formatKg(totals.netWeight)}</p>
        </div>
        <div className="p-4 border border-zinc-200 rounded-xl bg-white">
          <p className="text-zinc-400 text-[10px] uppercase font-bold tracking-widest mb-1 italic text-emerald-600">Total Kotor</p>
          <p className="text-zinc-900 text-xl font-mono font-black">{formatRupiah(totals.totalGross)}</p>
        </div>
        <div className="p-4 border border-zinc-200 rounded-xl bg-white">
          <p className="text-zinc-400 text-[10px] uppercase font-bold tracking-widest mb-1 italic text-red-600">Pelunasan Hutang</p>
          <p className="text-zinc-900 text-xl font-mono font-black">{formatRupiah(totals.totalDebt)}</p>
        </div>
        <div className="p-4 border border-zinc-200 rounded-xl bg-zinc-50/50">
          <p className="text-zinc-400 text-[10px] uppercase font-bold tracking-widest mb-1 italic text-zinc-900">Total Dibayar</p>
          <p className="text-zinc-900 text-xl font-mono font-black">{formatRupiah(totals.totalPaid)}</p>
        </div>
      </div>

      {/* Main Table */}
      <Card className="p-0 border-zinc-200 overflow-hidden shadow-xl shadow-zinc-100">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-900 text-white">
              <tr>
                <th className="px-2 py-4 font-bold uppercase text-[10px] tracking-widest italic font-serif">Nota</th>
                <th className="px-2 py-4 font-bold uppercase text-[10px] tracking-widest italic font-serif">Tanggal</th>
                <th className="px-2 py-4 font-bold uppercase text-[10px] tracking-widest italic font-serif">Nama</th>
                <th className="px-2 py-4 font-bold uppercase text-[10px] tracking-widest italic font-serif text-right">Brutto</th>
                <th className="px-2 py-4 font-bold uppercase text-[10px] tracking-widest italic font-serif text-right">Tarra</th>
                <th className="px-2 py-4 font-bold uppercase text-[10px] tracking-widest italic font-serif text-right text-amber-600">Netto Kotor</th>
                <th className="px-2 py-4 font-bold uppercase text-[10px] tracking-widest italic font-serif text-right">%</th>
                <th className="px-2 py-4 font-bold uppercase text-[10px] tracking-widest italic font-serif text-right text-emerald-400">Netto Bersih</th>
                <th className="px-2 py-4 font-bold uppercase text-[10px] tracking-widest italic font-serif text-right">x Harga</th>
                <th className="px-2 py-4 font-bold uppercase text-[10px] tracking-widest italic font-serif text-right underline decoration-emerald-500">Jumlah</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredData.length > 0 ? filteredData.map((tx) => (
                <tr key={tx.id} className="hover:bg-zinc-50 transition-colors">
                  <td className="px-2 py-4 font-mono font-bold text-zinc-400 text-[9px]">{tx.notaNumber}</td>
                  <td className="px-2 py-4 text-[9px] whitespace-nowrap">{new Date(tx.transactionDate).toLocaleDateString()}</td>
                  <td className="px-2 py-4 font-bold italic font-serif text-zinc-900 whitespace-nowrap text-xs">{tx.farmerNameSnapshot}</td>
                  <td className="px-2 py-4 text-right font-mono text-zinc-500 text-[10px]">{tx.grossWeight}</td>
                  <td className="px-2 py-4 text-right font-mono text-zinc-500 text-[10px]">{tx.tareWeight}</td>
                  <td className="px-2 py-4 text-right font-mono font-medium text-amber-700 text-xs">{tx.initialWeight}</td>
                  <td className="px-2 py-4 text-right font-mono text-zinc-500 text-[10px]">{tx.deductionPercentage}%</td>
                  <td className="px-2 py-4 text-right font-mono font-bold text-emerald-700 text-xs">{tx.netWeight}</td>
                  <td className="px-2 py-4 text-right font-mono text-zinc-500 text-[10px]">{formatRupiah(tx.palmPricePerKg).replace('Rp', '')}</td>
                  <td className="px-2 py-4 text-right font-mono font-black text-zinc-900 text-xs">{formatRupiah(tx.finalPaidAmountRounded)}</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={8} className="px-6 py-20 text-center">
                    <BarChart3 className="w-12 h-12 text-zinc-100 mx-auto mb-4" />
                    <p className="text-zinc-400 italic">Data tidak ditemukan untuk periode yang dipilih.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
