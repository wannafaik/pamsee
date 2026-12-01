import React, { useState } from 'react';
import { 
  X, 
  ShieldCheck, 
  ChevronRight, 
  ChevronLeft, 
  Store, 
  CreditCard, 
  MapPin, 
  KeyRound, 
  Wallet, 
  Sparkles,
  ArrowRight
} from 'lucide-react';

interface WalkthroughModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateTab: (tab: 'catalog' | 'orders' | 'seller' | 'wallet' | 'architecture') => void;
}

export const WalkthroughModal: React.FC<WalkthroughModalProps> = ({
  isOpen,
  onClose,
  onNavigateTab
}) => {
  const [currentStep, setCurrentStep] = useState(0);

  if (!isOpen) return null;

  const steps = [
    {
      title: '1. Autentikasi Kredensial Civitas Unpam',
      badge: 'Zero-Trust Campus Security',
      icon: ShieldCheck,
      color: 'blue',
      description: 'Hanya mahasiswa aktif (NIM 10-14 digit), dosen (NIDN), dan staf dengan email @student.unpam.ac.id atau @unpam.ac.id yang dapat bertransaksi. Mencegah akun anonim dan penipuan di kampus.',
      highlights: [
        'Validasi otomatis NIM/NIDN & domain email Unpam',
        'Pilihan basis kampus (Pusat, Viktor, Witana Harja, Serang)',
        'Badge verifikasi hijau di profil dan listing produk'
      ],
      actionLabel: 'Lihat Profil Civitas',
      actionTab: 'catalog' as const
    },
    {
      title: '2. Hyperlocal Marketplace & Titik Temu Kampus',
      badge: '0% Ongkir COD',
      icon: Store,
      color: 'amber',
      description: 'Jelajahi buku modul kuliah, jas almamater, kalkulator praktikum, laptop tugas akhir, hingga jasa cetak di 4 kampus Unpam. Tersedia fitur pencarian cerdas & filter kondisi barang.',
      highlights: [
        'Filter spesifik area kampus (Pusat, Viktor, Witana, Serang)',
        'Spot rekomendasi titik temu aman (Lobi, Kantin, Gazebo)',
        'Highlight produk bersponsor dengan Boost Listing'
      ],
      actionLabel: 'Eksplorasi Katalog',
      actionTab: 'catalog' as const
    },
    {
      title: '3. Transaksi Escrow Digital (Rekening Bersama)',
      badge: 'Uang 100% Aman di Vault',
      icon: CreditCard,
      color: 'indigo',
      description: 'Pembeli membayar lewat QRIS Real-time atau Virtual Account (BCA/Mandiri/BRI/BNI). Uang tidak langsung masuk ke rekening penjual, melainkan ditahan di rekening bersama aman (Escrow Pamsee).',
      highlights: [
        'Simulasi pembayaran digital instan dengan QRIS Dinamis',
        'Biaya mikro platform terjangkau mahasiswa (Flat Rp 1.500)',
        'Jaminan 100% dana aman jika barang tidak sesuai'
      ],
      actionLabel: 'Coba Checkout Produk',
      actionTab: 'catalog' as const
    },
    {
      title: '4. In-App Chat, Janji Temu & Pengecekan Fisik',
      badge: 'Bebas Ongkos Kirim',
      icon: MapPin,
      color: 'purple',
      description: 'Gunakan chat internal untuk menentukan jam dan lokasi COD bebas ongkir di area kampus (misal: Lobi Viktor Lantai 1). Bertemu langsung dan uji kelayakan barang secara fisik.',
      highlights: [
        'Preset lokasi titik temu resmi di dalam kampus',
        'Chat real-time tanpa perlu membagikan nomor pribadi',
        'Status interaktif: Dana di Escrow -> Janji Temu -> Cek Fisik'
      ],
      actionLabel: 'Buka Pelacak Pesanan & Chat',
      actionTab: 'orders' as const
    },
    {
      title: '5. Validasi OTP / Scan QR & Pencairan ke Dompet',
      badge: 'Instant Handover Settlement',
      icon: KeyRound,
      color: 'emerald',
      description: 'Setelah barang dipastikan cocok, pembeli memberikan 6-digit OTP rahasia atau penjual melakukan scan QR. Saldo escrow seketika dilepas ke Dompet Digital penjual dan siap ditarik via BI-FAST.',
      highlights: [
        'Scanner QR kamera real-time untuk serah terima instan',
        'Penarikan saldo (Cashout) ke 140+ bank dan e-wallet',
        'Opsi resolusi sengketa jika barang cacat (dana langsung refund)'
      ],
      actionLabel: 'Lihat Dompet & Saldo',
      actionTab: 'wallet' as const
    }
  ];

  const active = steps[currentStep];
  const Icon = active.icon;

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-white/10 rounded-xl">
              <Sparkles className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 className="text-base font-bold">Panduan Alur UI/UX PAMSEE</h2>
              <p className="text-xs text-blue-100">
                Langkah {currentStep + 1} dari {steps.length} • Marketplace Hyperlocal Unpam
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          
          {/* Step Pill */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold px-3 py-1 bg-amber-100 text-amber-900 rounded-full">
              {active.badge}
            </span>
            <div className="flex gap-1.5">
              {steps.map((_, idx) => (
                <div
                  key={idx}
                  className={`w-2.5 h-2.5 rounded-full transition-all ${
                    currentStep === idx
                      ? 'w-6 bg-blue-600'
                      : currentStep > idx
                      ? 'bg-emerald-500'
                      : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Title & Icon */}
          <div className="flex items-start gap-4">
            <div className="p-3.5 bg-blue-50 text-blue-600 rounded-2xl shrink-0 border border-blue-100">
              <Icon className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 leading-snug">
                {active.title}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed mt-1">
                {active.description}
              </p>
            </div>
          </div>

          {/* Highlights checklist */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
            <span className="text-xs font-bold text-slate-700 block">
              Fitur Utama UI/UX:
            </span>
            <ul className="space-y-1.5">
              {active.highlights.map((item, i) => (
                <li key={i} className="flex items-center gap-2 text-xs text-slate-700">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <button
            onClick={handlePrev}
            disabled={currentStep === 0}
            className={`px-3.5 py-2 border border-slate-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 ${
              currentStep === 0 
                ? 'opacity-40 cursor-not-allowed text-slate-400' 
                : 'text-slate-700 hover:bg-slate-100 cursor-pointer'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Sebelumnya</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onNavigateTab(active.actionTab);
                onClose();
              }}
              className="px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold rounded-xl cursor-pointer"
            >
              {active.actionLabel}
            </button>

            <button
              onClick={handleNext}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer flex items-center gap-1.5"
            >
              <span>{currentStep === steps.length - 1 ? 'Mulai Eksplorasi' : 'Selanjutnya'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
