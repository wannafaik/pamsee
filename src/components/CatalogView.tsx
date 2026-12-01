import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Heart, 
  Star, 
  PackageOpen, 
  Compass, 
  HelpCircle, 
  Plus, 
  UserCheck 
} from 'lucide-react';
import { CampusId, Product, ProductCategory, ProductCondition, UserProfile } from '../types';
import { CAMPUS_LIST, MOCK_USERS, DEFAULT_PRODUCT_IMAGE, formatShortUserName } from '../data/mockData';
import { formatRupiah, sortProductsByPriority } from '../utils/escrowRules';

interface CatalogViewProps {
  products: Product[];
  selectedCampus: CampusId | 'all';
  setSelectedCampus: (campus: CampusId | 'all') => void;
  onSelectProduct: (product: Product) => void;
  onOpenCreateModal: () => void;
  currentUser: UserProfile;
  users?: UserProfile[];
  onSwitchUser?: (user: UserProfile) => void;
  onOpenCreateProfile?: () => void;
  wishlistIds?: string[];
  onToggleWishlist?: (productId: string) => void;
  onOpenSafeSpotsModal?: () => void;
  onOpenWalkthroughModal?: () => void;
}

const CATEGORIES: ('Semua' | ProductCategory)[] = [
  'Semua',
  'Buku & Modul Kuliah',
  'Elektronik & Gadget',
  'Almamater & Praktikum',
  'Jasa Cetak & Akademik',
  'Fashion Kampus',
  'Makanan & Snack'
];

export const CatalogView: React.FC<CatalogViewProps> = ({
  products,
  selectedCampus,
  setSelectedCampus,
  onSelectProduct,
  onOpenCreateModal,
  currentUser,
  users = MOCK_USERS,
  onSwitchUser,
  onOpenCreateProfile,
  wishlistIds = [],
  onToggleWishlist,
  onOpenSafeSpotsModal,
  onOpenWalkthroughModal
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | ProductCategory>('Semua');
  const [selectedCondition, setSelectedCondition] = useState<'Semua' | ProductCondition>('Semua');
  const [sortBy, setSortBy] = useState<'priority' | 'price_low' | 'price_high' | 'newest'>('priority');
  const [onlyWishlist, setOnlyWishlist] = useState(false);
  const [showSold, setShowSold] = useState(false);

  const filteredProducts = useMemo(() => {
    let result = showSold ? products : products.filter(p => p.isAvailable);

    if (onlyWishlist && wishlistIds) {
      result = result.filter(p => wishlistIds.includes(p.id));
    }

    if (selectedCampus !== 'all') {
      result = result.filter(p => p.campusId === selectedCampus);
    }

    if (selectedCategory !== 'Semua') {
      result = result.filter(p => p.category === selectedCategory);
    }

    if (selectedCondition !== 'Semua') {
      result = result.filter(p => p.condition === selectedCondition);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p => 
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.seller.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'priority') {
      result = sortProductsByPriority(result);
    } else if (sortBy === 'price_low') {
      result = [...result].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price_high') {
      result = [...result].sort((a, b) => b.price - a.price);
    } else if (sortBy === 'newest') {
      result = [...result].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return result;
  }, [products, selectedCampus, selectedCategory, selectedCondition, searchQuery, sortBy, onlyWishlist, wishlistIds, showSold]);

  const activeCampusObj = CAMPUS_LIST.find(c => c.id === selectedCampus);

  return (
    <div className="space-y-8 pb-16">
      
      {/* Section 1: Clean Storefront Hero & Campus Selector */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-100">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-semibold text-blue-600">
              Pasar Warga Kampus Universitas Pamulang · Bebas Ongkir COD · Rekening Bersama
            </p>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight text-balance">
              Jual Beli Barang Kuliah Aman, Cek Fisik Langsung di Lobi Kampus.
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Dana pembeli disimpan aman di rekening bersama Pamsee dan baru dicairkan ke penjual setelah kalian bertemu dan memeriksa barang di titik temu kampus.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {onOpenSafeSpotsModal && (
              <button
                type="button"
                onClick={onOpenSafeSpotsModal}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs rounded-lg transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Compass className="w-4 h-4 text-blue-600" />
                <span>Titik Aman COD</span>
              </button>
            )}
            {onOpenWalkthroughModal && (
              <button
                type="button"
                onClick={onOpenWalkthroughModal}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs rounded-lg transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <HelpCircle className="w-4 h-4 text-slate-600" />
                <span>Cara Transaksi</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenCreateModal}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Jual Barang</span>
            </button>
          </div>
        </div>

        {/* Campus Filter Tabs & Quick Account Switcher */}
        <div className="pt-5 flex flex-col xl:flex-row xl:items-center justify-between gap-3.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-slate-500 mr-1.5 whitespace-nowrap shrink-0">
              Lokasi Kampus:
            </span>
            <button
              type="button"
              onClick={() => setSelectedCampus('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCampus === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
              }`}
            >
              Semua Kampus
            </button>
            {CAMPUS_LIST.map((campus) => (
              <button
                key={campus.id}
                type="button"
                onClick={() => setSelectedCampus(campus.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCampus === campus.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                }`}
              >
                {campus.name.replace('Kampus ', '')}
              </button>
            ))}
          </div>

          {/* Subtle Account Switcher for Testing Buyer vs Seller */}
          {onSwitchUser && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs shrink-0">
              <span className="text-slate-400 font-medium whitespace-nowrap shrink-0 flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5 text-slate-400" /> Akun Aktif:
              </span>
              <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg">
                {users.map((usr) => {
                  const isCurrent = currentUser.id === usr.id;
                  const label = formatShortUserName(usr, 'first');
                  return (
                    <button
                      key={usr.id}
                      type="button"
                      onClick={() => onSwitchUser(usr)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isCurrent
                          ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
                {onOpenCreateProfile && (
                  <button
                    type="button"
                    onClick={onOpenCreateProfile}
                    className="px-2 py-1 rounded-md text-xs font-semibold text-blue-600 hover:text-blue-700 hover:bg-white/80 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    + Profil
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Section 2: Unified Search & Filter Control Bar */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari buku modul, jas almamater, kalkulator, laptop, atau jasa cetak..."
              aria-label="Cari produk di katalog"
              className="w-full text-sm pl-10 pr-16 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-600 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs text-slate-500 hover:text-slate-800 absolute right-3.5 top-1/2 -translate-y-1/2 font-semibold cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          {/* Condition & Sort Selects */}
          <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
            <select
              value={selectedCondition}
              onChange={(e) => setSelectedCondition(e.target.value as any)}
              aria-label="Filter Kondisi Barang"
              className="px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-blue-600 cursor-pointer"
            >
              <option value="Semua">Semua Kondisi</option>
              <option value="Baru">Kondisi: Baru</option>
              <option value="Seperti Baru">Kondisi: Seperti Baru</option>
              <option value="Bekas Layak Pakai">Kondisi: Bekas Layak</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              aria-label="Urutkan Produk"
              className="px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-blue-600 cursor-pointer"
            >
              <option value="priority">Urutan: Rekomendasi</option>
              <option value="price_low">Harga: Termurah</option>
              <option value="price_high">Harga: Termahal</option>
              <option value="newest">Terbaru Ditambahkan</option>
            </select>

            <button
              type="button"
              onClick={() => setOnlyWishlist(!onlyWishlist)}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                onlyWishlist
                  ? 'bg-rose-600 text-white border-rose-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${onlyWishlist ? 'fill-white' : 'text-rose-500'}`} />
              <span>Simpanan ({wishlistIds.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setShowSold(!showSold)}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                showSold
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {showSold ? 'Termasuk Terjual' : 'Hanya Tersedia'}
            </button>
          </div>
        </div>

        {/* Category Filter Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat && !onlyWishlist;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  if (onlyWishlist) setOnlyWishlist(false);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200/80'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 3: Results Summary & Clean Product Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between text-xs text-slate-500 px-1">
          <div>
            Menampilkan <strong className="text-slate-900 font-semibold tabular-nums">{filteredProducts.length}</strong> barang
            {activeCampusObj ? ` di ${activeCampusObj.fullName}` : ' di seluruh kampus Unpam'}
          </div>
          <div className="hidden sm:block">
            Harga sudah termasuk proteksi COD Kampus
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-xl bg-slate-100 flex items-center justify-center text-slate-500">
              <PackageOpen className="w-6 h-6" />
            </div>
            <div className="max-w-sm mx-auto space-y-1">
              <h3 className="text-base font-bold text-slate-900">
                Tidak ada barang yang cocok
              </h3>
              <p className="text-xs text-slate-500">
                Coba gunakan kata kunci lain atau tampilkan produk dari semua lokasi kampus.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('Semua');
                setSelectedCondition('Semua');
                setSelectedCampus('all');
                setOnlyWishlist(false);
              }}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Reset Filter Pencarian
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => {
              const productCampus = CAMPUS_LIST.find(c => c.id === product.campusId);
              const isSaved = wishlistIds?.includes(product.id);
              const campusShort = productCampus?.name.replace('Kampus ', '').split(' ')[0] || 'Unpam';

              return (
                <article
                  key={product.id}
                  onClick={() => onSelectProduct(product)}
                  className="group bg-white rounded-2xl border border-slate-200 hover:border-slate-300 transition-all duration-150 flex flex-col justify-between overflow-hidden cursor-pointer hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div>
                    {/* Product Image Area (4:3) */}
                    <div className="relative aspect-4/3 overflow-hidden bg-slate-100 border-b border-slate-100">
                      <img
                        src={product.images[0] || DEFAULT_PRODUCT_IMAGE}
                        alt={product.title}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = DEFAULT_PRODUCT_IMAGE;
                        }}
                        className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                      />

                      {/* Wishlist Toggle Button */}
                      {onToggleWishlist && (
                        <button
                          type="button"
                          aria-label={isSaved ? `Hapus ${product.title} dari simpanan` : `Simpan ${product.title}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleWishlist(product.id);
                          }}
                          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-colors cursor-pointer z-10 ${
                            isSaved
                              ? 'bg-rose-600 text-white'
                              : 'bg-white/90 hover:bg-white text-slate-700'
                          }`}
                        >
                          <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                        </button>
                      )}

                      {/* Sold Out Scrim */}
                      {!product.isAvailable && (
                        <div className="absolute inset-0 bg-slate-900/65 flex items-center justify-center z-20">
                          <span className="text-xs font-bold text-white tracking-wide uppercase">
                            Terjual
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Clean Typography Body (Zero-Pill Discipline) */}
                    <div className="p-4 space-y-2">
                      {/* 1-Line Unboxed Metadata Kicker */}
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 truncate">
                        {product.isBoosted && (
                          <>
                            <span className="font-semibold text-amber-700">Unggulan</span>
                            <span aria-hidden="true">·</span>
                          </>
                        )}
                        <span className="font-medium text-slate-600">Kampus {campusShort}</span>
                        <span aria-hidden="true">·</span>
                        <span>{product.condition}</span>
                      </div>

                      {/* Product Title */}
                      <h2 className="text-sm font-semibold text-slate-900 line-clamp-2 leading-snug group-hover:text-blue-600 transition-colors">
                        {product.title}
                      </h2>

                      {/* Price in Tabular Numerals */}
                      <div className="pt-1 flex items-baseline justify-between">
                        <span className="text-base font-bold text-slate-900 tabular-nums">
                          {formatRupiah(product.price)}
                        </span>
                        <span className="text-xs text-slate-500">
                          COD Kampus
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Clean Seller Footer */}
                  <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <div className="flex items-center gap-2 min-w-0">
                      <img
                        src={product.seller.avatar}
                        alt={product.seller.name}
                        referrerPolicy="no-referrer"
                        className="w-5 h-5 rounded-full object-cover shrink-0"
                      />
                      <span className="font-medium text-slate-700 truncate">
                        {product.seller.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-slate-700 font-semibold tabular-nums shrink-0">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{product.seller.rating}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
