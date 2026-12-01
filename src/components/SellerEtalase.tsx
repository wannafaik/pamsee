import React, { useEffect, useState } from 'react';
import { 
  Store, 
  Plus, 
  Zap, 
  Trash2, 
  Edit3, 
  CheckCircle2, 
  X,
  Upload,
  ImageIcon
} from 'lucide-react';
import { BoostPackage, CampusId, Product, ProductCategory, ProductCondition, UserProfile } from '../types';
import {
  BOOST_PACKAGES,
  CAMPUS_LIST,
  DEFAULT_PRODUCT_IMAGE,
  MOCK_USERS,
  PRODUCT_IMAGE_PRESETS,
  formatShortUserName,
  getPresetImageForCategory
} from '../data/mockData';
import { formatRupiah } from '../utils/escrowRules';

interface SellerEtalaseProps {
  products: Product[];
  currentUser: UserProfile;
  users?: UserProfile[];
  walletBalance: number;
  onAddProduct: (product: Product) => void;
  onEditProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onBoostProduct: (productId: string, boostPkg: BoostPackage) => { success: boolean; message: string };
  onOpenWallet: () => void;
  onSwitchUser?: (user: UserProfile) => void;
  onOpenCreateProfile?: () => void;
  autoOpenAddModal?: boolean;
  onConsumeAutoOpenAddModal?: () => void;
}

const readImageFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Gagal membaca file gambar'));
        return;
      }
      const img = new Image();
      img.onload = () => {
        const maxDim = 960;
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.onerror = () => reject(new Error('Gagal membaca file gambar'));
    reader.readAsDataURL(file);
  });

export const SellerEtalase: React.FC<SellerEtalaseProps> = ({
  products,
  currentUser,
  users = MOCK_USERS,
  walletBalance,
  onAddProduct,
  onEditProduct,
  onDeleteProduct,
  onBoostProduct,
  onOpenWallet,
  onSwitchUser,
  onOpenCreateProfile,
  autoOpenAddModal,
  onConsumeAutoOpenAddModal
}) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedProductForBoost, setSelectedProductForBoost] = useState<Product | null>(null);
  const [boostNotification, setBoostNotification] = useState<string | null>(null);
  const [addImageError, setAddImageError] = useState(false);
  const [editImageError, setEditImageError] = useState(false);
  const [hasCustomAddImage, setHasCustomAddImage] = useState(false);

  // Add Product Form State
  const [targetSellerId, setTargetSellerId] = useState<string>(currentUser.id);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState<number>(50000);
  const [category, setCategory] = useState<ProductCategory>('Buku & Modul Kuliah');
  const [condition, setCondition] = useState<ProductCondition>('Seperti Baru');
  const [campusId, setCampusId] = useState<CampusId>(currentUser.campusId);
  const [selectedMeetingPoints, setSelectedMeetingPoints] = useState<string[]>([]);
  const [imageUrl, setImageUrl] = useState('');

  // Edit Product Form State
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPrice, setEditPrice] = useState<number>(50000);
  const [editCategory, setEditCategory] = useState<ProductCategory>('Buku & Modul Kuliah');
  const [editCondition, setEditCondition] = useState<ProductCondition>('Seperti Baru');
  const [editCampusId, setEditCampusId] = useState<CampusId>(currentUser.campusId);
  const [editSelectedMeetingPoints, setEditSelectedMeetingPoints] = useState<string[]>([]);
  const [editImageUrl, setEditImageUrl] = useState('');

  // Seller's own products
  const myProducts = products.filter(p => p.sellerId === currentUser.id);

  const totalViews = myProducts.reduce((acc, p) => acc + p.viewsCount, 0);
  const totalBoosted = myProducts.filter(p => p.isBoosted).length;

  const currentCampusInfo = CAMPUS_LIST.find(c => c.id === campusId);

  const handleOpenAddModal = () => {
    setTargetSellerId(currentUser.id);
    setTitle('');
    setDescription('');
    setPrice(50000);
    setCategory('Buku & Modul Kuliah');
    setCondition('Seperti Baru');
    setCampusId(currentUser.campusId);
    const defaultCampus = CAMPUS_LIST.find(c => c.id === currentUser.campusId);
    setSelectedMeetingPoints(defaultCampus ? [defaultCampus.meetingPoints[0]] : []);
    setImageUrl(getPresetImageForCategory('Buku & Modul Kuliah'));
    setHasCustomAddImage(false);
    setAddImageError(false);
    setIsAddModalOpen(true);
  };

  useEffect(() => {
    if (autoOpenAddModal) {
      handleOpenAddModal();
      if (onConsumeAutoOpenAddModal) onConsumeAutoOpenAddModal();
    }
  }, [autoOpenAddModal]);

  const handleToggleMeetingPoint = (pt: string) => {
    if (selectedMeetingPoints.includes(pt)) {
      setSelectedMeetingPoints(selectedMeetingPoints.filter(p => p !== pt));
    } else {
      setSelectedMeetingPoints([...selectedMeetingPoints, pt]);
    }
  };

  const handleUploadAddPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageFileAsDataUrl(file);
      setImageUrl(dataUrl);
      setHasCustomAddImage(true);
      setAddImageError(false);
    } catch {
      setAddImageError(true);
    }
  };

  const handleUploadEditPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageFileAsDataUrl(file);
      setEditImageUrl(dataUrl);
      setEditImageError(false);
    } catch {
      setEditImageError(true);
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || price <= 0) return;

    const targetSeller = users.find(u => u.id === targetSellerId) || currentUser;

    const cleanImage =
      !addImageError && imageUrl.trim()
        ? imageUrl.trim()
        : getPresetImageForCategory(category);

    const newProd: Product = {
      id: `prd_user_${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      price,
      category,
      condition,
      sellerId: targetSeller.id,
      seller: targetSeller,
      campusId,
      preferredMeetingPoints: selectedMeetingPoints.length > 0 
        ? selectedMeetingPoints 
        : (currentCampusInfo ? [currentCampusInfo.meetingPoints[0]] : ['Lobi Kampus']),
      images: [cleanImage],
      isAvailable: true,
      isBoosted: false,
      createdAt: new Date().toISOString(),
      viewsCount: 1
    };

    onAddProduct(newProd);
    if (targetSeller.id !== currentUser.id && onSwitchUser) {
      onSwitchUser(targetSeller);
    }
    setIsAddModalOpen(false);
  };

  const handleOpenEditModal = (prod: Product) => {
    setEditingProduct(prod);
    setEditTitle(prod.title);
    setEditDescription(prod.description);
    setEditPrice(prod.price);
    setEditCategory(prod.category);
    setEditCondition(prod.condition);
    setEditCampusId(prod.campusId);
    setEditSelectedMeetingPoints(prod.preferredMeetingPoints || []);
    setEditImageUrl(prod.images[0] || getPresetImageForCategory(prod.category));
    setEditImageError(false);
    setIsEditModalOpen(true);
  };

  const handleToggleEditMeetingPoint = (pt: string) => {
    if (editSelectedMeetingPoints.includes(pt)) {
      setEditSelectedMeetingPoints(editSelectedMeetingPoints.filter(p => p !== pt));
    } else {
      setEditSelectedMeetingPoints([...editSelectedMeetingPoints, pt]);
    }
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !editTitle.trim() || editPrice <= 0) return;

    const editCampusInfo = CAMPUS_LIST.find(c => c.id === editCampusId);
    const cleanImage =
      !editImageError && editImageUrl.trim()
        ? editImageUrl.trim()
        : editingProduct.images[0] || getPresetImageForCategory(editCategory);

    const updated: Product = {
      ...editingProduct,
      title: editTitle.trim(),
      description: editDescription.trim(),
      price: editPrice,
      category: editCategory,
      condition: editCondition,
      campusId: editCampusId,
      preferredMeetingPoints: editSelectedMeetingPoints.length > 0
        ? editSelectedMeetingPoints
        : (editCampusInfo ? [editCampusInfo.meetingPoints[0]] : ['Lobi Kampus']),
      images: [cleanImage]
    };

    onEditProduct(updated);
    setIsEditModalOpen(false);
    setEditingProduct(null);
  };

  const handleToggleProductAvailability = (prod: Product) => {
    const updated: Product = {
      ...prod,
      isAvailable: !prod.isAvailable
    };
    onEditProduct(updated);
  };

  const handleExecuteBoost = (pkg: BoostPackage) => {
    if (!selectedProductForBoost) return;

    const result = onBoostProduct(selectedProductForBoost.id, pkg);
    setBoostNotification(result.message);
    if (result.success) {
      setTimeout(() => {
        setSelectedProductForBoost(null);
        setBoostNotification(null);
      }, 1500);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header & Seller Overview */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Etalase &amp; Manajemen Produk Civitas
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Pilih akun di bawah untuk melihat atau menambahkan produk ke etalase masing-masing akun
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenAddModal}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>
              Tambah Produk ({formatShortUserName(currentUser, 'first')})
            </span>
          </button>
        </div>

        {/* Account Switcher per Etalase */}
        {onSwitchUser && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500 font-medium whitespace-nowrap shrink-0">
              Etalase Akun Civitas:
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {users.map((usr) => {
                const isSelected = usr.id === currentUser.id;
                const count = products.filter(p => p.sellerId === usr.id).length;
                const roleLabel = usr.role === 'dosen' ? 'Dosen' : 'Mhs';
                const displayName = formatShortUserName(usr, 'two');
                return (
                  <button
                    key={usr.id}
                    type="button"
                    onClick={() => onSwitchUser(usr)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer flex items-center gap-2 ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span>{displayName}</span>
                    <span className={isSelected ? 'text-slate-300' : 'text-slate-400'}>
                      {roleLabel} · {count}
                    </span>
                  </button>
                );
              })}
              {onOpenCreateProfile && (
                <button
                  type="button"
                  onClick={onOpenCreateProfile}
                  className="px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition-colors cursor-pointer"
                >
                  + Profil Baru
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Seller Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 block">Produk Aktif</span>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {myProducts.length}
          </div>
          <span className="text-[10px] text-emerald-600 font-bold">Siap COD Kampus</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 block">Total Dilihat Mahasiswa</span>
          <div className="text-2xl font-black text-blue-700 mt-1">
            {totalViews}
          </div>
          <span className="text-[10px] text-slate-400">Impression tayangan</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 block">Produk Ter-Boost</span>
          <div className="text-2xl font-black text-amber-600 mt-1">
            {totalBoosted}
          </div>
          <span className="text-[10px] text-amber-700 font-bold">Prioritas Highlight</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 block">Saldo Dompet Saya</span>
          <div className="text-lg sm:text-xl font-black text-emerald-700 mt-1">
            {formatRupiah(walletBalance)}
          </div>
          <button 
            onClick={onOpenWallet}
            className="text-[10px] text-blue-600 hover:underline font-bold"
          >
            Buka Dompet &gt;
          </button>
        </div>
      </div>

      {/* Product List Table / Grid */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="p-4 sm:px-6 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">
            Daftar Produk di Etalase ({myProducts.length})
          </h2>
          <span className="text-xs text-slate-500">
            Penjual: <span className="font-semibold text-slate-800">{currentUser.name}</span>
          </span>
        </div>

        {myProducts.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Store className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800">
              Etalase Anda Masih Kosong
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Punya modul kuliah lama, jas almamater, kalkulator, atau laptop yang ingin dijual aman di kampus? Pasang sekarang!
            </p>
            <button
              onClick={handleOpenAddModal}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
            >
              + Pasang Produk Pertama
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {myProducts.map((prod) => (
              <div
                key={prod.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={prod.images[0] || DEFAULT_PRODUCT_IMAGE}
                    alt={prod.title}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = DEFAULT_PRODUCT_IMAGE;
                    }}
                    className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-200"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-0.5">
                      {prod.isBoosted && (
                        <>
                          <span className="font-semibold text-amber-700">Unggulan ({prod.boostTier})</span>
                          <span>·</span>
                        </>
                      )}
                      <span className="font-medium text-blue-700">{prod.category}</span>
                      <span>·</span>
                      <span>{prod.condition}</span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 truncate">
                      {prod.title}
                    </h3>

                    <div className="flex items-center gap-2 text-xs mt-1 tabular-nums">
                      <span className="font-bold text-slate-900">
                        {formatRupiah(prod.price)}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="text-slate-500">
                        {prod.viewsCount} dilihat
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="text-slate-500">
                        Kampus {CAMPUS_LIST.find(c => c.id === prod.campusId)?.name.replace('Kampus ', '').split(' ')[0]}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center flex-wrap gap-2 self-end sm:self-center shrink-0">
                  {/* Availability Toggle */}
                  <button
                    type="button"
                    onClick={() => handleToggleProductAvailability(prod)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      prod.isAvailable
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
                    }`}
                  >
                    {prod.isAvailable ? 'Tersedia (Tandai Terjual)' : 'Terjual (Aktifkan Lagi)'}
                  </button>

                  {/* Edit Button */}
                  <button
                    type="button"
                    aria-label={`Ubah ${prod.title}`}
                    onClick={() => handleOpenEditModal(prod)}
                    className="px-3 py-1.5 text-slate-700 hover:text-blue-600 hover:bg-slate-100 rounded-lg text-xs font-semibold transition-colors cursor-pointer border border-slate-200 flex items-center gap-1.5"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Ubah</span>
                  </button>

                  {/* Boost Button */}
                  <button
                    type="button"
                    onClick={() => setSelectedProductForBoost(prod)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                      prod.isBoosted
                        ? 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200'
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>{prod.isBoosted ? 'Perpanjang Boost' : 'Promosikan'}</span>
                  </button>

                  {/* Delete Button */}
                  <button
                    type="button"
                    aria-label={`Hapus ${prod.title}`}
                    onClick={() => onDeleteProduct(prod.id)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Boost Modal (Monetization Feature) */}
      {selectedProductForBoost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
            
            <div className="p-5 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-xl">
                  <Zap className="w-6 h-6 fill-white" />
                </div>
                <div>
                  <h3 className="text-base font-bold">Boost Listing Produk</h3>
                  <p className="text-xs text-amber-100">
                    Naikkan produk ke baris teratas katalog kampus Unpam
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedProductForBoost(null)}
                className="p-1 rounded-lg text-white hover:bg-white/20"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-3">
                <img
                  src={selectedProductForBoost.images[0] || DEFAULT_PRODUCT_IMAGE}
                  alt={selectedProductForBoost.title}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = DEFAULT_PRODUCT_IMAGE;
                  }}
                  className="w-12 h-12 rounded-lg object-cover border border-slate-200"
                />
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-slate-900 truncate">
                    {selectedProductForBoost.title}
                  </h4>
                  <span className="text-xs font-extrabold text-blue-700">
                    {formatRupiah(selectedProductForBoost.price)}
                  </span>
                </div>
              </div>

              {boostNotification && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{boostNotification}</span>
                </div>
              )}

              <div className="text-xs text-slate-600 font-semibold">
                Pilih Paket Boost Listing:
              </div>

              <div className="space-y-2.5">
                {BOOST_PACKAGES.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="p-4 rounded-2xl border border-slate-200 hover:border-amber-400 bg-white transition-all space-y-2 hover:shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`p-1.5 rounded-lg text-xs font-bold ${
                          pkg.tier === 'Gold' ? 'bg-amber-100 text-amber-900' :
                          pkg.tier === 'Silver' ? 'bg-slate-200 text-slate-800' : 'bg-amber-50 text-amber-800'
                        }`}>
                          {pkg.tier}
                        </span>
                        <span className="text-xs font-bold text-slate-900">
                          {pkg.name} ({pkg.days} Hari)
                        </span>
                      </div>
                      <span className="text-sm font-extrabold text-blue-700">
                        {formatRupiah(pkg.price)}
                      </span>
                    </div>

                    <ul className="text-[11px] text-slate-500 space-y-1 pl-1">
                      {pkg.features.map((f, i) => (
                        <li key={i} className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[10px] text-slate-400">
                        Dipotong dari Saldo Dompet ({formatRupiah(walletBalance)})
                      </span>
                      <button
                        onClick={() => handleExecuteBoost(pkg)}
                        className="px-4 py-1.5 bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-bold rounded-xl transition-all cursor-pointer shadow-xs"
                      >
                        Pilih {pkg.tier}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
            
            <div className="p-4 sm:p-5 bg-gradient-to-r from-blue-700 to-indigo-700 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Store className="w-5 h-5 text-amber-300" />
                <h3 className="text-base font-bold">Pasang Produk Baru di Kampus</h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg text-white hover:bg-white/20"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-4 sm:p-6 overflow-y-auto space-y-4">
              {/* Target Account Selector */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Tambahkan ke Etalase Akun
                </label>
                <select
                  aria-label="Tambahkan ke Etalase Akun"
                  value={targetSellerId}
                  onChange={(e) => {
                    const nextSellerId = e.target.value;
                    setTargetSellerId(nextSellerId);
                    const nextSeller = users.find(u => u.id === nextSellerId);
                    if (nextSeller) {
                      setCampusId(nextSeller.campusId);
                      const nextCampus = CAMPUS_LIST.find(c => c.id === nextSeller.campusId);
                      if (nextCampus) setSelectedMeetingPoints([nextCampus.meetingPoints[0]]);
                    }
                  }}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white font-semibold text-slate-800"
                >
                  {users.map((usr) => (
                    <option key={usr.id} value={usr.id}>
                      {usr.name} ({usr.role === 'dosen' ? 'Dosen' : 'Mahasiswa'} · Kampus {usr.campusId.toUpperCase()})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Judul Produk / Jasa
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Modul Algoritma & Struktur Data Semester 3"
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Kategori
                  </label>
                  <select
                    value={category}
                    onChange={(e) => {
                      const nextCat = e.target.value as ProductCategory;
                      setCategory(nextCat);
                      if (!hasCustomAddImage) {
                        setImageUrl(getPresetImageForCategory(nextCat));
                        setAddImageError(false);
                      }
                    }}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="Buku & Modul Kuliah">Buku & Modul Kuliah</option>
                    <option value="Elektronik & Gadget">Elektronik & Gadget</option>
                    <option value="Almamater & Praktikum">Almamater & Praktikum</option>
                    <option value="Jasa Cetak & Akademik">Jasa Cetak & Akademik</option>
                    <option value="Fashion Kampus">Fashion Kampus</option>
                    <option value="Makanan & Snack">Makanan & Snack</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Kondisi
                  </label>
                  <select
                    value={condition}
                    onChange={(e) => setCondition(e.target.value as ProductCondition)}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="Baru">Baru</option>
                    <option value="Seperti Baru">Seperti Baru (Like New)</option>
                    <option value="Bekas Layak Pakai">Bekas Layak Pakai</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Harga (Rp)
                  </label>
                  <input
                    type="number"
                    required
                    min={1000}
                    step={1000}
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden font-bold text-blue-700"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Lokasi Kampus Unpam
                  </label>
                  <select
                    value={campusId}
                    onChange={(e) => {
                      const cid = e.target.value as CampusId;
                      setCampusId(cid);
                      const targetC = CAMPUS_LIST.find(c => c.id === cid);
                      if (targetC) setSelectedMeetingPoints([targetC.meetingPoints[0]]);
                    }}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    {CAMPUS_LIST.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Titik Temu COD Pilihan */}
              {currentCampusInfo && (
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Pilih Rekomendasi Titik Temu COD di {currentCampusInfo.name}:
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {currentCampusInfo.meetingPoints.map((pt) => {
                      const isSelected = selectedMeetingPoints.includes(pt);
                      return (
                        <button
                          key={pt}
                          type="button"
                          onClick={() => handleToggleMeetingPoint(pt)}
                          className={`text-left text-[11px] p-2 rounded-xl border transition-all cursor-pointer ${
                            isSelected
                              ? 'border-blue-600 bg-blue-50 font-bold text-blue-900'
                              : 'border-slate-200 hover:border-slate-300 text-slate-700'
                          }`}
                        >
                          {pt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Foto Produk: Upload, Preset, atau URL + Preview */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    Foto Produk (Upload dari Perangkat / Pilih Preset)
                  </label>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg border border-blue-200 cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Foto</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadAddPhoto}
                      className="sr-only"
                    />
                  </label>
                </div>

                {/* Live Preview */}
                <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="w-24 h-18 rounded-lg overflow-hidden bg-slate-200 border border-slate-200 shrink-0 flex items-center justify-center">
                    {!addImageError && imageUrl.trim() ? (
                      <img
                        src={imageUrl.trim()}
                        alt="Preview Foto Produk"
                        referrerPolicy="no-referrer"
                        onError={() => setAddImageError(true)}
                        onLoad={() => setAddImageError(false)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <input
                      type="text"
                      value={
                        imageUrl.startsWith('data:image/') || PRODUCT_IMAGE_PRESETS.some(p => p.url === imageUrl)
                          ? ''
                          : imageUrl
                      }
                      onChange={(e) => {
                        setImageUrl(e.target.value);
                        setHasCustomAddImage(true);
                        setAddImageError(false);
                      }}
                      placeholder={
                        imageUrl.startsWith('data:image/')
                          ? 'Foto dari perangkat siap diterbitkan (opsional: tempel URL)'
                          : 'Preset foto aktif — atau tempel URL foto (https://...)'
                      }
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                    />
                    {addImageError ? (
                      <p className="text-[11px] text-rose-600 font-medium">
                        URL foto tidak dapat dimuat. Saat terbit, sistem akan memakai foto preset kategori.
                      </p>
                    ) : (
                      <p className="text-[11px] text-slate-500">
                        Pratinjau foto yang akan tampil di Katalog & Etalase.
                      </p>
                    )}
                  </div>
                </div>

                {/* 1-Click Photo Presets */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {PRODUCT_IMAGE_PRESETS.map((preset) => {
                    const isActive = imageUrl === preset.url;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setImageUrl(preset.url);
                          setHasCustomAddImage(true);
                          setAddImageError(false);
                        }}
                        className={`flex items-center gap-1.5 pr-2.5 pl-1 py-1 rounded-lg border text-[11px] font-medium cursor-pointer transition-colors ${
                          isActive
                            ? 'border-blue-600 bg-blue-50 text-blue-800 font-semibold'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        <img src={preset.url} alt="" className="w-6 h-6 rounded object-cover" />
                        <span>{preset.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Deskripsi */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Deskripsi & Detail Kondisi Fisik
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan kondisi barang, kelengkapan kardus, minus jika ada, agar pembeli percaya..."
                  className="w-full text-xs p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer"
                >
                  Terbitkan ke Katalog Kampus
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Product Modal */}
      {isEditModalOpen && editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
            
            {/* Header */}
            <div className="p-4 bg-gradient-to-r from-blue-700 to-indigo-700 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-amber-300" />
                <h3 className="text-sm font-bold">Ubah Detail Produk</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsEditModalOpen(false);
                  setEditingProduct(null);
                }}
                className="p-1 rounded-lg text-white hover:bg-white/20 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleEditSubmit} className="p-5 overflow-y-auto space-y-4 text-xs">
              
              {/* Judul */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Judul Produk / Barang
                </label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              {/* Harga & Kategori */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Harga Jual (Rp)
                  </label>
                  <input
                    type="number"
                    min={1000}
                    step={1000}
                    required
                    value={editPrice}
                    onChange={(e) => setEditPrice(Number(e.target.value))}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 font-bold"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Kategori
                  </label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value as ProductCategory)}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="Buku & Modul Kuliah">Buku & Modul Kuliah</option>
                    <option value="Elektronik & Gadget">Elektronik & Gadget</option>
                    <option value="Almamater & Praktikum">Almamater & Praktikum</option>
                    <option value="Jasa Cetak & Akademik">Jasa Cetak & Akademik</option>
                    <option value="Fashion Kampus">Fashion Kampus</option>
                    <option value="Makanan & Snack">Makanan & Snack</option>
                  </select>
                </div>
              </div>

              {/* Kondisi & Kampus Basis */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Kondisi Fisik
                  </label>
                  <select
                    value={editCondition}
                    onChange={(e) => setEditCondition(e.target.value as ProductCondition)}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="Baru">Baru (Gres / Belum Dipakai)</option>
                    <option value="Seperti Baru">Seperti Baru (Mulus 95%+)</option>
                    <option value="Bekas Layak Pakai">Bekas Layak Pakai</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Kampus Basis Utama
                  </label>
                  <select
                    value={editCampusId}
                    onChange={(e) => {
                      const cId = e.target.value as CampusId;
                      setEditCampusId(cId);
                      const cInfo = CAMPUS_LIST.find(c => c.id === cId);
                      if (cInfo) setEditSelectedMeetingPoints([cInfo.meetingPoints[0]]);
                    }}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="pusat">Kampus Pusat (Surya Kencana)</option>
                    <option value="viktor">Kampus Viktor (Puspitek)</option>
                    <option value="witana">Kampus Witana Harja</option>
                    <option value="serang">Kampus Serang</option>
                  </select>
                </div>
              </div>

              {/* Pilihan Titik Temu COD */}
              {CAMPUS_LIST.find(c => c.id === editCampusId) && (
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Titik Temu COD Favorit di {CAMPUS_LIST.find(c => c.id === editCampusId)?.name}:
                  </label>
                  <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-2 bg-slate-50 border border-slate-200 rounded-xl">
                    {CAMPUS_LIST.find(c => c.id === editCampusId)?.meetingPoints.map((pt) => {
                      const isSelected = editSelectedMeetingPoints.includes(pt);
                      return (
                        <button
                          key={pt}
                          type="button"
                          onClick={() => handleToggleEditMeetingPoint(pt)}
                          className={`text-[11px] px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                            isSelected
                              ? 'border-blue-600 bg-blue-50 font-bold text-blue-900'
                              : 'border-slate-200 hover:border-slate-300 text-slate-700'
                          }`}
                        >
                          {pt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Foto Produk (Edit) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    Foto Produk
                  </label>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg border border-blue-200 cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Ganti Foto</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadEditPhoto}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="w-20 h-16 rounded-lg overflow-hidden bg-slate-200 border border-slate-200 shrink-0 flex items-center justify-center">
                    {!editImageError && editImageUrl.trim() ? (
                      <img
                        src={editImageUrl.trim()}
                        alt="Preview Foto Produk"
                        referrerPolicy="no-referrer"
                        onError={() => setEditImageError(true)}
                        onLoad={() => setEditImageError(false)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                  <input
                    type="text"
                    value={
                      editImageUrl.startsWith('data:image/') || PRODUCT_IMAGE_PRESETS.some(p => p.url === editImageUrl)
                        ? ''
                        : editImageUrl
                    }
                    onChange={(e) => {
                      setEditImageUrl(e.target.value);
                      setEditImageError(false);
                    }}
                    placeholder={
                      editImageUrl.startsWith('data:image/')
                        ? 'Foto tersimpan dari perangkat (opsional: tempel URL)'
                        : 'Preset foto aktif — atau tempel URL foto (https://...)'
                    }
                    className="flex-1 text-xs px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {PRODUCT_IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setEditImageUrl(preset.url);
                        setEditImageError(false);
                      }}
                      className={`flex items-center gap-1.5 pr-2.5 pl-1 py-1 rounded-lg border text-[11px] font-medium cursor-pointer transition-colors ${
                        editImageUrl === preset.url
                          ? 'border-blue-600 bg-blue-50 text-blue-800 font-semibold'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <img src={preset.url} alt="" className="w-6 h-6 rounded object-cover" />
                      <span>{preset.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Deskripsi */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Deskripsi & Detail Kondisi Fisik
                </label>
                <textarea
                  rows={3}
                  required
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full text-xs p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              <div className="pt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setEditingProduct(null);
                  }}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
