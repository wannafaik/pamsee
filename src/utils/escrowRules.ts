import type { CivitasRole, OrderStatus, Product } from '../types/index.ts';

export const ADMIN_MICRO_FEE_FLAT = 1500;
export const CASHOUT_FEE_BANK = 2500;
export const CASHOUT_FEE_EWALLET = 1000;

/**
 * Validasi Kredensial Civitas Academica Universitas Pamulang
 */
export function validateUnpamCredentials(
  role: CivitasRole,
  identifierNumber: string,
  email: string
): { isValid: boolean; errorMessage?: string } {
  const cleanId = identifierNumber.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanId) {
    return { isValid: false, errorMessage: 'Nomor Identitas (NIM/NIDN/NIP) wajib diisi.' };
  }

  // Cek format email kampus Unpam
  const isUnpamEmail = cleanEmail.endsWith('@unpam.ac.id') || cleanEmail.endsWith('@student.unpam.ac.id');
  if (!isUnpamEmail) {
    return { 
      isValid: false, 
      errorMessage: 'Email wajib menggunakan domain kampus Unpam (@student.unpam.ac.id atau @unpam.ac.id).' 
    };
  }

  // Cek nomor identitas berdasarkan peran
  if (role === 'mahasiswa') {
    // NIM Unpam umumnya 12 digit (contoh: 201011400289)
    const isDigitsOnly = /^\d{10,14}$/.test(cleanId);
    if (!isDigitsOnly) {
      return { isValid: false, errorMessage: 'Format NIM Unpam harus terdiri dari 10-14 digit angka.' };
    }
  } else if (role === 'dosen') {
    // NIDN 10 digit angka
    const isDigitsOnly = /^\d{8,12}$/.test(cleanId);
    if (!isDigitsOnly) {
      return { isValid: false, errorMessage: 'Format NIDN/NUP Dosen harus berupa 8-12 digit angka.' };
    }
  } else if (role === 'staf') {
    if (cleanId.length < 5) {
      return { isValid: false, errorMessage: 'ID Pegawai/Staf Unpam minimal 5 karakter.' };
    }
  }

  return { isValid: true };
}

/**
 * Kalkulasi Biaya Transaksi Mikro Escrow Pamsee
 * Skema: Transparan & Terjangkau untuk mahasiswa (Flat Rp 1.500 atau 1.5% max Rp 5.000)
 */
export function calculateEscrowFees(productPrice: number): {
  productPrice: number;
  adminFee: number;
  netSellerAmount: number;
  totalBuyerPays: number;
} {
  if (productPrice <= 0) {
    return { productPrice: 0, adminFee: 0, netSellerAmount: 0, totalBuyerPays: 0 };
  }

  // Biaya proteksi escrow mikro flat Rp 1.500 untuk transaksi < Rp 100.000, atau 1.5% max Rp 5.000
  let adminFee = ADMIN_MICRO_FEE_FLAT;
  if (productPrice >= 100000) {
    adminFee = Math.min(5000, Math.round(productPrice * 0.015));
  }

  const netSellerAmount = productPrice - adminFee;
  const totalBuyerPays = productPrice; // Pembeli bayar harga produk, fee dipotong dari transaksi escrow penjual

  return {
    productPrice,
    adminFee,
    netSellerAmount,
    totalBuyerPays,
  };
}

/**
 * Validasi Transisi Status Pesanan Escrow
 */
export function canTransitionOrderStatus(
  currentStatus: OrderStatus,
  targetStatus: OrderStatus
): boolean {
  const validTransitions: Record<OrderStatus, OrderStatus[]> = {
    MENUNGGU_PEMBAYARAN: ['DANA_DITAHAN_ESCROW', 'SENGKETA_DIBATALKAN'],
    DANA_DITAHAN_ESCROW: ['JANJI_TEMU_COD', 'SENGKETA_DIBATALKAN'],
    JANJI_TEMU_COD: ['PENGECEKAN_FISIK', 'SENGKETA_DIBATALKAN'],
    PENGECEKAN_FISIK: ['SELESAI_DANA_CAIR', 'SENGKETA_DIBATALKAN'],
    SELESAI_DANA_CAIR: [], // Final state
    SENGKETA_DIBATALKAN: [], // Final state
  };

  return validTransitions[currentStatus]?.includes(targetStatus) ?? false;
}

/**
 * Generate 6 digit OTP acak untuk kode serah terima COD
 */
export function generateHandoverOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Format Rupiah
 */
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Urutkan produk berdasarkan status Boost Listing & Waktu
 */
export function sortProductsByPriority(products: Product[]): Product[] {
  const tierWeight: Record<string, number> = {
    Gold: 3,
    Silver: 2,
    Bronze: 1,
  };

  return [...products].sort((a, b) => {
    // Prioritas 1: Boosted
    if (a.isBoosted && !b.isBoosted) return -1;
    if (!a.isBoosted && b.isBoosted) return 1;

    // Prioritas 2: Tier Boost
    if (a.isBoosted && b.isBoosted) {
      const weightA = a.boostTier ? tierWeight[a.boostTier] || 0 : 0;
      const weightB = b.boostTier ? tierWeight[b.boostTier] || 0 : 0;
      if (weightA !== weightB) return weightB - weightA;
    }

    // Prioritas 3: Tanggal dibuat
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}
