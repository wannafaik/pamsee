import React, { useEffect, useRef, useState } from 'react';
import { 
  MapPin, 
  CheckCircle2, 
  AlertTriangle, 
  MessageSquare, 
  Send, 
  KeyRound, 
  Lock, 
  Unlock, 
  FileWarning, 
  Camera, 
  FileText, 
  ArrowLeftRight, 
  ShoppingBag, 
  Store, 
  Star,
  RotateCcw,
  Plus
} from 'lucide-react';
import { ChatMessage, Order, OrderStatus, UserProfile } from '../types';
import { CAMPUS_LIST, MOCK_USERS, DEFAULT_PRODUCT_IMAGE, formatShortUserName } from '../data/mockData';
import { formatRupiah } from '../utils/escrowRules';
import { QrScannerModal } from './QrScannerModal';
import { EscrowReceiptModal } from './EscrowReceiptModal';
import { ReviewModal } from './ReviewModal';

interface OrderEscrowTrackerProps {
  orders: Order[];
  currentUser: UserProfile;
  users?: UserProfile[];
  onUpdateOrderStatus: (
    orderId: string, 
    newStatus: OrderStatus, 
    notes?: string, 
    disputeReason?: string,
    meetingPoint?: string,
    meetingTime?: string
  ) => void;
  onSwitchUser?: (user: UserProfile) => void;
  onReviewOrder?: (orderId: string, rating: number, comment: string) => void;
  onCreateSampleOrder?: () => void;
  onResetDemoData?: () => void;
}

export const OrderEscrowTracker: React.FC<OrderEscrowTrackerProps> = ({
  orders,
  currentUser,
  users = MOCK_USERS,
  onUpdateOrderStatus,
  onSwitchUser,
  onReviewOrder,
  onCreateSampleOrder,
  onResetDemoData
}) => {
  const [roleFilter, setRoleFilter] = useState<'all' | 'bought' | 'sold'>('all');
  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    orders.length > 0 ? orders[0].id : ''
  );

  // In-app chat state
  const [messages, setMessages] = useState<Record<string, ChatMessage[]>>({
    'ORD-PAM-88912': [
      {
        id: 'msg_1',
        orderId: 'ORD-PAM-88912',
        senderId: 'usr_budi',
        senderName: 'Budi Prasetyo',
        text: 'Halo kak Siti! Pembayaran escrow sudah masuk. Bisa COD di Lobi Viktor?',
        timestamp: '15:22'
      },
      {
        id: 'msg_2',
        orderId: 'ORD-PAM-88912',
        senderId: 'usr_siti',
        senderName: 'Siti Nurhaliza',
        text: 'Bisa kak Budi! Besok siang jam 13:30 setelah selesai kuliah di ruang V.402 ya.',
        timestamp: '15:25'
      },
      {
        id: 'msg_3',
        orderId: 'ORD-PAM-88912',
        senderId: 'usr_siti',
        senderName: 'Siti Nurhaliza',
        text: 'Saya bawa kalkulator beserta hardcase & baterai cadangan buat dicoba langsung.',
        timestamp: '15:28'
      }
    ],
    'ORD-PAM-77301': [
      {
        id: 'msg_b1',
        orderId: 'ORD-PAM-77301',
        senderId: 'usr_siti',
        senderName: 'Siti Nurhaliza',
        text: 'Halo kak Budi, pembayaran jas almamater Unpam via BCA VA sudah berhasil.',
        timestamp: '16:46'
      },
      {
        id: 'msg_b2',
        orderId: 'ORD-PAM-77301',
        senderId: 'usr_budi',
        senderName: 'Budi Prasetyo',
        text: 'Halo Siti! Siap, jas almamater size L sudah bersih. Kita COD di Gedung A Kampus Pusat ya.',
        timestamp: '16:48'
      }
    ]
  });

  const [inputChatText, setInputChatText] = useState('');
  const [chatSenderRole, setChatSenderRole] = useState<'buyer' | 'seller'>('buyer');
  const [inputMeetingPoint, setInputMeetingPoint] = useState('');
  const [inputMeetingTime, setInputMeetingTime] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState<string | null>(null);
  const chatThreadRef = useRef<HTMLDivElement | null>(null);

  // Inspection Checklist State per order
  const [inspectionChecks, setInspectionChecks] = useState<Record<string, {
    visualMatch: boolean;
    functionNormal: boolean;
    noHiddenFlaws: boolean;
    metInCampus: boolean;
  }>>({});

  // Dispute modal state
  const [isDisputeModalOpen, setIsDisputeModalOpen] = useState(false);
  const [disputeCategory, setDisputeCategory] = useState<'barang_cacat' | 'tidak_sesuai_deskripsi' | 'penjual_tidak_hadir' | 'lainnya'>('barang_cacat');
  const [disputeReason, setDisputeReason] = useState('');

  // Modals
  const [isQrScannerOpen, setIsQrScannerOpen] = useState(false);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  const prevFirstOrderIdRef = useRef<string | undefined>(orders[0]?.id);

  useEffect(() => {
    const newestOrderId = orders[0]?.id;
    if (newestOrderId && newestOrderId !== prevFirstOrderIdRef.current) {
      prevFirstOrderIdRef.current = newestOrderId;
      setSelectedOrderId(newestOrderId);
    }
  }, [orders]);

  const boughtOrders = orders.filter(o => o.buyerId === currentUser.id);
  const soldOrders = orders.filter(o => o.sellerId === currentUser.id);

  let displayedOrders = orders;
  if (roleFilter === 'bought') displayedOrders = boughtOrders;
  if (roleFilter === 'sold') displayedOrders = soldOrders;

  const activeOrder = displayedOrders.find(o => o.id === selectedOrderId) || displayedOrders[0] || orders[0];

  const isBuyer = activeOrder && currentUser.id === activeOrder.buyerId;
  const isSeller = activeOrder && currentUser.id === activeOrder.sellerId;
  const campus = activeOrder ? CAMPUS_LIST.find(c => c.id === activeOrder.product.campusId) : null;

  useEffect(() => {
    if (!activeOrder) return;
    if (currentUser.id === activeOrder.sellerId) {
      setChatSenderRole('seller');
    } else {
      setChatSenderRole('buyer');
    }
  }, [activeOrder?.id, currentUser.id]);

  const activeOrderDefaultMessages: ChatMessage[] = activeOrder
    ? [
        {
          id: `msg_init_${activeOrder.id}`,
          orderId: activeOrder.id,
          senderId: activeOrder.buyerId,
          senderName: activeOrder.buyer.name,
          text: `Halo kak ${activeOrder.seller.name.split(' ')[0]}, pesanan ${activeOrder.product.title.slice(0, 36)} sudah saya bayar ke rekening bersama. Bisa COD di ${activeOrder.meetingPoint}?`,
          timestamp: 'Baru saja'
        }
      ]
    : [];

  const orderMessages = activeOrder
    ? messages[activeOrder.id] ?? activeOrderDefaultMessages
    : [];

  useEffect(() => {
    if (chatThreadRef.current) {
      chatThreadRef.current.scrollTop = chatThreadRef.current.scrollHeight;
    }
  }, [orderMessages.length, activeOrder?.id]);

  const sendChatMessage = (textToSend: string) => {
    if (!textToSend.trim() || !activeOrder) return;

    const sender = chatSenderRole === 'buyer' ? activeOrder.buyer : activeOrder.seller;
    const orderId = activeOrder.id;
    const timeLabel = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      orderId,
      senderId: sender.id,
      senderName: sender.name,
      text: textToSend.trim(),
      timestamp: timeLabel
    };

    setMessages(prev => {
      const existing = prev[orderId] ?? activeOrderDefaultMessages;
      return {
        ...prev,
        [orderId]: [...existing, newMsg]
      };
    });

    setInputChatText('');
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    sendChatMessage(inputChatText);
  };

  const handleSetMeeting = () => {
    if (!inputMeetingPoint || !inputMeetingTime || !activeOrder) return;

    const sender = chatSenderRole === 'buyer' ? activeOrder.buyer : activeOrder.seller;
    const meetingNotice: ChatMessage = {
      id: `msg_${Date.now()}`,
      orderId: activeOrder.id,
      senderId: sender.id,
      senderName: sender.name,
      text: `Kesepakatan Titik Temu COD Kampus:\nLokasi: ${inputMeetingPoint}\nWaktu: ${inputMeetingTime}`,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      isMeetingProposal: true,
      proposedLocation: inputMeetingPoint,
      proposedTime: inputMeetingTime
    };

    setMessages(prev => {
      const existing = prev[activeOrder.id] ?? activeOrderDefaultMessages;
      return {
        ...prev,
        [activeOrder.id]: [...existing, meetingNotice]
      };
    });

    onUpdateOrderStatus(
      activeOrder.id, 
      'JANJI_TEMU_COD', 
      `Titik temu: ${inputMeetingPoint} (${inputMeetingTime})`,
      undefined,
      inputMeetingPoint,
      inputMeetingTime
    );
  };

  const handleConfirmPhysicalMeeting = () => {
    if (!activeOrder) return;
    onUpdateOrderStatus(activeOrder.id, 'PENGECEKAN_FISIK', 'Sedang dalam pengecekan fisik di lokasi COD');
  };

  const handleValidateOtpAndRelease = () => {
    if (!activeOrder) return;
    setOtpError(null);
    if (otpInput.trim() !== activeOrder.handoverOtp) {
      setOtpError(`Kode OTP tidak cocok. Pastikan memasukkan 6 digit angka dari pembeli (Contoh demo: ${activeOrder.handoverOtp}).`);
      return;
    }

    onUpdateOrderStatus(activeOrder.id, 'SELESAI_DANA_CAIR', 'Barang sesuai, OTP tervalidasi, saldo escrow dilepas ke penjual');
    setOtpInput('');
  };

  const currentChecks = activeOrder ? inspectionChecks[activeOrder.id] || {
    visualMatch: false,
    functionNormal: false,
    noHiddenFlaws: false,
    metInCampus: false
  } : {
    visualMatch: false,
    functionNormal: false,
    noHiddenFlaws: false,
    metInCampus: false
  };

  const checkedCount = [
    currentChecks.visualMatch,
    currentChecks.functionNormal,
    currentChecks.noHiddenFlaws,
    currentChecks.metInCampus
  ].filter(Boolean).length;

  const isAllChecksPassed = checkedCount === 4;

  const handleToggleCheck = (field: 'visualMatch' | 'functionNormal' | 'noHiddenFlaws' | 'metInCampus') => {
    if (!activeOrder) return;
    setInspectionChecks(prev => ({
      ...prev,
      [activeOrder.id]: {
        ...currentChecks,
        [field]: !currentChecks[field]
      }
    }));
  };

  const handleCheckAll = () => {
    if (!activeOrder) return;
    setInspectionChecks(prev => ({
      ...prev,
      [activeOrder.id]: {
        visualMatch: true,
        functionNormal: true,
        noHiddenFlaws: true,
        metInCampus: true
      }
    }));
  };

  const handleDirectConfirmByBuyer = () => {
    if (!activeOrder) return;
    onUpdateOrderStatus(activeOrder.id, 'SELESAI_DANA_CAIR', 'Pembeli mengonfirmasi barang telah diterima dalam kondisi sesuai');
    setTimeout(() => {
      setIsReviewModalOpen(true);
    }, 400);
  };

  const handleRaiseDispute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputeReason.trim() || !activeOrder) return;

    const formattedReason = `[${disputeCategory.replace(/_/g, ' ').toUpperCase()}] ${disputeReason.trim()}`;
    onUpdateOrderStatus(activeOrder.id, 'SENGKETA_DIBATALKAN', undefined, formattedReason);
    setIsDisputeModalOpen(false);
    setDisputeReason('');
  };

  const handleReviewSubmit = (orderId: string, rating: number, comment: string) => {
    if (onReviewOrder) {
      onReviewOrder(orderId, rating, comment);
    }
    setIsReviewModalOpen(false);
  };

  const steps: { status: OrderStatus; label: string; desc: string }[] = [
    { 
      status: 'DANA_DITAHAN_ESCROW', 
      label: '1. Dana di Escrow', 
      desc: 'Uang ditahan aman' 
    },
    { 
      status: 'JANJI_TEMU_COD', 
      label: '2. Janji Temu COD', 
      desc: 'Sepakati lokasi kampus' 
    },
    { 
      status: 'PENGECEKAN_FISIK', 
      label: '3. Cek Fisik Barang', 
      desc: 'Uji barang di tempat' 
    },
    { 
      status: 'SELESAI_DANA_CAIR', 
      label: '4. Selesai & Cair', 
      desc: 'Dana masuk penjual' 
    }
  ];

  const getStepIndex = (s: OrderStatus) => {
    if (s === 'MENUNGGU_PEMBAYARAN') return 0;
    if (s === 'DANA_DITAHAN_ESCROW') return 1;
    if (s === 'JANJI_TEMU_COD') return 2;
    if (s === 'PENGECEKAN_FISIK') return 3;
    if (s === 'SELESAI_DANA_CAIR') return 4;
    return -1;
  };

  const currentStepIdx = activeOrder ? getStepIndex(activeOrder.status) : 0;

  const getStatusLabel = (s: OrderStatus) => {
    switch (s) {
      case 'DANA_DITAHAN_ESCROW': return 'Dana Ditahan Escrow';
      case 'JANJI_TEMU_COD': return 'Janji Temu COD';
      case 'PENGECEKAN_FISIK': return 'Cek Fisik di Lokasi';
      case 'SELESAI_DANA_CAIR': return 'Selesai · Dana Cair';
      case 'SENGKETA_DIBATALKAN': return 'Dibatalkan · Refund';
      default: return 'Menunggu Pembayaran';
    }
  };

  return (
    <div className="space-y-6 pb-16">
      
      {/* Top Section: Title, Role Filter & Subtle Simulation Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Pesanan & Pelacakan Escrow COD
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Pilih transaksi di sebelah kiri untuk mengatur janji temu, memeriksa fisik barang, atau mencairkan dana.
            </p>
          </div>

          {/* Role Filter Segmented Controls */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl self-start lg:self-center">
            <button
              type="button"
              onClick={() => setRoleFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                roleFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Semua ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => setRoleFilter('bought')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                roleFilter === 'bought'
                  ? 'bg-white text-blue-600 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Sebagai Pembeli ({boughtOrders.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setRoleFilter('sold')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                roleFilter === 'sold'
                  ? 'bg-white text-indigo-600 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>Sebagai Penjual ({soldOrders.length})</span>
            </button>
          </div>
        </div>

        {/* Clean Role Switcher & Demo Helpers */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-slate-500 font-medium">Simulasi Sudut Pandang Akun:</span>
            <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg">
              {users.map((usr) => {
                const isCurrent = currentUser.id === usr.id;
                const roleLabel = `${formatShortUserName(usr, 'first')} (${usr.role === 'dosen' ? 'Dosen' : 'Mhs'})`;
                return (
                  <button
                    key={usr.id}
                    type="button"
                    onClick={() => onSwitchUser && onSwitchUser(usr)}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isCurrent
                        ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {roleLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onCreateSampleOrder && (
              <button
                type="button"
                onClick={onCreateSampleOrder}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Buat Pesanan Simulasi</span>
              </button>
            )}
            {onResetDemoData && (
              <button
                type="button"
                onClick={onResetDemoData}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Data</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Empty State if no orders match filter */}
      {displayedOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-xl bg-slate-100 flex items-center justify-center text-slate-500">
            {roleFilter === 'bought' ? <ShoppingBag className="w-6 h-6" /> : <Store className="w-6 h-6" />}
          </div>
          <h3 className="text-base font-bold text-slate-900">
            {roleFilter === 'bought' ? 'Belum ada pesanan pembelian' : 'Belum ada pesanan penjualan'}
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {roleFilter === 'bought' 
              ? 'Akun ini belum membeli barang. Anda dapat melihat semua transaksi atau beralih ke akun lain.'
              : 'Belum ada pesanan masuk untuk barang di etalase akun ini.'}
          </p>
          <button
            type="button"
            onClick={() => setRoleFilter('all')}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Lihat Semua Pesanan ({orders.length})
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* COLUMN 1 (3 cols): Visible Order Selector Sidebar */}
          <aside className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Daftar Transaksi ({displayedOrders.length})
              </h2>
            </div>

            <div className="divide-y divide-slate-100 max-h-[640px] overflow-y-auto">
              {displayedOrders.map((ord) => {
                const isSelected = activeOrder?.id === ord.id;
                const userIsBuyer = currentUser.id === ord.buyerId;
                const userIsSeller = currentUser.id === ord.sellerId;

                return (
                  <button
                    key={ord.id}
                    type="button"
                    onClick={() => {
                      setSelectedOrderId(ord.id);
                      setOtpError(null);
                    }}
                    className={`w-full text-left p-4 transition-colors cursor-pointer flex items-start gap-3 ${
                      isSelected
                        ? 'bg-blue-50/70'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <img
                      src={ord.product.images[0] || DEFAULT_PRODUCT_IMAGE}
                      alt={ord.product.title}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = DEFAULT_PRODUCT_IMAGE;
                      }}
                      className="w-12 h-12 rounded-lg object-cover shrink-0 border border-slate-200"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-1 text-[11px] text-slate-500">
                        <span className="font-mono font-semibold text-slate-700">{ord.id}</span>
                        <span className="font-semibold text-blue-600">
                          {userIsBuyer ? 'Pembeli' : userIsSeller ? 'Penjual' : 'Pengamat'}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-900 line-clamp-1">
                        {ord.product.title}
                      </p>
                      <div className="flex items-center justify-between text-xs pt-0.5">
                        <span className="font-bold text-slate-900 tabular-nums">
                          {formatRupiah(ord.amount)}
                        </span>
                        <span className="text-[11px] text-slate-500 truncate max-w-[110px]">
                          {getStatusLabel(ord.status)}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* COLUMN 2 (5 cols): Active Order Stepper, Next Step Action & Verification */}
          <div className="lg:col-span-5 space-y-6">
            {activeOrder && (
              <>
                {/* Main Order Detail Card */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
                  
                  {/* Role Context Bar with 1-Click Counterparty Switch */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="text-slate-500 block">Posisi Anda di transaksi ini:</span>
                      <strong className="text-slate-900 font-bold text-sm">
                        {isBuyer 
                          ? `Pembeli (Membeli dari ${activeOrder.seller.name})`
                          : isSeller 
                          ? `Penjual (Menjual ke ${activeOrder.buyer.name})`
                          : `Pengamat (${activeOrder.buyer.name} & ${activeOrder.seller.name})`}
                      </strong>
                    </div>

                    {onSwitchUser && (
                      <button
                        type="button"
                        onClick={() => onSwitchUser(isBuyer ? activeOrder.seller : activeOrder.buyer)}
                        className="px-3 py-1.5 bg-white hover:bg-slate-100 text-blue-600 border border-slate-200 font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <ArrowLeftRight className="w-3.5 h-3.5" />
                        <span>Ganti ke {isBuyer ? `Penjual (${activeOrder.seller.name.split(' ')[0]})` : `Pembeli (${activeOrder.buyer.name.split(' ')[0]})`}</span>
                      </button>
                    )}
                  </div>

                  {/* Product & Receipt Header */}
                  <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-700">{activeOrder.id}</span>
                        <span>·</span>
                        <span>Metode {activeOrder.paymentMethod.toUpperCase()}</span>
                        <span>·</span>
                        <span className="font-semibold text-slate-800">{getStatusLabel(activeOrder.status)}</span>
                      </div>
                      <h2 className="text-base font-bold text-slate-900 leading-snug">
                        {activeOrder.product.title}
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsReceiptModalOpen(true)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <FileText className="w-3.5 h-3.5 text-slate-600" />
                      <span>Bukti Resi</span>
                    </button>
                  </div>

                  {/* Clean 4-Step Progress Timeline */}
                  {activeOrder.status !== 'SENGKETA_DIBATALKAN' ? (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {steps.map((st, idx) => {
                        const isDone = currentStepIdx >= idx + 1;
                        const isCurrent = currentStepIdx === idx + 1;
                        return (
                          <div
                            key={st.status}
                            className={`p-3 rounded-xl border transition-colors ${
                              isCurrent
                                ? 'bg-blue-50/60 border-blue-600'
                                : isDone
                                ? 'bg-emerald-50/40 border-emerald-200'
                                : 'bg-slate-50 border-slate-200/70 opacity-60'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className={`text-xs font-bold ${isCurrent ? 'text-blue-700' : isDone ? 'text-emerald-800' : 'text-slate-600'}`}>
                                {st.label}
                              </span>
                              {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                            </div>
                            <p className="text-[11px] text-slate-500 leading-snug">
                              {st.desc}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 text-xs text-red-900">
                      <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <strong className="font-bold block">Transaksi Dibatalkan & Dana Direfund</strong>
                        <p>Alasan: "{activeOrder.disputeReason || 'Barang tidak sesuai kondisi saat cek fisik'}"</p>
                        <p className="font-semibold text-red-700">
                          Dana sebesar {formatRupiah(activeOrder.amount)} telah dikembalikan 100% ke saldo pembeli.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Financial Breakdown & Meeting Info */}
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/70 space-y-3 text-xs">
                    <div className="grid grid-cols-3 gap-2 pb-3 border-b border-slate-200/70">
                      <div>
                        <span className="text-slate-500 block">Dana di Escrow</span>
                        <strong className="text-sm font-bold text-slate-900 tabular-nums">
                          {formatRupiah(activeOrder.amount)}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Biaya Rekber</span>
                        <strong className="text-sm font-semibold text-slate-700 tabular-nums">
                          {formatRupiah(activeOrder.adminFee)}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Diterima Penjual</span>
                        <strong className="text-sm font-bold text-emerald-700 tabular-nums">
                          {formatRupiah(activeOrder.netSellerAmount)}
                        </strong>
                      </div>
                    </div>

                    <div className="flex items-start gap-2 text-slate-600">
                      <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-slate-800">Lokasi & Waktu COD: </span>
                        <span>{activeOrder.meetingPoint || campus?.meetingPoints[0]} · {activeOrder.meetingTime || 'Waktu disepakati di chat'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Completed State & Review Trigger */}
                  {activeOrder.status === 'SELESAI_DANA_CAIR' && (
                    <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-3 text-xs">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-emerald-900 font-bold">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>Transaksi Selesai · Dana Telah Cair ke Penjual</span>
                        </div>
                        {isBuyer && !activeOrder.rating && (
                          <button
                            type="button"
                            onClick={() => setIsReviewModalOpen(true)}
                            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg cursor-pointer transition-colors flex items-center gap-1.5"
                          >
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            <span>Beri Ulasan</span>
                          </button>
                        )}
                      </div>

                      {activeOrder.rating && (
                        <div className="pt-2 border-t border-emerald-200/70 flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1 text-amber-500 font-bold">
                              <Star className="w-3.5 h-3.5 fill-amber-400" />
                              <span>Rating Pembeli: {activeOrder.rating}/5.0</span>
                            </div>
                            <p className="text-slate-700 italic mt-0.5">
                              "{activeOrder.reviewComment}"
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* ROLE-BASED ACTION CARD: Clear Next Step Guidance */}
                {activeOrder.status !== 'SELESAI_DANA_CAIR' && activeOrder.status !== 'SENGKETA_DIBATALKAN' && (
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
                    
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <KeyRound className="w-5 h-5 text-blue-600" />
                        <div>
                          <h3 className="text-sm font-bold text-slate-900">
                            {isBuyer 
                              ? 'Langkah Pembeli: Cek Fisik & Serah Terima' 
                              : isSeller 
                              ? 'Langkah Penjual: Validasi Kode OTP Pembeli' 
                              : 'Validasi Serah Terima COD'}
                          </h3>
                          <p className="text-xs text-slate-500">
                            {isBuyer 
                              ? 'Periksa kondisi barang saat bertemu sebelum mencairkan dana' 
                              : 'Masukkan kode OTP 6-digit dari pembeli untuk mencairkan dana'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Step Transition Prompt if still in DANA_DITAHAN_ESCROW or JANJI_TEMU_COD */}
                    {(activeOrder.status === 'DANA_DITAHAN_ESCROW' || activeOrder.status === 'JANJI_TEMU_COD') && (
                      <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div className="text-slate-700">
                          <strong className="font-bold text-slate-900 block">Sudah bertemu di lokasi COD kampus?</strong>
                          <span>Lanjutkan ke tahap pengecekan fisik barang bersama.</span>
                        </div>
                        <button
                          type="button"
                          onClick={handleConfirmPhysicalMeeting}
                          className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Mulai Cek Fisik di Tempat
                        </button>
                      </div>
                    )}

                    {/* BUYER VIEW */}
                    {isBuyer && (
                      <div className="space-y-4">
                        {/* 4-Point Physical Inspection Checklist */}
                        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-xs text-slate-800">
                              Checklist Pengecekan Fisik ({checkedCount}/4 selesai)
                            </span>
                            {!isAllChecksPassed && (
                              <button
                                type="button"
                                onClick={handleCheckAll}
                                className="text-xs font-semibold text-blue-600 hover:text-blue-800 cursor-pointer"
                              >
                                Centang Semua
                              </button>
                            )}
                          </div>

                          <div className="space-y-2 text-xs">
                            {[
                              { key: 'visualMatch' as const, label: '1. Kondisi fisik & warna barang sesuai foto etalase' },
                              { key: 'functionNormal' as const, label: '2. Fungsi barang / modul diuji normal di tempat' },
                              { key: 'noHiddenFlaws' as const, label: '3. Tidak ada cacat tersembunyi yang merugikan' },
                              { key: 'metInCampus' as const, label: '4. Bertemu langsung di titik aman kampus Unpam' }
                            ].map((item) => (
                              <label
                                key={item.key}
                                className="flex items-center gap-2.5 p-2 bg-white border border-slate-200/80 rounded-lg cursor-pointer hover:border-slate-300 transition-colors"
                              >
                                <input
                                  type="checkbox"
                                  checked={currentChecks[item.key]}
                                  onChange={() => handleToggleCheck(item.key)}
                                  className="w-4 h-4 rounded text-blue-600 focus:ring-0 cursor-pointer"
                                />
                                <span className="text-slate-700">{item.label}</span>
                              </label>
                            ))}
                          </div>
                        </div>

                        {/* Secret Buyer OTP Box */}
                        <div className="p-4 bg-slate-900 text-white rounded-xl text-center space-y-1.5">
                          <span className="text-[11px] font-medium text-slate-400 block">
                            Kode OTP Serah Terima Anda (Berikan ke Penjual saat Barang Cocok):
                          </span>
                          <div className="text-3xl font-mono font-black tracking-widest text-amber-400 py-1 tabular-nums">
                            {activeOrder.handoverOtp}
                          </div>
                        </div>

                        {/* Buyer Primary & Secondary Action Buttons */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={handleDirectConfirmByBuyer}
                            className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-2"
                          >
                            <Unlock className="w-4 h-4" />
                            <span>Barang Sesuai · Cairkan Dana</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setIsDisputeModalOpen(true)}
                            className="py-2.5 px-4 bg-white hover:bg-red-50 text-red-600 border border-red-200 text-xs font-semibold rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-2"
                          >
                            <AlertTriangle className="w-4 h-4" />
                            <span>Ajukan Komplain / Refund</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* SELLER VIEW */}
                    {isSeller && (
                      <div className="space-y-4">
                        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-600 font-medium">Masukkan 6-Digit OTP dari Pembeli:</span>
                            <button
                              type="button"
                              onClick={() => {
                                setOtpInput(activeOrder.handoverOtp);
                                setOtpError(null);
                              }}
                              className="text-blue-600 hover:text-blue-800 font-semibold cursor-pointer"
                            >
                              Isi Otomatis ({activeOrder.handoverOtp})
                            </button>
                          </div>

                          <div className="flex gap-2">
                            <input
                              type="text"
                              maxLength={6}
                              value={otpInput}
                              onChange={(e) => setOtpInput(e.target.value)}
                              placeholder="Contoh: 482915"
                              aria-label="Kode OTP 6 digit dari pembeli"
                              className="flex-1 text-center font-mono text-lg font-bold py-2 px-3 bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600 tabular-nums"
                            />
                            <button
                              type="button"
                              onClick={handleValidateOtpAndRelease}
                              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                            >
                              Verifikasi & Cairkan
                            </button>
                          </div>

                          {otpError && (
                            <p className="text-xs text-red-600 font-medium">
                              {otpError}
                            </p>
                          )}

                          <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between gap-2">
                            <span className="text-[11px] text-slate-500">
                              Atau pindai langsung kode QR di HP pembeli:
                            </span>
                            <button
                              type="button"
                              onClick={() => setIsQrScannerOpen(true)}
                              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
                            >
                              <Camera className="w-3.5 h-3.5" />
                              <span>Scan QR Pembeli</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* OBSERVER VIEW */}
                    {!isBuyer && !isSeller && (
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center space-y-3 text-xs">
                        <p className="text-slate-600">
                          Anda sedang melihat transaksi antara <strong>{activeOrder.buyer.name}</strong> dan <strong>{activeOrder.seller.name}</strong>.
                        </p>
                        {onSwitchUser && (
                          <div className="flex justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => onSwitchUser(activeOrder.buyer)}
                              className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg cursor-pointer"
                            >
                              Uji Sebagai Pembeli ({activeOrder.buyer.name.split(' ')[0]})
                            </button>
                            <button
                              type="button"
                              onClick={() => onSwitchUser(activeOrder.seller)}
                              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg cursor-pointer"
                            >
                              Uji Sebagai Penjual ({activeOrder.seller.name.split(' ')[0]})
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          {/* COLUMN 3 (4 cols): In-App Chat & Meeting Coordinator */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 flex flex-col h-[680px] overflow-hidden">
            
            {/* Chat Header */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <MessageSquare className="w-4 h-4 text-blue-600 shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-slate-900">
                    Chat Pembeli &amp; Penjual
                  </h3>
                  <p className="text-[11px] text-slate-500 truncate">
                    {activeOrder
                      ? `${activeOrder.buyer.name.split(' ')[0]} ↔ ${activeOrder.seller.name.split(' ')[0]}`
                      : 'Chat Civitas'}
                  </p>
                </div>
              </div>
            </div>

            {/* Meeting Point Coordinator */}
            <div className="p-3.5 bg-slate-50 border-b border-slate-200/80 space-y-2 text-xs">
              <span className="font-semibold text-slate-800 text-[11px] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-blue-600" /> Atur Lokasi &amp; Jam Pertemuan COD:
              </span>
              <select
                value={inputMeetingPoint}
                onChange={(e) => setInputMeetingPoint(e.target.value)}
                aria-label="Pilih Titik Temu Kampus"
                className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-600"
              >
                <option value="">Pilih Titik Temu Kampus...</option>
                {campus?.meetingPoints.map((point) => (
                  <option key={point} value={point}>
                    {point}
                  </option>
                ))}
              </select>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputMeetingTime}
                  onChange={(e) => setInputMeetingTime(e.target.value)}
                  placeholder="Waktu (misal: Besok 13:30 WIB)"
                  aria-label="Waktu Pertemuan COD"
                  className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="button"
                  onClick={handleSetMeeting}
                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-lg shrink-0 transition-colors cursor-pointer"
                >
                  Update Janji
                </button>
              </div>
            </div>

            {/* Messages Thread */}
            <div ref={chatThreadRef} className="flex-1 p-4 overflow-y-auto space-y-3 bg-white">
              {orderMessages.map((msg) => {
                const msgIsBuyer = activeOrder ? msg.senderId === activeOrder.buyerId : false;
                const activeSenderId = activeOrder
                  ? chatSenderRole === 'buyer'
                    ? activeOrder.buyerId
                    : activeOrder.sellerId
                  : currentUser.id;
                const isMine = msg.senderId === activeSenderId;
                const roleTag = msgIsBuyer ? 'Pembeli' : 'Penjual';

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                  >
                    <span className="text-[10px] text-slate-400 mb-1 px-1">
                      {msg.senderName.split(' ')[0]} ({roleTag}) · {msg.timestamp}
                    </span>
                    <div
                      className={`max-w-[88%] rounded-xl p-3 text-xs leading-relaxed whitespace-pre-line ${
                        msg.isMeetingProposal
                          ? 'bg-amber-50 text-amber-950 font-medium border border-amber-200'
                          : isMine
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-800'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Dual-Role Chat Switcher + Quick Prompts + Input */}
            <div className="p-3 bg-slate-50 border-t border-slate-200/80 space-y-2.5">
              {activeOrder && (
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-slate-500 font-medium shrink-0">Kirim sebagai:</span>
                  <div className="flex items-center gap-1 bg-slate-200/70 p-0.5 rounded-lg flex-1">
                    <button
                      type="button"
                      onClick={() => setChatSenderRole('buyer')}
                      className={`flex-1 py-1 px-2 rounded-md font-semibold transition-colors cursor-pointer truncate ${
                        chatSenderRole === 'buyer'
                          ? 'bg-white text-blue-700 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Pembeli ({activeOrder.buyer.name.split(' ')[0]})
                    </button>
                    <button
                      type="button"
                      onClick={() => setChatSenderRole('seller')}
                      className={`flex-1 py-1 px-2 rounded-md font-semibold transition-colors cursor-pointer truncate ${
                        chatSenderRole === 'seller'
                          ? 'bg-white text-indigo-700 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Penjual ({activeOrder.seller.name.split(' ')[0]})
                    </button>
                  </div>
                </div>
              )}

              {/* Quick Chat Chips */}
              {activeOrder && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
                  {(chatSenderRole === 'buyer'
                    ? [
                        'Halo kak, bisa COD jam berapa?',
                        'Saya sudah di titik temu COD',
                        `Barang cocok! Ini OTP-nya: ${activeOrder.handoverOtp}`
                      ]
                    : [
                        'Siap kak, saya otw ke lokasi COD',
                        'Barang mulus & lengkap siap dicek',
                        'OTP sudah diinput, terima kasih!'
                      ]
                  ).map((quickText) => (
                    <button
                      key={quickText}
                      type="button"
                      onClick={() => sendChatMessage(quickText)}
                      className="shrink-0 px-2.5 py-1 bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-slate-700 hover:text-blue-700 rounded-lg text-[11px] font-medium transition-colors cursor-pointer"
                    >
                      {quickText}
                    </button>
                  ))}
                </div>
              )}

              {/* Chat Input */}
              <form
                onSubmit={handleSendMessage}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={inputChatText}
                  onChange={(e) => setInputChatText(e.target.value)}
                  placeholder={
                    chatSenderRole === 'buyer'
                      ? `Tulis chat sebagai Pembeli (${activeOrder?.buyer.name.split(' ')[0] || 'Pembeli'})...`
                      : `Tulis chat sebagai Penjual (${activeOrder?.seller.name.split(' ')[0] || 'Penjual'})...`
                  }
                  aria-label="Tulis pesan chat"
                  className="flex-1 text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="submit"
                  aria-label="Kirim Pesan"
                  className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors cursor-pointer shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Dispute Modal */}
      {isDisputeModalOpen && activeOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center gap-3 text-red-600">
              <FileWarning className="w-6 h-6 shrink-0" />
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Ajukan Pembatalan & Refund Escrow
                </h3>
                <p className="text-xs text-slate-500">
                  Dana {formatRupiah(activeOrder.amount)} akan dikembalikan ke saldo Anda
                </p>
              </div>
            </div>

            <form onSubmit={handleRaiseDispute} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Kategori Masalah:
                </label>
                <select
                  value={disputeCategory}
                  onChange={(e) => setDisputeCategory(e.target.value as any)}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 bg-white"
                >
                  <option value="barang_cacat">Barang Rusak / Cacat Fisik</option>
                  <option value="tidak_sesuai_deskripsi">Tidak Sesuai Deskripsi</option>
                  <option value="penjual_tidak_hadir">Penjual Tidak Hadir di Lokasi COD</option>
                  <option value="lainnya">Alasan Lainnya</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Penjelasan Detail:
                </label>
                <textarea
                  rows={3}
                  required
                  value={disputeReason}
                  onChange={(e) => setDisputeReason(e.target.value)}
                  placeholder="Jelaskan ketidaksesuaian barang saat dicek di kampus..."
                  className="w-full text-xs p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsDisputeModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Konfirmasi Batal & Refund
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Scanner Modal */}
      {activeOrder && (
        <QrScannerModal
          isOpen={isQrScannerOpen}
          onClose={() => setIsQrScannerOpen(false)}
          expectedOtp={activeOrder.handoverOtp}
          onScanSuccess={() => {
            onUpdateOrderStatus(activeOrder.id, 'SELESAI_DANA_CAIR', 'Barang sesuai via Scan QR Kamera, saldo escrow cair ke penjual');
          }}
        />
      )}

      {/* Official Escrow Digital Receipt Modal */}
      <EscrowReceiptModal
        order={isReceiptModalOpen && activeOrder ? activeOrder : null}
        onClose={() => setIsReceiptModalOpen(false)}
      />

      {/* Seller Review Modal */}
      <ReviewModal
        isOpen={isReviewModalOpen}
        order={activeOrder}
        onClose={() => setIsReviewModalOpen(false)}
        onSubmitReview={handleReviewSubmit}
      />
    </div>
  );
};
