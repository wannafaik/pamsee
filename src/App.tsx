import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { CatalogView } from './components/CatalogView';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CheckoutModal } from './components/CheckoutModal';
import { OrderEscrowTracker } from './components/OrderEscrowTracker';
import { SellerEtalase } from './components/SellerEtalase';
import { WalletView } from './components/WalletView';
import { ArchitectureDocs } from './components/ArchitectureDocs';
import { AuthModal } from './components/AuthModal';
import { WalkthroughModal } from './components/WalkthroughModal';
import { SafeMeetingPointsModal } from './components/SafeMeetingPointsModal';
import { 
  BoostPackage, 
  CampusId, 
  Order, 
  OrderStatus, 
  Product, 
  UserProfile, 
  UserWallet, 
  WalletTransaction 
} from './types';
import { 
  INITIAL_ORDERS, 
  INITIAL_WALLETS, 
  MOCK_PRODUCTS, 
  MOCK_USERS 
} from './data/mockData';
import { calculateEscrowFees } from './utils/escrowRules';

export default function App() {
  // Navigation & Campus filter
  const [activeTab, setActiveTab] = useState<'catalog' | 'orders' | 'seller' | 'wallet' | 'architecture'>('catalog');
  const [selectedCampus, setSelectedCampus] = useState<CampusId | 'all'>('all');

  // Active Civitas User Profile (Simulated Auth)
  const [users, setUsers] = useState<UserProfile[]>(MOCK_USERS);
  const [currentUser, setCurrentUser] = useState<UserProfile>(MOCK_USERS[0]); // Default Siti Nurhaliza
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'select' | 'create'>('select');
  const [isWalkthroughOpen, setIsWalkthroughOpen] = useState(false);
  const [isSafeSpotsOpen, setIsSafeSpotsOpen] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>(['prd_4', 'prd_3']);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [autoOpenAddProduct, setAutoOpenAddProduct] = useState(false);

  const openAuthModal = (mode: 'select' | 'create' = 'select') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  // Core Data States
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [wallets, setWallets] = useState<Record<string, UserWallet>>(INITIAL_WALLETS);

  // Modal States
  const [selectedProductForDetail, setSelectedProductForDetail] = useState<Product | null>(null);
  const [productForCheckout, setProductForCheckout] = useState<Product | null>(null);

  // Active User's Wallet helper
  const currentWallet: UserWallet = wallets[currentUser.id] || {
    userId: currentUser.id,
    availableBalance: 250000,
    escrowHeldBalance: 0,
    totalWithdrawn: 0,
    history: []
  };

  // Active Orders count (non-completed / non-cancelled)
  const activeOrdersCount = orders.filter(
    o => o.status !== 'SELESAI_DANA_CAIR' && o.status !== 'SENGKETA_DIBATALKAN'
  ).length;

  // Handler: Checkout -> Order Created with Escrow Hold
  const handleCreateOrder = (newOrder: Order) => {
    setOrders(prev => [newOrder, ...prev]);

    // Update seller's escrow held balance
    setWallets(prev => {
      const sellerWallet = prev[newOrder.sellerId] || {
        userId: newOrder.sellerId,
        availableBalance: 0,
        escrowHeldBalance: 0,
        totalWithdrawn: 0,
        history: []
      };

      const newTx: WalletTransaction = {
        id: `tx_${Date.now()}`,
        type: 'escrow_hold',
        amount: newOrder.netSellerAmount,
        description: `Dana ditahan Escrow: Penjualan "${newOrder.product.title.slice(0, 30)}..." (${newOrder.id})`,
        status: 'menunggu',
        createdAt: new Date().toISOString(),
        referenceId: newOrder.id
      };

      return {
        ...prev,
        [newOrder.sellerId]: {
          ...sellerWallet,
          escrowHeldBalance: sellerWallet.escrowHeldBalance + newOrder.netSellerAmount,
          history: [newTx, ...sellerWallet.history]
        }
      };
    });

    // Switch to orders tab to show status timeline
    setActiveTab('orders');
  };

  // Handler: Update Order Status (COD, Inspection, Release, Dispute)
  const handleUpdateOrderStatus = (
    orderId: string,
    newStatus: OrderStatus,
    notes?: string,
    disputeReason?: string,
    meetingPoint?: string,
    meetingTime?: string
  ) => {
    setOrders(prev => prev.map(ord => {
      if (ord.id !== orderId) return ord;
      return {
        ...ord,
        status: newStatus,
        notes: notes || ord.notes,
        disputeReason: disputeReason || ord.disputeReason,
        meetingPoint: meetingPoint || ord.meetingPoint,
        meetingTime: meetingTime || ord.meetingTime,
        updatedAt: new Date().toISOString()
      };
    }));

    const targetOrder = orders.find(o => o.id === orderId);
    if (!targetOrder) return;

    // IF RELEASED (SELESAI_DANA_CAIR): Move escrow held -> available balance for seller
    if (newStatus === 'SELESAI_DANA_CAIR') {
      setWallets(prev => {
        const sellerWallet = prev[targetOrder.sellerId] || {
          userId: targetOrder.sellerId,
          availableBalance: 0,
          escrowHeldBalance: 0,
          totalWithdrawn: 0,
          history: []
        };

        const releaseTx: WalletTransaction = {
          id: `tx_rel_${Date.now()}`,
          type: 'pemasukan_penjualan',
          amount: targetOrder.netSellerAmount,
          description: `Pencairan Escrow Berhasil: ${targetOrder.product.title.slice(0, 30)}... (${targetOrder.id})`,
          status: 'berhasil',
          createdAt: new Date().toISOString(),
          referenceId: targetOrder.id
        };

        return {
          ...prev,
          [targetOrder.sellerId]: {
            ...sellerWallet,
            availableBalance: sellerWallet.availableBalance + targetOrder.netSellerAmount,
            escrowHeldBalance: Math.max(0, sellerWallet.escrowHeldBalance - targetOrder.netSellerAmount),
            history: [releaseTx, ...sellerWallet.history]
          }
        };
      });
    }

    // IF DISPUTED / CANCELLED (SENGKETA_DIBATALKAN): Refund to buyer & clear from seller
    if (newStatus === 'SENGKETA_DIBATALKAN') {
      setWallets(prev => {
        // Refund to buyer's available balance
        const buyerWallet = prev[targetOrder.buyerId] || {
          userId: targetOrder.buyerId,
          availableBalance: 0,
          escrowHeldBalance: 0,
          totalWithdrawn: 0,
          history: []
        };

        const refundTx: WalletTransaction = {
          id: `tx_ref_${Date.now()}`,
          type: 'refund_escrow',
          amount: targetOrder.amount,
          description: `Refund Escrow Sengketa COD: ${targetOrder.product.title.slice(0, 30)}... (${targetOrder.id})`,
          status: 'berhasil',
          createdAt: new Date().toISOString(),
          referenceId: targetOrder.id
        };

        // Also release hold from seller
        const sellerWallet = prev[targetOrder.sellerId];
        const updatedSeller = sellerWallet ? {
          ...sellerWallet,
          escrowHeldBalance: Math.max(0, sellerWallet.escrowHeldBalance - targetOrder.netSellerAmount)
        } : undefined;

        return {
          ...prev,
          [targetOrder.buyerId]: {
            ...buyerWallet,
            availableBalance: buyerWallet.availableBalance + targetOrder.amount,
            history: [refundTx, ...buyerWallet.history]
          },
          ...(updatedSeller ? { [targetOrder.sellerId]: updatedSeller } : {})
        };
      });
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  // Handler: Add new product in seller studio
  const handleAddProduct = (newProduct: Product) => {
    setProducts(prev => [newProduct, ...prev]);
    showToast(`Produk "${newProduct.title.slice(0, 24)}..." berhasil ditambahkan ke etalase!`);
  };

  // Handler: Edit existing product
  const handleEditProduct = (updatedProduct: Product) => {
    setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
    showToast(`Perubahan produk "${updatedProduct.title.slice(0, 24)}..." berhasil disimpan!`);
  };

  // Handler: Delete product
  const handleDeleteProduct = (productId: string) => {
    setProducts(prev => prev.filter(p => p.id !== productId));
    showToast('Produk berhasil dihapus dari etalase Anda.');
  };

  // Handler: Toggle wishlist
  const handleToggleWishlist = (productId: string) => {
    setWishlistIds(prev => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter(id => id !== productId) : [...prev, productId];
      showToast(exists ? 'Dihapus dari daftar favorit' : 'Ditambahkan ke daftar favorit Anda ❤️');
      return next;
    });
  };

  // Handler: Review order after completion
  const handleReviewOrder = (orderId: string, rating: number, comment: string) => {
    setOrders(prev => prev.map(o => {
      if (o.id !== orderId) return o;
      return {
        ...o,
        rating,
        reviewComment: comment,
        reviewedAt: new Date().toISOString()
      };
    }));
    showToast(`Ulasan bintang ${rating} berhasil dikirim! Reputasi penjual diperbarui.`);
  };

  // Handler: Boost Product listing with wallet deduction
  const handleBoostProduct = (productId: string, boostPkg: BoostPackage): { success: boolean; message: string } => {
    if (currentWallet.availableBalance < boostPkg.price) {
      return {
        success: false,
        message: `Saldo tidak cukup untuk paket ${boostPkg.name} (${boostPkg.price}). Silakan isi saldo atau tunggu hasil penjualan.`
      };
    }

    // Deduct wallet
    setWallets(prev => {
      const userW = prev[currentUser.id] || currentWallet;
      const boostTx: WalletTransaction = {
        id: `tx_bst_${Date.now()}`,
        type: 'boost_listing',
        amount: boostPkg.price,
        description: `Pembelian Boost Listing Paket ${boostPkg.tier} (${boostPkg.days} Hari)`,
        status: 'berhasil',
        createdAt: new Date().toISOString()
      };

      return {
        ...prev,
        [currentUser.id]: {
          ...userW,
          availableBalance: userW.availableBalance - boostPkg.price,
          history: [boostTx, ...userW.history]
        }
      };
    });

    // Mark product as boosted
    setProducts(prev => prev.map(p => {
      if (p.id !== productId) return p;
      return {
        ...p,
        isBoosted: true,
        boostTier: boostPkg.tier,
        boostExpiresAt: new Date(Date.now() + boostPkg.days * 86400000).toISOString()
      };
    }));

    return {
      success: true,
      message: `Selamat! Produk Anda berhasil di-boost dengan ${boostPkg.name}. Produk langsung naik ke peringkat teratas katalog!`
    };
  };

  // Handler: Cashout from wallet
  const handleExecuteCashout = (
    amount: number,
    destinationType: 'bank' | 'ewallet',
    targetProvider: string,
    accountNumber: string
  ): { success: boolean; message: string } => {
    if (amount > currentWallet.availableBalance) {
      return { success: false, message: 'Saldo tidak mencukupi.' };
    }

    setWallets(prev => {
      const userW = prev[currentUser.id] || currentWallet;
      const cashoutTx: WalletTransaction = {
        id: `tx_csh_${Date.now()}`,
        type: 'penarikan_dana',
        amount,
        description: `Cashout ke ${targetProvider} (${accountNumber})`,
        status: 'berhasil',
        createdAt: new Date().toISOString()
      };

      return {
        ...prev,
        [currentUser.id]: {
          ...userW,
          availableBalance: userW.availableBalance - amount,
          totalWithdrawn: userW.totalWithdrawn + amount,
          history: [cashoutTx, ...userW.history]
        }
      };
    });

    return {
      success: true,
      message: `Permintaan penarikan dana sebesar Rp ${amount.toLocaleString('id-ID')} ke ${targetProvider} berhasil diproses instan melalui BI-FAST!`
    };
  };

  // Handler: Top up wallet
  const handleTopUp = (amount: number) => {
    setWallets(prev => {
      const userW = prev[currentUser.id] || currentWallet;
      const topUpTx: WalletTransaction = {
        id: `tx_top_${Date.now()}`,
        type: 'pemasukan_penjualan',
        amount,
        description: `Top Up Saldo Dompet Pamsee via QRIS Kampus`,
        status: 'berhasil',
        createdAt: new Date().toISOString()
      };

      return {
        ...prev,
        [currentUser.id]: {
          ...userW,
          availableBalance: userW.availableBalance + amount,
          history: [topUpTx, ...userW.history]
        }
      };
    });
  };

  // Handler: Update user profile
  const handleUpdateUser = (updatedUser: UserProfile) => {
    setCurrentUser(updatedUser);
  };

  // Handler: Create new demo user profile + initialize wallet
  const handleCreateDemoUser = (newUser: UserProfile, initialBalance: number) => {
    setUsers(prev => [...prev, newUser]);
    setWallets(prev => ({
      ...prev,
      [newUser.id]: {
        userId: newUser.id,
        availableBalance: initialBalance,
        escrowHeldBalance: 0,
        totalWithdrawn: 0,
        history: initialBalance > 0
          ? [
              {
                id: `tx_init_${Date.now()}`,
                type: 'pemasukan_penjualan',
                amount: initialBalance,
                description: 'Saldo awal akun demo Pamsee Unpam',
                status: 'berhasil',
                createdAt: new Date().toISOString()
              }
            ]
          : []
      }
    }));
    setCurrentUser(newUser);
    showToast(`Profil demo "${newUser.name}" berhasil dibuat & langsung aktif!`);
  };

  // Fast-Forward Demo Simulation for QA/QC
  const handleFastForwardOrder = (scenario: 'create_order' | 'physical_check' | 'complete_release' | 'dispute_refund') => {
    if (scenario === 'create_order') {
      const targetProd = products.find(p => p.sellerId !== currentUser.id && p.isAvailable) || products[0];
      const escrowCalc = calculateEscrowFees(targetProd.price);
      const newOrder: Order = {
        id: `ORD-PAM-${Math.floor(10000 + Math.random() * 90000)}`,
        productId: targetProd.id,
        product: targetProd,
        buyerId: currentUser.id,
        buyer: currentUser,
        sellerId: targetProd.sellerId,
        seller: targetProd.seller,
        amount: escrowCalc.totalBuyerPays,
        adminFee: escrowCalc.adminFee,
        netSellerAmount: escrowCalc.netSellerAmount,
        status: 'DANA_DITAHAN_ESCROW',
        paymentMethod: 'qris',
        paymentReference: `QRIS-UNPAM-${Date.now().toString().slice(-6)}`,
        handoverOtp: Math.floor(100000 + Math.random() * 900000).toString(),
        meetingPoint: targetProd.preferredMeetingPoints[0] || 'Lobi Megah Gedung Viktor Lantai 1',
        meetingTime: 'Hari ini pukul 14:00 WIB di Kantin',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        notes: 'Simulasi pesanan baru via QA Control Bar (Escrow Aktif)'
      };
      handleCreateOrder(newOrder);
      showToast(`Pesanan #${newOrder.id} berhasil dibuat atas nama ${currentUser.name.split(' ')[0]}!`);
    } else if (scenario === 'physical_check') {
      const activeOrd = orders.find(o => o.status !== 'SELESAI_DANA_CAIR' && o.status !== 'SENGKETA_DIBATALKAN');
      if (activeOrd) {
        handleUpdateOrderStatus(activeOrd.id, 'PENGECEKAN_FISIK', 'Memulai pengecekan fisik bersama di titik aman kampus');
        setActiveTab('orders');
        showToast(`Pesanan #${activeOrd.id} beralih ke PENGECEKAN_FISIK. Silakan uji 4 checklist fisik!`);
      } else {
        showToast('Tidak ada pesanan aktif. Membuat pesanan baru dulu...');
        handleFastForwardOrder('create_order');
      }
    } else if (scenario === 'complete_release') {
      const activeOrd = orders.find(o => o.status !== 'SELESAI_DANA_CAIR' && o.status !== 'SENGKETA_DIBATALKAN');
      if (activeOrd) {
        handleUpdateOrderStatus(activeOrd.id, 'SELESAI_DANA_CAIR', 'Serah terima sah via OTP, saldo escrow cair ke dompet penjual');
        setActiveTab('orders');
        showToast(`Pesanan #${activeOrd.id} selesai! Saldo Rp ${activeOrd.netSellerAmount.toLocaleString('id-ID')} cair ke penjual.`);
      } else {
        showToast('Semua pesanan sudah selesai. Klik "+ Order Baru" untuk membuat pesanan lagi.');
      }
    } else if (scenario === 'dispute_refund') {
      const activeOrd = orders.find(o => o.status !== 'SELESAI_DANA_CAIR' && o.status !== 'SENGKETA_DIBATALKAN');
      if (activeOrd) {
        handleUpdateOrderStatus(
          activeOrd.id, 
          'SENGKETA_DIBATALKAN', 
          'Sengketa COD disetujui: barang tidak sesuai deskripsi', 
          'Kondisi barang cacat saat diuji di titik COD kampus'
        );
        setActiveTab('orders');
        showToast(`Sengketa disetujui! 100% dana escrow telah direfund ke dompet pembeli.`);
      } else {
        showToast('Tidak ada pesanan aktif untuk disengketakan.');
      }
    }
  };

  const handleResetDemoData = () => {
    setUsers(MOCK_USERS);
    setProducts(MOCK_PRODUCTS);
    setOrders(INITIAL_ORDERS);
    setWallets(INITIAL_WALLETS);
    setCurrentUser(MOCK_USERS[0]);
    showToast('Seluruh data demo (Profil, Etalase, Pesanan, Dompet) berhasil di-reset!');
  };

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      
      {/* Global Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedCampus={selectedCampus}
        setSelectedCampus={setSelectedCampus}
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
        walletBalance={currentWallet.availableBalance}
        activeOrdersCount={activeOrdersCount}
        onOpenAuthModal={() => openAuthModal('select')}
        onOpenWalkthroughModal={() => setIsWalkthroughOpen(true)}
        onOpenSafeSpotsModal={() => setIsSafeSpotsOpen(true)}
      />

      {/* Main Container View Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeTab === 'catalog' && (
          <CatalogView
            products={products}
            selectedCampus={selectedCampus}
            setSelectedCampus={setSelectedCampus}
            onSelectProduct={(prod) => setSelectedProductForDetail(prod)}
            onOpenCreateModal={() => {
              setAutoOpenAddProduct(true);
              setActiveTab('seller');
            }}
            currentUser={currentUser}
            users={users}
            onSwitchUser={setCurrentUser}
            onOpenCreateProfile={() => openAuthModal('create')}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onOpenSafeSpotsModal={() => setIsSafeSpotsOpen(true)}
            onOpenWalkthroughModal={() => setIsWalkthroughOpen(true)}
          />
        )}

        {activeTab === 'orders' && (
          <OrderEscrowTracker
            orders={orders}
            currentUser={currentUser}
            users={users}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onSwitchUser={setCurrentUser}
            onReviewOrder={handleReviewOrder}
            onCreateSampleOrder={() => handleFastForwardOrder('create_order')}
            onResetDemoData={handleResetDemoData}
          />
        )}

        {activeTab === 'seller' && (
          <SellerEtalase
            products={products}
            currentUser={currentUser}
            users={users}
            walletBalance={currentWallet.availableBalance}
            onAddProduct={handleAddProduct}
            onEditProduct={handleEditProduct}
            onDeleteProduct={handleDeleteProduct}
            onBoostProduct={handleBoostProduct}
            onOpenWallet={() => setActiveTab('wallet')}
            onSwitchUser={setCurrentUser}
            onOpenCreateProfile={() => openAuthModal('create')}
            autoOpenAddModal={autoOpenAddProduct}
            onConsumeAutoOpenAddModal={() => setAutoOpenAddProduct(false)}
          />
        )}

        {activeTab === 'wallet' && (
          <WalletView
            wallet={currentWallet}
            currentUser={currentUser}
            onExecuteCashout={handleExecuteCashout}
            onTopUp={handleTopUp}
          />
        )}

        {activeTab === 'architecture' && (
          <ArchitectureDocs />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800">PAMSEE UNPAM</span>
            <span>·</span>
            <span>Pasar Warga Kampus Universitas Pamulang</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span>Kampus Pusat · Kampus Viktor · Kampus Witana Harja · Kampus Serang</span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <ProductDetailModal
        product={selectedProductForDetail}
        onClose={() => setSelectedProductForDetail(null)}
        onProceedToCheckout={(prod) => {
          setSelectedProductForDetail(null);
          setProductForCheckout(prod);
        }}
        currentUser={currentUser}
        onManageInSeller={() => setActiveTab('seller')}
      />

      <CheckoutModal
        isOpen={!!productForCheckout}
        product={productForCheckout}
        onClose={() => setProductForCheckout(null)}
        buyer={currentUser}
        onCreateOrder={handleCreateOrder}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        currentUser={currentUser}
        users={users}
        onUpdateUser={handleUpdateUser}
        onCreateUser={handleCreateDemoUser}
        initialMode={authModalMode}
      />

      <WalkthroughModal
        isOpen={isWalkthroughOpen}
        onClose={() => setIsWalkthroughOpen(false)}
        onNavigateTab={(tab) => setActiveTab(tab)}
      />

      <SafeMeetingPointsModal
        isOpen={isSafeSpotsOpen}
        onClose={() => setIsSafeSpotsOpen(false)}
        selectedCampusId={selectedCampus}
      />

      {/* Clean Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg border border-slate-800 text-xs font-semibold flex items-center gap-2">
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
