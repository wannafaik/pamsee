import React, { useState } from 'react';
import { 
  Wallet, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Clock, 
  ShieldCheck, 
  Building2, 
  Smartphone, 
  CheckCircle2, 
  AlertCircle, 
  Lock, 
  Sparkles,
  CreditCard,
  X,
  History
} from 'lucide-react';
import { UserProfile, UserWallet, WalletTransaction } from '../types';
import { CASHOUT_FEE_BANK, CASHOUT_FEE_EWALLET, formatRupiah } from '../utils/escrowRules';

interface WalletViewProps {
  wallet: UserWallet;
  currentUser: UserProfile;
  onExecuteCashout: (
    amount: number, 
    destinationType: 'bank' | 'ewallet', 
    targetProvider: string, 
    accountNumber: string
  ) => { success: boolean; message: string };
  onTopUp?: (amount: number) => void;
}

export const WalletView: React.FC<WalletViewProps> = ({
  wallet,
  currentUser,
  onExecuteCashout,
  onTopUp
}) => {
  const [isCashoutModalOpen, setIsCashoutModalOpen] = useState(false);
  const [isTopUpModalOpen, setIsTopUpModalOpen] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState<number>(100000);
  const [destinationType, setDestinationType] = useState<'bank' | 'ewallet'>('bank');
  const [targetProvider, setTargetProvider] = useState('BCA');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState(currentUser.name);
  const [cashoutAmount, setCashoutAmount] = useState<number>(100000);
  const [pin, setPin] = useState('');
  const [notification, setNotification] = useState<{ success: boolean; message: string } | null>(null);

  const fee = destinationType === 'bank' ? CASHOUT_FEE_BANK : CASHOUT_FEE_EWALLET;
  const netReceived = Math.max(0, cashoutAmount - fee);

  const handleOpenCashout = () => {
    setNotification(null);
    setCashoutAmount(Math.min(wallet.availableBalance, 100000));
    setAccountNumber('8820391290');
    setPin('');
    setIsCashoutModalOpen(true);
  };

  const handleSubmitCashout = (e: React.FormEvent) => {
    e.preventDefault();
    setNotification(null);

    if (cashoutAmount > wallet.availableBalance) {
      setNotification({
        success: false,
        message: 'Saldo tersedia tidak mencukupi untuk nominal penarikan ini.'
      });
      return;
    }

    if (cashoutAmount < 10000) {
      setNotification({
        success: false,
        message: 'Minimal penarikan saldo adalah Rp 10.000.'
      });
      return;
    }

    if (!pin || pin.length < 6) {
      setNotification({
        success: false,
        message: 'Masukkan 6-digit PIN keamanan dompet Pamsee Anda.'
      });
      return;
    }

    const res = onExecuteCashout(cashoutAmount, destinationType, targetProvider, accountNumber);
    setNotification(res);

    if (res.success) {
      setTimeout(() => {
        setIsCashoutModalOpen(false);
        setNotification(null);
      }, 1500);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Dompet Digital & Saldo Escrow Pamsee
          </h1>
          <p className="text-xs text-slate-500">
            Penyimpanan hasil penjualan barang kampus, saldo tertahan aman, dan penarikan cepat ke rekening pribadi
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onTopUp && (
            <button
              onClick={() => setIsTopUpModalOpen(true)}
              className="px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200"
            >
              <Sparkles className="w-4 h-4" />
              <span>+ Top Up Saldo</span>
            </button>
          )}

          <button
            onClick={handleOpenCashout}
            disabled={wallet.availableBalance < 10000}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer ${
              wallet.availableBalance >= 10000
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 text-white'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
            }`}
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>Tarik Dana (Cashout)</span>
          </button>
        </div>
      </div>

      {/* Balance Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Saldo Tersedia */}
        <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300">
              Saldo Tersedia (Siap Tarik)
            </span>
            <Wallet className="w-5 h-5 text-amber-400" />
          </div>

          <div className="text-3xl font-extrabold tracking-tight tabular-nums">
            {formatRupiah(wallet.availableBalance)}
          </div>

          <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Bisa ditarik ke Bank & E-Wallet</span>
            <span className="font-semibold text-amber-400">BI-FAST 24/7</span>
          </div>
        </div>

        {/* Saldo Tertahan Escrow */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Saldo Tertahan di Escrow
            </span>
            <Lock className="w-5 h-5 text-amber-600" />
          </div>

          <div className="text-3xl font-extrabold text-slate-900 tracking-tight tabular-nums">
            {formatRupiah(wallet.escrowHeldBalance)}
          </div>

          <div className="pt-2 border-t border-slate-100 text-xs text-slate-500 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            <span>Menunggu serah terima COD di kampus</span>
          </div>
        </div>

        {/* Total Dicairkan */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Total Dana Dicairkan
            </span>
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>

          <div className="text-3xl font-extrabold text-slate-900 tracking-tight tabular-nums">
            {formatRupiah(wallet.totalWithdrawn)}
          </div>

          <div className="pt-2 border-t border-slate-100 text-xs text-emerald-700 font-medium flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Transaksi Terverifikasi</span>
          </div>
        </div>
      </div>

      {/* Transaction History Ledger */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-4 sm:px-6 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-slate-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Riwayat Mutasi Dompet & Escrow
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            Catatan Transaksi
          </span>
        </div>

        {wallet.history.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-400">
            Belum ada riwayat transaksi dompet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {wallet.history.map((tx) => {
              const isIncome = tx.type === 'pemasukan_penjualan' || tx.type === 'refund_escrow';
              const isPending = tx.status === 'menunggu';

              return (
                <div
                  key={tx.id}
                  className="p-4 sm:px-6 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`p-2 rounded-lg shrink-0 ${
                      isIncome 
                        ? 'bg-emerald-50 text-emerald-700' 
                        : isPending
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-slate-100 text-slate-700'
                    }`}>
                      {isIncome ? (
                        <ArrowDownLeft className="w-4 h-4" />
                      ) : isPending ? (
                        <Clock className="w-4 h-4" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                        {tx.description}
                      </p>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                        <span className="capitalize">{tx.type.replace(/_/g, ' ')}</span>
                        <span>·</span>
                        <span className="tabular-nums">{new Date(tx.createdAt).toLocaleDateString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                        <span>·</span>
                        <span className={`font-semibold capitalize ${tx.status === 'berhasil' ? 'text-emerald-700' : 'text-amber-700'}`}>
                          {tx.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className={`text-sm font-bold block tabular-nums ${
                      isIncome 
                        ? 'text-emerald-700' 
                        : isPending
                        ? 'text-amber-700'
                        : 'text-slate-900'
                    }`}>
                      {isIncome ? '+' : '-'} {formatRupiah(tx.amount)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Cashout Modal */}
      {isCashoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
            
            <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-600 via-teal-700 to-emerald-800 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-white/10 rounded-xl">
                  <ArrowUpRight className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <h3 className="text-base font-bold">Penarikan Dana (Cashout)</h3>
                  <p className="text-xs text-emerald-100">
                    Pencairan Otomatis ke Rekening Bank atau E-Wallet
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsCashoutModalOpen(false)}
                className="p-1 rounded-lg text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitCashout} className="p-4 sm:p-6 overflow-y-auto space-y-4">
              
              {notification && (
                <div className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                  notification.success
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}>
                  {notification.success ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                  )}
                  <span>{notification.message}</span>
                </div>
              )}

              {/* Destination Radio */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Tujuan Pencairan Dana
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDestinationType('bank');
                      setTargetProvider('BCA');
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2 ${
                      destinationType === 'bank'
                        ? 'border-emerald-600 bg-emerald-50/80 font-bold text-emerald-950 shadow-xs'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <Building2 className="w-4 h-4 text-emerald-600" />
                    <div>
                      <span className="text-xs block">Rekening Bank</span>
                      <span className="text-[10px] text-slate-500 font-normal">BCA, Mandiri, BRI, BNI</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDestinationType('ewallet');
                      setTargetProvider('GoPay');
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2 ${
                      destinationType === 'ewallet'
                        ? 'border-emerald-600 bg-emerald-50/80 font-bold text-emerald-950 shadow-xs'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <Smartphone className="w-4 h-4 text-emerald-600" />
                    <div>
                      <span className="text-xs block">E-Wallet</span>
                      <span className="text-[10px] text-slate-500 font-normal">GoPay, OVO, Dana</span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Provider Selection */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Nama {destinationType === 'bank' ? 'Bank' : 'E-Wallet'}
                  </label>
                  <select
                    value={targetProvider}
                    onChange={(e) => setTargetProvider(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 bg-white"
                  >
                    {destinationType === 'bank' ? (
                      <>
                        <option value="BCA">Bank BCA</option>
                        <option value="Mandiri">Bank Mandiri</option>
                        <option value="BRI">Bank BRI</option>
                        <option value="BNI">Bank BNI</option>
                        <option value="BSI">Bank Syariah Indonesia (BSI)</option>
                      </>
                    ) : (
                      <>
                        <option value="GoPay">GoPay</option>
                        <option value="Dana">DANA</option>
                        <option value="OVO">OVO</option>
                        <option value="ShopeePay">ShopeePay</option>
                      </>
                    )}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Nomor Rekening / HP E-Wallet
                  </label>
                  <input
                    type="text"
                    required
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder="Contoh: 8820391290"
                    className="w-full text-xs font-mono px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Nama Pemilik */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Nama Pemilik Rekening (Sesuai KTP/Buku Tabungan)
                </label>
                <input
                  type="text"
                  required
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Nominal Tarik */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-bold text-slate-700">
                    Nominal Penarikan (Rp)
                  </label>
                  <span className="text-[11px] text-blue-700 font-bold">
                    Maks: {formatRupiah(wallet.availableBalance)}
                  </span>
                </div>
                <input
                  type="number"
                  min={10000}
                  step={10000}
                  max={wallet.availableBalance}
                  required
                  value={cashoutAmount}
                  onChange={(e) => setCashoutAmount(Number(e.target.value))}
                  className="w-full text-sm font-extrabold px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 text-emerald-800"
                />
              </div>

              {/* Fee Breakdown */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Nominal Penarikan</span>
                  <span className="font-semibold text-slate-900">{formatRupiah(cashoutAmount)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Biaya Transfer ({destinationType === 'bank' ? 'BI-FAST' : 'E-Wallet Gateway'})</span>
                  <span className="text-slate-500">{formatRupiah(fee)}</span>
                </div>
                <div className="pt-1.5 border-t border-slate-200 flex justify-between font-bold text-slate-900">
                  <span>Dana Bersih yang Diterima</span>
                  <span className="text-emerald-700 text-sm">{formatRupiah(netReceived)}</span>
                </div>
              </div>

              {/* Security PIN */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Masukkan PIN Transaksi Dompet (6 Digit)
                </label>
                <input
                  type="password"
                  maxLength={6}
                  required
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="******"
                  className="w-full text-center font-mono tracking-widest text-lg px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
                />
                <p className="text-[10px] text-slate-400 mt-0.5 text-center">
                  PIN standar demo: ketik angka apa saja 6 digit (contoh: 123456)
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer flex items-center justify-center gap-2"
                >
                  <ArrowUpRight className="w-4 h-4" />
                  Konfirmasi Penarikan Saldo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Top Up Modal */}
      {isTopUpModalOpen && onTopUp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
            <div className="p-4 bg-gradient-to-r from-blue-700 to-indigo-700 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-300" />
                <h3 className="text-sm font-bold">Top Up Saldo Dompet Pamsee</h3>
              </div>
              <button
                onClick={() => setIsTopUpModalOpen(false)}
                className="p-1 rounded-lg text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <p className="text-slate-600">
                Pilih nominal isi ulang saldo untuk akun <strong>{currentUser.name}</strong> ({currentUser.role === 'dosen' ? 'Dosen' : 'Mhs'}):
              </p>

              <div className="grid grid-cols-2 gap-2">
                {[50000, 100000, 250000, 500000].map((nom) => (
                  <button
                    key={nom}
                    type="button"
                    onClick={() => setTopUpAmount(nom)}
                    className={`p-2.5 rounded-xl border text-center font-bold text-xs transition-all cursor-pointer ${
                      topUpAmount === nom
                        ? 'border-blue-600 bg-blue-50 text-blue-900 ring-2 ring-blue-500/30'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    {formatRupiah(nom)}
                  </button>
                ))}
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-[11px] text-slate-500">
                <span className="font-semibold text-slate-700 block">Metode Top Up:</span>
                <span>QRIS Instant / Virtual Account BCA Kampus (Bebas Biaya Admin)</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  onTopUp(topUpAmount);
                  setIsTopUpModalOpen(false);
                }}
                className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Isi Ulang {formatRupiah(topUpAmount)} Sekarang</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
