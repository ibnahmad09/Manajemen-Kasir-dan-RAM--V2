import { WeighingTransaction, RAM, PaymentMethod } from '../types';
import { formatRupiah, formatKg } from '../lib/utils';
import { Button } from './UI';
import { Printer, ArrowLeft } from 'lucide-react';

interface ThermalNotaProps {
  transaction: WeighingTransaction;
  ram: RAM;
  onBack?: () => void;
}

export function ThermalNota({ transaction, ram, onBack }: ThermalNotaProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col items-center p-4">
      <div className="flex gap-4 mb-8 no-print">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Kembali
        </Button>
        <Button onClick={handlePrint} className="bg-zinc-900 text-white">
          <Printer className="w-4 h-4 mr-2" /> Cetak Nota (80mm)
        </Button>
      </div>

      {/* Actual Nota Content */}
      <div 
        id="nota-thermal"
        className="w-[80mm] bg-white p-4 font-mono text-[10px] text-black leading-tight border border-zinc-100 shadow-sm print:shadow-none print:border-none uppercase"
        style={{ fontFamily: "'JetBrains Mono', 'Courier New', Courier, monospace" }}
      >
        <div className="text-center space-y-1 mb-4">
          {ram.logoUrl ? (
            <img src={ram.logoUrl} alt="RAM Logo" className="w-12 h-12 mx-auto mb-1 object-contain" />
          ) : (
            <h1 className="text-sm font-black tracking-tighter">{ram.name}</h1>
          )}
          <p className="text-[8px]">{ram.address}</p>
          <p className="text-[8px]">TELP: {ram.phone}</p>
          <div className="border-b border-dashed border-black my-2" />
          <h2 className="text-[9px] font-bold">NOTA TIMBANGAN SAWIT</h2>
          <p className="text-[8px]">{transaction.notaNumber}{transaction.revisionNumber > 0 ? `-R${transaction.revisionNumber}` : ''}</p>
        </div>

        <div className="space-y-1 mb-4">
          <div className="flex justify-between">
            <span>TANGGAL:</span>
            <span>{new Date(transaction.transactionDate).toLocaleDateString('id-ID')}</span>
          </div>
          <div className="flex justify-between">
            <span>JAM:</span>
            <span>{new Date(transaction.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
          <div className="flex justify-between">
            <span>PETANI:</span>
            <span className="font-bold">{transaction.farmerNameSnapshot}</span>
          </div>
        </div>

        <div className="border-b border-dashed border-black my-2" />

        <div className="space-y-1">
          <div className="flex justify-between">
            <span>BRUTO:</span>
            <span>{formatKg(transaction.grossWeight)}</span>
          </div>
          <div className="flex justify-between">
            <span>TARE (MOBIL):</span>
            <span>{formatKg(transaction.tareWeight)}</span>
          </div>
          <div className="flex justify-between font-bold">
            <span>NETTO KOTOR:</span>
            <span>{formatKg(transaction.initialWeight)}</span>
          </div>
          
          {transaction.hasDeduction && (
            <div className="flex justify-between text-zinc-600">
              <span>POTONGAN ({transaction.deductionPercentage}%):</span>
              <span>-{formatKg(transaction.deductionWeight)}</span>
            </div>
          )}
          
          <div className="flex justify-between font-bold border-t border-dotted border-black pt-1">
            <span>NETTO BERSIH:</span>
            <span>{formatKg(transaction.netWeight)}</span>
          </div>
        </div>

        <div className="border-b border-dashed border-black my-4" />

        <div className="space-y-1">
          <div className="flex justify-between">
            <span>HARGA SAWIT/KG:</span>
            <span>{formatRupiah(transaction.palmPricePerKg)}</span>
          </div>
          <div className="flex justify-between font-bold">
            <span>TOTAL SAWIT:</span>
            <span>{formatRupiah(transaction.palmTotalAmount)}</span>
          </div>
          
          {transaction.hasSorting && (
            <div className="flex justify-between">
              <span>SORTIRAN ({formatKg(transaction.sortingWeight)}):</span>
              <span>{formatRupiah(transaction.sortingTotalAmount)}</span>
            </div>
          )}
          
          <div className="flex justify-between font-bold border-t border-dotted border-black pt-1">
            <span>TOTAL KOTOR:</span>
            <span>{formatRupiah(transaction.grossTotalAmount)}</span>
          </div>
        </div>

        <div className="border-b border-dashed border-black my-4" />

        <div className="space-y-1">
          <div className="flex justify-between">
            <span>HUTANG SEBELUMNYA:</span>
            <span>{formatRupiah(transaction.previousDebtAmount)}</span>
          </div>
          <div className="flex justify-between font-bold text-red-600">
            <span>BAYAR HUTANG (-):</span>
            <span>{formatRupiah(transaction.debtPaidAmount)}</span>
          </div>
          <div className="flex justify-between text-[8px] italic">
            <span>SISA HUTANG:</span>
            <span>{formatRupiah(transaction.remainingDebtAmount)}</span>
          </div>
        </div>

        <div className="my-4 p-2 bg-zinc-100 print:bg-transparent border border-black text-center">
          <p className="text-[8px] font-bold">TOTAL DITERIMA</p>
          <h3 className="text-sm font-black">{formatRupiah(transaction.finalPaidAmountRounded)}</h3>
          <p className="text-[7px] mt-1">METODE: {transaction.paymentMethod === PaymentMethod.CASH ? 'TUNAI' : 'TRANSFER'}</p>
        </div>

        <div className="mt-6 text-center space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col items-center">
              <p className="text-[8px] mb-8">KASIR</p>
              <p className="text-[8px] font-bold border-t border-black px-2 pt-1">{transaction.cashierNameSnapshot}</p>
            </div>
            <div className="flex flex-col items-center">
              <p className="text-[8px] mb-8">PETANI</p>
              <p className="text-[8px] font-bold border-t border-black px-2 pt-1">{transaction.farmerNameSnapshot}</p>
            </div>
          </div>
          
          <div className="border-t border-dashed border-black pt-4">
            <p className="text-[8px] normal-case">{ram.notaFooterText}</p>
            <p className="text-[7px] mt-2 font-bold normal-case">NB. Harap hitung kembali uang anda, kami tidak menerima komplain saat sudah keluar dari RAMP</p>
            <p className="text-[6px] mt-2 text-zinc-400">TERIMA KASIH ATAS KEPERCAYAANNYA</p>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body * { visibility: hidden; }
          #nota-thermal, #nota-thermal * { visibility: visible; }
          #nota-thermal { 
            position: absolute; 
            left: 0; 
            top: 0; 
            width: 80mm;
            padding: 0;
            margin: 0;
          }
          .no-print { display: none !important; }
        }
      `}} />
    </div>
  );
}
