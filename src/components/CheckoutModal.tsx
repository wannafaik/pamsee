import React, { useState } from 'react';
import { 
  X, 
  ShieldCheck, 
  Lock, 
  QrCode, 
  CreditCard, 
  Smartphone, 
  CheckCircle2, 
  Clock, 
  Building2, 
  AlertCircle,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { Order, PaymentMethod, Product, UserProfile } from '../types';
import { CAMPUS_LIST, DEFAULT_PRODUCT_IMAGE } from '../data/mockData';
import { calculateEscrowFees, formatRupiah, generateHandoverOtp } from '../utils/escrowRules';

interface CheckoutModalProps {
  isOpen: boolean;
  product: Product | null;
  onClose: () => void;
  buyer: UserProfile;
  onCreateOrder: (order: Order) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  product,
  onClose,
  buyer,
  onCreateOrder
}) => {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('qris');
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderNotes, setOrderNotes] = useState('');

  if (!isOpen || !product) return null;

  const fees = calculateEscrowFees(product.price);
  const campus = CAMPUS_LIST.find(c => c.id === product.campusId);

  const handleSimulatePayment = () => {
    setIsProcessing(true);

    setTimeout(() => {
      const orderId = `ORD-PAM-${Math.floor(10000 + Math.random() * 90000)}`;
      const otp = generateHandoverOtp();

      const newOrder: Order = {
        id: orderId,
        productId: product.id,
        product,
        buyerId: buyer.id,
        buyer,
        sellerId: product.sellerId,
        seller: product.seller,
        amount: fees.productPrice,
        adminFee: fees.adminFee,
        netSellerAmount: fees.netSellerAmount,
        status: 'DANA_DITAHAN_ESCROW', // Paid instantly, funds held in escrow
        paymentMethod: selectedMethod,
        paymentReference: `${selectedMethod.toUpperCase()}-UNPAM-${Date.now().toString().slice(-6)}`,
        handoverOtp: otp,
        meetingPoint: product.preferredMeetingPoints[0] || 'Lobi Utama Kampus',
        meetingTime: 'Perlu disepakati via chat in-app',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        notes: orderNotes || 'Pertemuan COD di kampus untuk cek fisik barang.',
      };

      setIsProcessing(false);
      onCreateOrder(newOrder);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-xl">
              <Lock className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 className="text-base font-bold">Checkout Escrow Pamsee</h2>
              <p className="text-xs text-blue-100">
                Langkah 1/4: Pembayaran Digital Terproteksi Rekening Bersama
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
          
          {/* Order Summary Item */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center gap-3">
            <img
              src={product.images[0] || DEFAULT_PRODUCT_IMAGE}
              alt={product.title}
              referrerPolicy="no-referrer"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = DEFAULT_PRODUCT_IMAGE;
              }}
              className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-200"
            />
            <div className="min-w-0 flex-1">
              <span className="text-[10px] font-bold text-blue-700 bg-blue-100/70 px-2 py-0.5 rounded">
                {product.category}
              </span>
              <h3 className="text-xs font-bold text-slate-900 truncate mt-1">
                {product.title}
              </h3>
              <p className="text-[11px] text-slate-500">
                Penjual: <span className="font-semibold text-slate-700">{product.seller.name}</span> ({campus?.name.replace('Kampus ', '')})
              </p>
              <div className="text-xs font-extrabold text-blue-700 mt-0.5">
                {formatRupiah(product.price)}
              </div>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-800 block">
              Pilih Metode Pembayaran Digital
            </label>
            <div className="grid grid-cols-2 gap-2">
              
              {/* QRIS */}
              <button
                type="button"
                onClick={() => setSelectedMethod('qris')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  selectedMethod === 'qris'
                    ? 'border-blue-600 bg-blue-50/80 ring-2 ring-blue-500/30'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-slate-900">
                    <QrCode className="w-4 h-4 text-blue-600" />
                    <span>QRIS Real-Time</span>
                  </div>
                  <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded">
                    Instan
                  </span>
                </div>
                <p className="text-[10px] text-slate-500">
                  Scan via BCA Mobile, GoPay, OVO, Dana, ShopeePay
                </p>
              </button>

              {/* GoPay */}
              <button
                type="button"
                onClick={() => setSelectedMethod('gopay')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  selectedMethod === 'gopay'
                    ? 'border-blue-600 bg-blue-50/80 ring-2 ring-blue-500/30'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-slate-900">
                    <Smartphone className="w-4 h-4 text-emerald-600" />
                    <span>GoPay / E-Wallet</span>
                  </div>
                </div>
                <p className="text-[10px] text-slate-500">
                  Direct Deeplink e-wallet terintegrasi
                </p>
              </button>

              {/* BCA Virtual Account */}
              <button
                type="button"
                onClick={() => setSelectedMethod('bca_va')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  selectedMethod === 'bca_va'
                    ? 'border-blue-600 bg-blue-50/80 ring-2 ring-blue-500/30'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-slate-900">
                    <CreditCard className="w-4 h-4 text-indigo-600" />
                    <span>BCA Virtual Account</span>
                  </div>
                </div>
                <p className="text-[10px] text-slate-500">
                  Verifikasi otomatis 24 Jam
                </p>
              </button>

              {/* Mandiri Virtual Account */}
              <button
                type="button"
                onClick={() => setSelectedMethod('mandiri_va')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  selectedMethod === 'mandiri_va'
                    ? 'border-blue-600 bg-blue-50/80 ring-2 ring-blue-500/30'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-slate-900">
                    <CreditCard className="w-4 h-4 text-amber-600" />
                    <span>Mandiri / BRI VA</span>
                  </div>
                </div>
                <p className="text-[10px] text-slate-500">
                  Transfer antar bank bebas biaya
                </p>
              </button>
            </div>
          </div>

          {/* QRIS preview if QRIS selected */}
          {selectedMethod === 'qris' && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col items-center text-center space-y-2">
              <div className="p-2 bg-white rounded-xl shadow-xs border border-slate-200">
                {/* Simulated QR barcode */}
                <div className="w-36 h-36 bg-slate-900 rounded-lg p-2 flex flex-col justify-between text-white">
                  <div className="flex justify-between">
                    <div className="w-8 h-8 border-4 border-white bg-slate-900" />
                    <div className="w-8 h-8 border-4 border-white bg-slate-900" />
                  </div>
                  <div className="text-[9px] font-mono tracking-widest text-center text-amber-400 font-bold">
                    PAMSEE ESCROW QR
                  </div>
                  <div className="flex justify-between items-end">
                    <div className="w-8 h-8 border-4 border-white bg-slate-900" />
                    <div className="text-[8px] font-mono text-slate-300">NIM:{buyer.identifierNumber.slice(0, 6)}</div>
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-slate-500">
                Sistem simulasi gateway Midtrans/Xendit Sandbox terintegrasi.
              </p>
            </div>
          )}

          {/* Catatan untuk Penjual */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Catatan / Permintaan Pertemuan COD:
            </label>
            <input
              type="text"
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              placeholder="Contoh: Tolong bawa kardus dan baterai cadangan untuk tes fungsi"
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
            />
          </div>

          {/* Breakdown Biaya Escrow */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2 text-xs">
            <span className="font-bold text-slate-800 block mb-1">
              Rincian Pembayaran Escrow
            </span>
            <div className="flex justify-between text-slate-600">
              <span>Harga Barang</span>
              <span className="font-semibold text-slate-900">{formatRupiah(fees.productPrice)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Biaya COD Kampus</span>
              <span className="font-bold text-emerald-600">Rp 0 (Bebas Ongkir)</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span className="flex items-center gap-1">
                Biaya Proteksi Escrow Rekber
                <span className="text-[10px] text-blue-600 font-bold">(Mikro-Fee)</span>
              </span>
              <span className="text-slate-500">{formatRupiah(fees.adminFee)} (Dipotong dari Penjual)</span>
            </div>
            <div className="pt-2 border-t border-slate-200 flex justify-between font-extrabold text-sm text-slate-900">
              <span>Total yang Dibayar Pembeli</span>
              <span className="text-blue-700 text-base">{formatRupiah(fees.totalBuyerPays)}</span>
            </div>
          </div>

          {/* Escrow Banner Safety */}
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-2.5 text-xs text-emerald-900">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">100% Proteksi Dana Escrow Pamsee</span>
              <p className="text-[11px] text-emerald-800 mt-0.5">
                Dana tidak akan ditransfer ke penjual sampai Anda bertemu di kampus dan memvalidasi kondisi fisik barang dengan kode OTP serah terima.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            disabled={isProcessing}
            className="px-4 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Batal
          </button>

          <button
            onClick={handleSimulatePayment}
            disabled={isProcessing}
            className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-2"
          >
            {isProcessing ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Memproses Escrow...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4 text-amber-300" />
                <span>Bayar Sekarang & Tahan di Escrow</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
