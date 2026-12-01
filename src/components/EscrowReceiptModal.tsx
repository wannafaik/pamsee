import React from 'react';
import { X, ShieldCheck, Download, Printer, CheckCircle2, Lock } from 'lucide-react';
import { Order } from '../types';
import { formatRupiah } from '../utils/escrowRules';

interface EscrowReceiptModalProps {
  order: Order | null;
  onClose: () => void;
}

export const EscrowReceiptModal: React.FC<EscrowReceiptModalProps> = ({ order, onClose }) => {
  const [copied, setCopied] = React.useState(false);

  if (!order) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Receipt Header */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-amber-400" />
            <span className="text-xs font-bold tracking-wide uppercase">
              Bukti Transaksi Escrow PAMSEE
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Paper Receipt Body */}
        <div className="p-6 bg-slate-50 overflow-y-auto space-y-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4 font-mono text-xs text-slate-800">
            
            {/* Top Brand Logo */}
            <div className="text-center pb-3 border-b border-dashed border-slate-300">
              <h2 className="text-base font-black text-slate-950 tracking-tight font-sans">
                PAMSEE UNPAM
              </h2>
              <p className="text-[10px] text-slate-500 font-sans mt-0.5">
                Pasar Warga Kampus Universitas Pamulang
              </p>
              <p className="text-[10px] text-emerald-700 font-bold mt-1.5">
                RESI SAH REKBER ESCROW
              </p>
            </div>

            {/* Transaction Metadata */}
            <div className="space-y-1.5 text-[11px] tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-500">No. Transaksi</span>
                <span className="font-bold text-slate-900">{order.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Waktu Transaksi</span>
                <span>{new Date(order.createdAt).toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Metode Pembayaran</span>
                <span className="uppercase">{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Kode Serah Terima (OTP)</span>
                <span className="font-bold text-amber-700">{order.handoverOtp}</span>
              </div>
            </div>

            {/* Civitas Parties */}
            <div className="py-2.5 border-t border-b border-dashed border-slate-300 space-y-2 text-[11px]">
              <div>
                <span className="text-slate-500 block text-[10px]">PEMBELI:</span>
                <span className="font-bold">{order.buyer.name}</span>
                <span className="text-slate-500 block text-[10px]">
                  NIM/NIDN: {order.buyer.identifierNumber} · {order.buyer.faculty}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">PENJUAL:</span>
                <span className="font-bold">{order.seller.name}</span>
                <span className="text-slate-500 block text-[10px]">
                  NIM/NIDN: {order.seller.identifierNumber} · {order.seller.faculty}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">TITIK TEMU COD KAMPUS:</span>
                <span className="font-semibold text-blue-900">{order.meetingPoint || 'Lobi Kampus Unpam'}</span>
              </div>
            </div>

            {/* Financial Ledger Breakdown */}
            <div className="space-y-1.5 text-[11px] tabular-nums">
              <div className="flex justify-between">
                <span className="truncate pr-2">{order.product.title.slice(0, 28)}...</span>
                <span className="font-bold">{formatRupiah(order.amount)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Ongkos Kirim COD Kampus</span>
                <span className="text-emerald-700 font-bold">Rp 0 (GRATIS)</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Biaya Escrow Platform</span>
                <span>-{formatRupiah(order.adminFee)}</span>
              </div>
              <div className="pt-2 border-t border-slate-300 flex justify-between text-xs font-bold text-slate-900">
                <span>Net Saldo Penjual</span>
                <span className="text-emerald-700">{formatRupiah(order.netSellerAmount)}</span>
              </div>
            </div>

            {/* Security Guarantee Note */}
            <div className="pt-2 text-center text-[10px] text-slate-400 font-sans leading-tight">
              Transaksi ini dilindungi oleh sistem rekening bersama PAMSEE hingga serah terima fisik selesai di kampus.
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
          >
            Tutup
          </button>
          
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const text = `BUKTI TRANSAKSI ESCROW PAMSEE UNPAM\nNo. Order: ${order.id}\nProduk: ${order.product.title}\nHarga: ${formatRupiah(order.amount)}\nPembeli: ${order.buyer.name} (${order.buyer.identifierNumber})\nPenjual: ${order.seller.name} (${order.seller.identifierNumber})\nTitik Temu: ${order.meetingPoint || 'Lobi Kampus'}`;
                navigator.clipboard.writeText(text);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-slate-600" />
              <span>{copied ? 'Tersalin!' : 'Salin Resi'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                try {
                  window.print();
                } catch (e) {
                  console.log(e);
                }
              }}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Resi</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
