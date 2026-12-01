export type CampusId = 'pusat' | 'viktor' | 'witana' | 'serang';

export interface CampusInfo {
  id: CampusId;
  name: string;
  fullName: string;
  address: string;
  meetingPoints: string[];
  color: string;
}

export type CivitasRole = 'mahasiswa' | 'dosen' | 'staf';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: CivitasRole;
  identifierNumber: string; // NIM (e.g., 201011400289) or NIDN (e.g., 0415088901)
  faculty: string;
  studyProgram: string;
  campusId: CampusId;
  avatar: string;
  isVerifiedCivitas: boolean;
  rating: number;
  totalTransactions: number;
  joinedDate: string;
  phoneNumber: string;
}

export type ProductCategory = 
  | 'Buku & Modul Kuliah'
  | 'Elektronik & Gadget'
  | 'Almamater & Praktikum'
  | 'Kos & Hunian'
  | 'Jasa Cetak & Akademik'
  | 'Fashion Kampus'
  | 'Makanan & Snack';

export type ProductCondition = 'Baru' | 'Seperti Baru' | 'Bekas Layak Pakai';

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  category: ProductCategory;
  condition: ProductCondition;
  sellerId: string;
  seller: UserProfile;
  campusId: CampusId;
  preferredMeetingPoints: string[];
  images: string[];
  isAvailable: boolean;
  isBoosted: boolean;
  boostExpiresAt?: string;
  boostTier?: 'Bronze' | 'Silver' | 'Gold';
  createdAt: string;
  viewsCount: number;
}

export type OrderStatus = 
  | 'MENUNGGU_PEMBAYARAN'   // Buyer ordered, waiting for digital payment
  | 'DANA_DITAHAN_ESCROW'   // Payment confirmed, funds held safely in Pamsee Escrow
  | 'JANJI_TEMU_COD'        // Meeting spot & time agreed via chat
  | 'PENGECEKAN_FISIK'      // Buyer & seller meeting at campus, inspecting item
  | 'SELESAI_DANA_CAIR'     // OTP/QR validated, funds released to seller's wallet
  | 'SENGKETA_DIBATALKAN';  // Dispute opened or cancelled, funds refunded

export type PaymentMethod = 'qris' | 'gopay' | 'shopeepay' | 'bca_va' | 'mandiri_va';

export interface Order {
  id: string;
  productId: string;
  product: Product;
  buyerId: string;
  buyer: UserProfile;
  sellerId: string;
  seller: UserProfile;
  amount: number;
  adminFee: number;
  netSellerAmount: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentReference: string;
  handoverOtp: string; // 6-digit OTP for physical verification
  meetingPoint?: string;
  meetingTime?: string;
  createdAt: string;
  updatedAt: string;
  disputeReason?: string;
  disputeCategory?: 'barang_cacat' | 'tidak_sesuai_deskripsi' | 'penjual_tidak_hadir' | 'lainnya';
  disputePhoto?: string;
  notes?: string;
  rating?: number;
  reviewComment?: string;
  reviewedAt?: string;
}

export interface ChatMessage {
  id: string;
  orderId: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  isMeetingProposal?: boolean;
  proposedLocation?: string;
  proposedTime?: string;
}

export interface WalletTransaction {
  id: string;
  type: 'pemasukan_penjualan' | 'escrow_hold' | 'penarikan_dana' | 'biaya_admin' | 'refund_escrow' | 'boost_listing';
  amount: number;
  description: string;
  status: 'berhasil' | 'menunggu' | 'gagal';
  createdAt: string;
  referenceId?: string;
}

export interface UserWallet {
  userId: string;
  availableBalance: number;
  escrowHeldBalance: number;
  totalWithdrawn: number;
  history: WalletTransaction[];
}

export interface BoostPackage {
  id: string;
  name: string;
  days: number;
  price: number;
  tier: 'Bronze' | 'Silver' | 'Gold';
  features: string[];
}
