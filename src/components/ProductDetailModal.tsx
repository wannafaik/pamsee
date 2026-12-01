import React, { useState } from 'react';
import {
  X,
  MapPin,
  ShieldCheck,
  Star,
  Lock,
  ShoppingBag,
  ArrowRight
} from 'lucide-react';
import { Product, UserProfile } from '../types';
import { CAMPUS_LIST, DEFAULT_PRODUCT_IMAGE } from '../data/mockData';
import { formatRupiah } from '../utils/escrowRules';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onProceedToCheckout: (product: Product) => void;
  currentUser: UserProfile;
  onManageInSeller?: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onProceedToCheckout,
  currentUser,
  onManageInSeller
}) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  if (!product) return null;

  const campus = CAMPUS_LIST.find(c => c.id === product.campusId);
  const isOwner = currentUser.id === product.sellerId;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header Bar */}
        <div className="p-4 sm:px-6 bg-white border-b border-slate-200 flex items-center justify-between">
          <div>
            <span className="text-sm font-bold text-slate-900 block">
              Detail Produk Civitas Unpam
            </span>
            <span className="text-xs text-slate-500">
              Transaksi dilindungi sistem Rekening Bersama COD Kampus
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Detail Produk"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6">
          {/* Main Grid: Images + Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left: Gallery */}
            <div className="space-y-2.5">
              <div className="relative aspect-4/3 rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                <img
                  src={product.images[activeImageIndex] || product.images[0] || DEFAULT_PRODUCT_IMAGE}
                  alt={product.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = DEFAULT_PRODUCT_IMAGE;
                  }}
                />
              </div>

              {/* Thumbnails if multiple */}
              {product.images.length > 1 && (
                <div className="flex items-center gap-2">
                  {product.images.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      className={`w-16 h-14 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                        activeImageIndex === idx
                          ? 'border-blue-600 shadow-xs'
                          : 'border-slate-200 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img}
                        alt=""
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = DEFAULT_PRODUCT_IMAGE;
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Info, Price, Seller */}
            <div className="space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 mb-1.5">
                  {product.isBoosted && (
                    <>
                      <span className="font-semibold text-amber-700">Unggulan</span>
                      <span aria-hidden="true">·</span>
                    </>
                  )}
                  <span className="font-medium text-blue-700">{product.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>Kondisi {product.condition}</span>
                </div>

                <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
                  {product.title}
                </h1>

                <div className="mt-3 p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-baseline justify-between">
                  <div>
                    <span className="text-[11px] font-medium text-slate-500 block">
                      Harga COD Kampus (0% Ongkir)
                    </span>
                    <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
                      {formatRupiah(product.price)}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-emerald-700">
                    Escrow Aktif
                  </span>
                </div>
              </div>

              {/* Verified Seller Box */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-600">Penjual Civitas</span>
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-medium text-xs">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Terverifikasi Unpam
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <img
                    src={product.seller.avatar}
                    alt={product.seller.name}
                    className="w-11 h-11 rounded-xl object-cover border border-slate-200"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {product.seller.name}
                    </p>
                    <p className="text-xs text-slate-600 truncate">
                      {product.seller.faculty} · {product.seller.studyProgram}
                    </p>
                    <p className="text-[11px] text-slate-400 font-mono tabular-nums">
                      NIM/NIDN: {product.seller.identifierNumber}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 text-xs text-slate-500 border-t border-slate-200/80">
                  <div className="flex items-center gap-1 tabular-nums">
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                    <span className="font-bold text-slate-800">{product.seller.rating}</span>
                    <span>({product.seller.totalTransactions} transaksi selesai)</span>
                  </div>
                  <span>Sejak {product.seller.joinedDate}</span>
                </div>
              </div>

              {/* Campus Meeting Point Info */}
              <div className="p-3.5 bg-amber-50/60 border border-amber-200/80 rounded-xl">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">
                      Lokasi COD: {campus?.fullName}
                    </span>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Titik temu rekomendasi: {product.preferredMeetingPoints.join(', ')}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Description Section */}
          <div className="border-t border-slate-200 pt-4 space-y-2">
            <h2 className="text-sm font-bold text-slate-900">
              Deskripsi & Kondisi Barang
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line bg-slate-50 p-4 rounded-xl border border-slate-200/80">
              {product.description}
            </p>
          </div>

          {/* Escrow Protection Explanation Guarantee */}
          <div className="p-4 bg-slate-900 text-white rounded-xl space-y-3">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-400" />
              <h3 className="text-xs sm:text-sm font-bold">
                Alur Proteksi Rekening Bersama PAMSEE
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs text-slate-300">
              <div className="bg-slate-800/90 p-2.5 rounded-lg border border-slate-700">
                <span className="font-bold text-white block mb-0.5">1. Bayar ke Escrow</span>
                <span>Dana ditahan aman di sistem, bukan langsung ke penjual.</span>
              </div>
              <div className="bg-slate-800/90 p-2.5 rounded-lg border border-slate-700">
                <span className="font-bold text-white block mb-0.5">2. Ketemuan di Kampus</span>
                <span>Sepakati titik temu aman di lobi, kantin, atau perpustakaan.</span>
              </div>
              <div className="bg-slate-800/90 p-2.5 rounded-lg border border-slate-700">
                <span className="font-bold text-white block mb-0.5">3. Cek Fisik Barang</span>
                <span>Periksa kondisi barang secara langsung sebelum serah terima.</span>
              </div>
              <div className="bg-slate-800/90 p-2.5 rounded-lg border border-slate-700">
                <span className="font-bold text-white block mb-0.5">4. Sebutkan PIN OTP</span>
                <span>Dana baru cair ke penjual setelah PIN OTP 6-digit diverifikasi.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:px-6 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <div>
            <span className="text-xs text-slate-500 block">Harga Barang</span>
            <span className="text-lg font-extrabold text-slate-900 tabular-nums">
              {formatRupiah(product.price)}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            >
              Tutup
            </button>

            {isOwner ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onManageInSeller) onManageInSeller();
                }}
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <span>Kelola di Etalase Saya</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : !product.isAvailable ? (
              <div className="px-4 py-2.5 bg-slate-200 text-slate-600 text-xs font-bold rounded-xl border border-slate-300 flex items-center gap-1.5 cursor-not-allowed">
                <span>Barang Ini Telah Terjual</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onProceedToCheckout(product)}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Beli Sekarang (Escrow Aman)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
