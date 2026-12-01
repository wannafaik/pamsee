import React from 'react';
import { CampusId, UserProfile } from '../types';
import { formatShortUserName } from '../data/mockData';
import { formatRupiah } from '../utils/escrowRules';

interface NavbarProps {
  activeTab: 'catalog' | 'orders' | 'seller' | 'wallet' | 'architecture';
  setActiveTab: (tab: 'catalog' | 'orders' | 'seller' | 'wallet' | 'architecture') => void;
  selectedCampus: CampusId | 'all';
  setSelectedCampus: (campus: CampusId | 'all') => void;
  currentUser: UserProfile;
  setCurrentUser: (user: UserProfile) => void;
  walletBalance: number;
  activeOrdersCount: number;
  onOpenAuthModal: () => void;
  onOpenWalkthroughModal?: () => void;
  onOpenSafeSpotsModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  walletBalance,
  activeOrdersCount,
  onOpenAuthModal
}) => {
  const navItems: { id: 'catalog' | 'orders' | 'seller' | 'wallet' | 'architecture'; label: string }[] = [
    { id: 'catalog', label: 'Katalog' },
    { id: 'orders', label: activeOrdersCount > 0 ? `Pesanan (${activeOrdersCount})` : 'Pesanan' },
    { id: 'seller', label: 'Etalase' },
    { id: 'wallet', label: `Dompet (${formatRupiah(walletBalance)})` },
    { id: 'architecture', label: 'Arsitektur' }
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2.5 sm:gap-8">
        {/* Zone 1: Single-line Brand Title */}
        <button
          type="button"
          onClick={() => setActiveTab('catalog')}
          className="text-sm sm:text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer hover:text-blue-600 transition-colors"
        >
          PAMSEE UNPAM
        </button>

        {/* Zone 2: 5 Single-line Nav Links */}
        <nav aria-label="Navigasi Utama" className="flex items-center gap-3 sm:gap-6 overflow-x-auto scrollbar-none">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`py-5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  isActive
                    ? 'border-blue-600 text-blue-600 font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.id === 'wallet' ? (
                  <>
                    <span>Dompet</span>
                    <span className="hidden lg:inline"> ({formatRupiah(walletBalance)})</span>
                  </>
                ) : (
                  item.label
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action (User Profile & Role Trigger) */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenAuthModal}
            className="px-2.5 sm:px-4 py-1.5 sm:py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200/80 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{formatShortUserName(currentUser, 'first')}</span>
            <span className="hidden sm:inline"> · {currentUser.role === 'dosen' ? 'Dosen' : 'Mahasiswa'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
