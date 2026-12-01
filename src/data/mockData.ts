import { BoostPackage, CampusInfo, Order, Product, ProductCategory, UserProfile, UserWallet } from '../types';
import laptopCodingImg from '../assets/images/product_laptop_coding_1796044284247.jpg';
import campusTextbooksImg from '../assets/images/product_campus_textbooks_1796044284523.jpg';
import universityBlazerImg from '../assets/images/product_university_blazer_1796044284033.jpg';
import scientificCalculatorImg from '../assets/images/product_scientific_calculator_1796044284834.jpg';
import hardcoverThesisImg from '../assets/images/product_hardcover_thesis_1796044287805.jpg';

export const CAMPUS_LIST: CampusInfo[] = [
  {
    id: 'pusat',
    name: 'Kampus Pusat (Surya Kencana)',
    fullName: 'Universitas Pamulang Kampus 1 (Pusat)',
    address: 'Jl. Surya Kencana No. 1, Pamulang Barat, Tangerang Selatan',
    meetingPoints: [
      'Lobi Utama Gedung A (Depan Rektorat)',
      'Perpustakaan Pusat Lantai 2',
      'Kantin Belakang Gedung B',
      'Gazebo Taman Gedung C',
      'Area Parkir Motor Utama'
    ],
    color: 'emerald'
  },
  {
    id: 'viktor',
    name: 'Kampus Viktor (Puspitek)',
    fullName: 'Universitas Pamulang Kampus 2 (Viktor)',
    address: 'Jl. Raya Puspitek No. 46, Buaran, Serpong, Tangerang Selatan',
    meetingPoints: [
      'Lobi Megah Gedung Viktor Lantai 1',
      'Kantin Basement Viktor Area Depan',
      'Area Dropzone Gerbang Utama Viktor',
      'Gazebo Sayap Kanan Gedung Viktor',
      'Depan ATM Center Viktor'
    ],
    color: 'blue'
  },
  {
    id: 'witana',
    name: 'Kampus Witana Harja',
    fullName: 'Universitas Pamulang Kampus 3 (Witana Harja)',
    address: 'Jl. Witana Harja No. 18B, Pamulang Barat, Tangerang Selatan',
    meetingPoints: [
      'Gazebo Lapangan Witana Harja',
      'Lobi Gedung Akademik Witana',
      'Kantin Mahasiswa Witana Harja',
      'Pos Satpam Gerbang Depan'
    ],
    color: 'amber'
  },
  {
    id: 'serang',
    name: 'Kampus Unpam Serang',
    fullName: 'Universitas Pamulang Kampus 4 (Serang)',
    address: 'Jl. Raya Serang - Cilegon Km. 8, Kramatwatu, Serang, Banten',
    meetingPoints: [
      'Lobi Rektorat Kampus Serang',
      'Kafetaria Mahasiswa Kampus Serang',
      'Halte Depan Gerbang Utama Kampus Serang',
      'Plaza Gedung Kuliah Terpadu'
    ],
    color: 'indigo'
  }
];

export const createAvatarSvg = (initials: string, bg: string, fg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><rect width="120" height="120" rx="24" fill="${bg}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="700" font-size="42" fill="${fg}">${initials}</text></svg>`
  )}`;

export const formatShortUserName = (user: Pick<UserProfile, 'name'>, mode: 'first' | 'two' = 'first'): string => {
  if (user.name.startsWith('Dr. Ir. Wahyu')) return 'Dr. Wahyu';
  const parts = user.name.trim().split(/\s+/);
  if (mode === 'two') return parts.slice(0, 2).join(' ');
  return parts[0] || user.name;
};

const escapeXml = (str: string) =>
  str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const createProductIllustrationSvg = (title: string, subtitle: string, bg1: string, bg2: string, accent: string) => {
  const safeTitle = escapeXml(title);
  const safeSubtitle = escapeXml(subtitle);
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bg1}"/>
          <stop offset="100%" stop-color="${bg2}"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g)"/>
      <circle cx="650" cy="140" r="180" fill="${accent}" fill-opacity="0.14"/>
      <circle cx="150" cy="480" r="220" fill="${accent}" fill-opacity="0.1"/>
      <rect x="88" y="150" width="624" height="300" rx="28" fill="#ffffff" fill-opacity="0.96"/>
      <rect x="330" y="196" width="140" height="44" rx="12" fill="${bg2}"/>
      <text x="400" y="224" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="15" fill="${accent}" letter-spacing="1.5">PRODUK KAMPUS</text>
      <text x="400" y="298" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="32" fill="#0f172a">${safeTitle}</text>
      <text x="400" y="346" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="600" font-size="19" fill="#475569">${safeSubtitle}</text>
      <line x1="260" y1="386" x2="540" y2="386" stroke="#e2e8f0" stroke-width="2"/>
      <text x="400" y="418" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="700" font-size="14" fill="${accent}">PAMSEE UNPAM · COD KAMPUS</text>
    </svg>`
  )}`;
};

export const DEFAULT_PRODUCT_IMAGE = campusTextbooksImg;

export const PRODUCT_IMAGE_PRESETS: { id: string; label: string; category: ProductCategory; url: string }[] = [
  { id: 'books', label: 'Buku & Modul', category: 'Buku & Modul Kuliah', url: campusTextbooksImg },
  { id: 'laptop', label: 'Laptop Kuliah', category: 'Elektronik & Gadget', url: laptopCodingImg },
  { id: 'calculator', label: 'Kalkulator Ilmiah', category: 'Elektronik & Gadget', url: scientificCalculatorImg },
  { id: 'blazer', label: 'Jas Almamater', category: 'Almamater & Praktikum', url: universityBlazerImg },
  { id: 'thesis', label: 'Cetak Hardcover TA', category: 'Jasa Cetak & Akademik', url: hardcoverThesisImg },
];

export const getPresetImageForCategory = (category: ProductCategory): string => {
  const match = PRODUCT_IMAGE_PRESETS.find(item => item.category === category);
  return match ? match.url : DEFAULT_PRODUCT_IMAGE;
};

export const MOCK_USERS: UserProfile[] = [
  {
    id: 'usr_siti',
    name: 'Siti Nurhaliza',
    email: 'siti.nurhaliza20@student.unpam.ac.id',
    role: 'mahasiswa',
    identifierNumber: '201011400289',
    faculty: 'Teknik',
    studyProgram: 'Teknik Informatika (S1)',
    campusId: 'viktor',
    avatar: createAvatarSvg('SN', '#DBEAFE', '#1D4ED8'),
    isVerifiedCivitas: true,
    rating: 4.9,
    totalTransactions: 14,
    joinedDate: 'September 2023',
    phoneNumber: '081298765432'
  },
  {
    id: 'usr_budi',
    name: 'Budi Prasetyo',
    email: 'budi.prasetyo19@student.unpam.ac.id',
    role: 'mahasiswa',
    identifierNumber: '191011200145',
    faculty: 'Ekonomi dan Bisnis',
    studyProgram: 'Manajemen (S1)',
    campusId: 'pusat',
    avatar: createAvatarSvg('BP', '#E0E7FF', '#4338CA'),
    isVerifiedCivitas: true,
    rating: 4.8,
    totalTransactions: 28,
    joinedDate: 'Agustus 2022',
    phoneNumber: '081312345678'
  },
  {
    id: 'usr_wahyu',
    name: 'Dr. Ir. Wahyu Hidayat, M.Kom',
    email: 'wahyu.hidayat@unpam.ac.id',
    role: 'dosen',
    identifierNumber: '0415088901',
    faculty: 'Ilmu Komputer & Teknik',
    studyProgram: 'Teknik Informatika (S1/S2)',
    campusId: 'viktor',
    avatar: createAvatarSvg('WH', '#D1FAE5', '#047857'),
    isVerifiedCivitas: true,
    rating: 5.0,
    totalTransactions: 7,
    joinedDate: 'Januari 2021',
    phoneNumber: '081188992211'
  },
  {
    id: 'usr_rina',
    name: 'Rina Anggraini',
    email: 'rina.anggraini21@student.unpam.ac.id',
    role: 'mahasiswa',
    identifierNumber: '211011500732',
    faculty: 'Hukum',
    studyProgram: 'Ilmu Hukum (S1)',
    campusId: 'witana',
    avatar: createAvatarSvg('RA', '#FEF3C7', '#B45309'),
    isVerifiedCivitas: true,
    rating: 4.7,
    totalTransactions: 9,
    joinedDate: 'Maret 2024',
    phoneNumber: '085712398711'
  }
];

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'prd_1',
    title: 'Laptop ASUS VivoBook 14 Core i5 RAM 16GB SSD 512GB (Mulus Koding Skripsi)',
    description: 'Dijual santai karena baru upgrade laptop kantor. Kondisi mulus 95%, baterai awet 4-5 jam, charger original bawaan lengkap box. Sangat mumpuni untuk koding tugas akhir, VSCode, Android Studio & Canva. Siap COD di Lobi Viktor atau Kantin Viktor.',
    price: 4850000,
    category: 'Elektronik & Gadget',
    condition: 'Seperti Baru',
    sellerId: 'usr_budi',
    seller: MOCK_USERS[1],
    campusId: 'pusat',
    preferredMeetingPoints: ['Lobi Utama Gedung A (Depan Rektorat)', 'Perpustakaan Pusat Lantai 2', 'Lobi Megah Gedung Viktor Lantai 1'],
    images: [
      laptopCodingImg
    ],
    isAvailable: true,
    isBoosted: true,
    boostTier: 'Gold',
    createdAt: '2026-10-12T14:30:00Z',
    viewsCount: 142
  },
  {
    id: 'prd_2',
    title: 'Paket Bundel Modul Kuliah Pemrograman Web & Struktur Data Unpam Semester 3 & 4',
    description: 'Kumpulan modul resmi cetak lengkap dengan coretan rangkuman rumus & kisi-kisi UTS/UAS Pak Dosen. Sangat membantu untuk yang mau lulus matkul praktikum dengan nilai A. Kertas bersih, jilid rapi spiral kawat.',
    price: 65000,
    category: 'Buku & Modul Kuliah',
    condition: 'Seperti Baru',
    sellerId: 'usr_siti',
    seller: MOCK_USERS[0],
    campusId: 'viktor',
    preferredMeetingPoints: ['Lobi Megah Gedung Viktor Lantai 1', 'Kantin Basement Viktor Area Depan'],
    images: [
      campusTextbooksImg
    ],
    isAvailable: true,
    isBoosted: true,
    boostTier: 'Silver',
    createdAt: '2026-10-13T09:15:00Z',
    viewsCount: 89
  },
  {
    id: 'prd_3',
    title: 'Jas Almamater Unpam Asli Ukuran L (Hanya Dipakai Saat Ospek & Sidang)',
    description: 'Jas almamater resmi warna biru khas Universitas Pamulang logo bordir timbul. Ukuran L pria/wanita, kain tebal kancing kuningan utuh tanpa cacat. Bersih wangi siap pakai untuk maba atau keperluan sidang skripsi.',
    price: 95000,
    category: 'Almamater & Praktikum',
    condition: 'Seperti Baru',
    sellerId: 'usr_budi',
    seller: MOCK_USERS[1],
    campusId: 'pusat',
    preferredMeetingPoints: ['Lobi Utama Gedung A (Depan Rektorat)', 'Area Parkir Motor Utama'],
    images: [
      universityBlazerImg
    ],
    isAvailable: true,
    isBoosted: false,
    createdAt: '2026-10-14T08:00:00Z',
    viewsCount: 65
  },
  {
    id: 'prd_4',
    title: 'Kalkulator Ilmiah Casio fx-991EX ClassWiz Original (Wajib Praktikum Teknik & Statistik)',
    description: 'Kalkulator scientific legendaris matriks, turunan, integral & statistik 552 fungsi display resolusi tinggi. Layar jernih fungsi tombol 100% responsif. Sudah termasuk protective hardcase bawaan.',
    price: 210000,
    category: 'Elektronik & Gadget',
    condition: 'Bekas Layak Pakai',
    sellerId: 'usr_siti',
    seller: MOCK_USERS[0],
    campusId: 'viktor',
    preferredMeetingPoints: ['Gazebo Sayap Kanan Gedung Viktor', 'Kantin Basement Viktor Area Depan'],
    images: [
      scientificCalculatorImg
    ],
    isAvailable: true,
    isBoosted: true,
    boostTier: 'Bronze',
    createdAt: '2026-10-11T11:20:00Z',
    viewsCount: 110
  },
  {
    id: 'prd_6',
    title: 'Jasa Cetak Kilat Hardcover Skripsi, Tesis & Jurnal Sesuai Pedoman TA Unpam',
    description: 'Melayani cetak express kilat 1 hari jadi. Hardcover beludru/emboss warna biru laut sesuai ketentuan fakultas Unpam, tinta laser tajam anti luntur. Bonus CD case dan pita pembatas buku.',
    price: 45000,
    category: 'Jasa Cetak & Akademik',
    condition: 'Baru',
    sellerId: 'usr_budi',
    seller: MOCK_USERS[1],
    campusId: 'pusat',
    preferredMeetingPoints: ['Lobi Utama Gedung A (Depan Rektorat)', 'Gazebo Taman Gedung C'],
    images: [
      hardcoverThesisImg
    ],
    isAvailable: true,
    isBoosted: false,
    createdAt: '2026-10-13T19:00:00Z',
    viewsCount: 75
  },
  {
    id: 'prd_7',
    title: 'Snack Basreng Renyah Daun Jeruk & Makaroni Balado Pedas Mahasiswa (150gr)',
    description: 'Produk cemilan bikinan sendiri anak kos Unpam Witana Harja. Bumbu melimpah rempah daun jeruk asli, halal higienis tanpa pengawet. Cocok buat temen begadang ngerjain tugas kuliah. Bisa COD di lobi kampus!',
    price: 15000,
    category: 'Makanan & Snack',
    condition: 'Baru',
    sellerId: 'usr_rina',
    seller: MOCK_USERS[3],
    campusId: 'witana',
    preferredMeetingPoints: ['Gazebo Lapangan Witana Harja', 'Lobi Gedung Akademik Witana'],
    images: [
      createProductIllustrationSvg('Basreng & Makaroni Kampus', 'Kemasan Pouch 150gr · Higienis & Pedas Daun Jeruk', '#FFFBEB', '#FEF3C7', '#D97706')
    ],
    isAvailable: true,
    isBoosted: false,
    createdAt: '2026-10-14T10:15:00Z',
    viewsCount: 94
  },
  {
    id: 'prd_8',
    title: 'Sepeda Lipat Polygon Urbano 3 Ringan untuk Mobilitas Mahasiswa Kampus Serang',
    description: 'Sepeda lipat 20 inch operan gigi 7 speed Shimano masih sangat halus. Rem pakem, ban tebal, cat hijau army mulus. Praktis dilipat bisa dibawa masuk ke ruangan atau disimpan di kosan.',
    price: 1350000,
    category: 'Fashion Kampus',
    condition: 'Seperti Baru',
    sellerId: 'usr_wahyu',
    seller: MOCK_USERS[2],
    campusId: 'serang',
    preferredMeetingPoints: ['Lobi Rektorat Kampus Serang', 'Halte Depan Gerbang Utama Kampus Serang'],
    images: [
      createProductIllustrationSvg('Polygon Urbano 3 (20 Inch)', '7-Speed Shimano · Siap COD Kampus Serang', '#EFF6FF', '#DBEAFE', '#2563EB')
    ],
    isAvailable: true,
    isBoosted: false,
    createdAt: '2026-10-09T09:00:00Z',
    viewsCount: 155
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ORD-PAM-88912',
    productId: 'prd_4',
    product: MOCK_PRODUCTS.find(p => p.id === 'prd_4')!,
    buyerId: 'usr_budi',
    buyer: MOCK_USERS[1],
    sellerId: 'usr_siti',
    seller: MOCK_USERS[0],
    amount: 210000,
    adminFee: 3150,
    netSellerAmount: 206850,
    status: 'JANJI_TEMU_COD',
    paymentMethod: 'qris',
    paymentReference: 'QRIS-UNPAM-9918237',
    handoverOtp: '482915',
    meetingPoint: 'Lobi Megah Gedung Viktor Lantai 1',
    meetingTime: 'Besok, Pukul 13:30 WIB (Setelah Kuliah Pemrograman)',
    createdAt: '2026-10-14T15:20:00Z',
    updatedAt: '2026-10-14T15:35:00Z',
    notes: 'Pembeli minta bawa dus dan baterai cadangan saat cek fisik.'
  },
  {
    id: 'ORD-PAM-77301',
    productId: 'prd_3',
    product: MOCK_PRODUCTS.find(p => p.id === 'prd_3')!,
    buyerId: 'usr_siti',
    buyer: MOCK_USERS[0],
    sellerId: 'usr_budi',
    seller: MOCK_USERS[1],
    amount: 95000,
    adminFee: 1500,
    netSellerAmount: 93500,
    status: 'DANA_DITAHAN_ESCROW',
    paymentMethod: 'bca_va',
    paymentReference: 'BCAVA-UNPAM-773019',
    handoverOtp: '619284',
    meetingPoint: 'Lobi Utama Gedung A (Depan Rektorat)',
    meetingTime: 'Lusa, Pukul 10:00 WIB di Perpustakaan',
    createdAt: '2026-10-14T16:45:00Z',
    updatedAt: '2026-10-14T16:45:00Z',
    notes: 'Mau dicoba ukuran jasnya di lobi sebelum konfirmasi.'
  }
];

export const INITIAL_WALLETS: Record<string, UserWallet> = {
  usr_siti: {
    userId: 'usr_siti',
    availableBalance: 485000,
    escrowHeldBalance: 206850,
    totalWithdrawn: 1250000,
    history: [
      {
        id: 'tx_1',
        type: 'escrow_hold',
        amount: 206850,
        description: 'Dana ditahan Escrow: Penjualan Kalkulator Casio (ORD-PAM-88912)',
        status: 'menunggu',
        createdAt: '2026-10-14T15:20:00Z',
        referenceId: 'ORD-PAM-88912'
      },
      {
        id: 'tx_2',
        type: 'pemasukan_penjualan',
        amount: 145000,
        description: 'Pencairan Escrow: Modul Bahasa Inggris Semester 2',
        status: 'berhasil',
        createdAt: '2026-10-12T11:00:00Z'
      },
      {
        id: 'tx_3',
        type: 'penarikan_dana',
        amount: 500000,
        description: 'Cashout ke Bank BCA (No. Rek 8820391290)',
        status: 'berhasil',
        createdAt: '2026-10-10T14:40:00Z'
      }
    ]
  },
  usr_budi: {
    userId: 'usr_budi',
    availableBalance: 840000,
    escrowHeldBalance: 93500,
    totalWithdrawn: 3400000,
    history: [
      {
        id: 'tx_b0',
        type: 'escrow_hold',
        amount: 93500,
        description: 'Dana ditahan Escrow: Penjualan Jas Almamater (ORD-PAM-77301)',
        status: 'menunggu',
        createdAt: '2026-10-14T16:45:00Z',
        referenceId: 'ORD-PAM-77301'
      },
      {
        id: 'tx_b1',
        type: 'pemasukan_penjualan',
        amount: 850000,
        description: 'Pencairan Escrow: Monitor LG 24 Inch',
        status: 'berhasil',
        createdAt: '2026-10-11T16:20:00Z'
      },
      {
        id: 'tx_b2',
        type: 'boost_listing',
        amount: 10000,
        description: 'Pembelian Boost Listing Paket Gold (Laptop Asus)',
        status: 'berhasil',
        createdAt: '2026-10-12T14:30:00Z'
      }
    ]
  },
  usr_wahyu: {
    userId: 'usr_wahyu',
    availableBalance: 1350000,
    escrowHeldBalance: 0,
    totalWithdrawn: 2500000,
    history: [
      {
        id: 'tx_w1',
        type: 'pemasukan_penjualan',
        amount: 1350000,
        description: 'Penjualan Buku Referensi Dosen & Riset Informatika',
        status: 'berhasil',
        createdAt: '2026-10-08T10:00:00Z'
      }
    ]
  },
  usr_rina: {
    userId: 'usr_rina',
    availableBalance: 320000,
    escrowHeldBalance: 0,
    totalWithdrawn: 600000,
    history: [
      {
        id: 'tx_r1',
        type: 'pemasukan_penjualan',
        amount: 180000,
        description: 'Penjualan 12x Snack Mahasiswa Basreng & Makaroni',
        status: 'berhasil',
        createdAt: '2026-10-09T14:00:00Z'
      }
    ]
  }
};

export const BOOST_PACKAGES: BoostPackage[] = [
  {
    id: 'boost_bronze',
    name: 'Paket Kampus Bronze',
    days: 1,
    price: 3000,
    tier: 'Bronze',
    features: [
      'Highlight pada katalog kampus',
      'Prioritas di atas listing reguler',
      'Aktif selama 24 Jam'
    ]
  },
  {
    id: 'boost_silver',
    name: 'Paket Populer Silver',
    days: 3,
    price: 5000,
    tier: 'Silver',
    features: [
      'Prioritas di 5 teratas pencarian kampus',
      'Aktif selama 3 Hari penuh',
      'Rekomendasi ke pembeli satu kampus'
    ]
  },
  {
    id: 'boost_gold',
    name: 'Paket Utama Gold',
    days: 7,
    price: 10000,
    tier: 'Gold',
    features: [
      'Urutan teratas di semua filter kategori & kampus',
      'Label Unggulan di halaman utama',
      'Aktif selama 7 Hari penuh'
    ]
  }
];
