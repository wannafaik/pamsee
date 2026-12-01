import React, { useState } from 'react';
import { 
  X, 
  MapPin, 
  ShieldCheck, 
  Camera, 
  Zap, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  Building2,
  Users,
  Compass
} from 'lucide-react';
import { CampusId } from '../types';
import { CAMPUS_LIST } from '../data/mockData';

interface SafeMeetingPointsModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCampusId?: CampusId | 'all';
}

interface SafeSpotDetail {
  id: string;
  campusId: CampusId;
  name: string;
  exactLocation: string;
  features: string[];
  recommendedHours: string;
  safetyScore: string;
  hasCctv: boolean;
  hasSecurity: boolean;
  hasPowerOutlet: boolean;
  notes: string;
}

const SAFE_SPOTS_DATA: SafeSpotDetail[] = [
  // Kampus Pusat
  {
    id: 'pusat_lobi_a',
    campusId: 'pusat',
    name: 'Lobi Utama Gedung A (Depan Rektorat)',
    exactLocation: 'Lantai 1 Gedung A, dekat resepsionis utama',
    features: ['Pengawasan CCTV 24 Jam', 'Pos Satpam Utama', 'Penerangan Sangat Terang', 'Tersedia Tempat Duduk'],
    recommendedHours: '08:00 - 20:00 WIB',
    safetyScore: 'Tinggi (Direkomendasikan)',
    hasCctv: true,
    hasSecurity: true,
    hasPowerOutlet: true,
    notes: 'Titik COD paling aman untuk barang berharga seperti laptop atau gadget. Ada satpam berseragam selalu berjaga.'
  },
  {
    id: 'pusat_perpus',
    campusId: 'pusat',
    name: 'Area Depan Perpustakaan Pusat Lantai 2',
    exactLocation: 'Gedung B Lantai 2, lobi luar perpustakaan',
    features: ['Suasana Kondusif', 'Colokan Listrik Banyak', 'Pengawasan CCTV Kampus', 'Meja Luas'],
    recommendedHours: '08:30 - 17:00 WIB',
    safetyScore: 'Tinggi',
    hasCctv: true,
    hasSecurity: true,
    hasPowerOutlet: true,
    notes: 'Sangat cocok untuk COD buku, modul kuliah, dan pengujian laptop/perangkat elektronik.'
  },
  {
    id: 'pusat_kantin',
    campusId: 'pusat',
    name: 'Kantin Belakang Gedung B',
    exactLocation: 'Area makan terpadu bagian tengah',
    features: ['Ramai Mahasiswa', 'Banyak Meja & Kursi', 'Bisa Sambil Ngopi/Makan'],
    recommendedHours: '09:00 - 18:00 WIB',
    safetyScore: 'Sedang - Ramai',
    hasCctv: true,
    hasSecurity: false,
    hasPowerOutlet: false,
    notes: 'Cocok untuk COD santai pakaian, jaket almamater, atau barang hobi.'
  },

  // Kampus Viktor
  {
    id: 'viktor_lobi_utama',
    campusId: 'viktor',
    name: 'Lobi Megah Gedung Viktor Lantai 1',
    exactLocation: 'Lantai 1 dekat air mancur / information desk Viktor',
    features: ['CCTV 360 Derajat', 'Pos Satpam Dekat Pintu Utama', 'Full AC & Sangat Luas', 'Colokan Tersedia'],
    recommendedHours: '07:30 - 21:00 WIB',
    safetyScore: 'Tinggi (Zona Emas COD)',
    hasCctv: true,
    hasSecurity: true,
    hasPowerOutlet: true,
    notes: 'Titik temu terfavorit mahasiswa kampus Viktor. Sangat nyaman, terang, dan aman untuk uji coba fisik.'
  },
  {
    id: 'viktor_atm',
    campusId: 'viktor',
    name: 'Depan ATM Center Viktor',
    exactLocation: 'Sayap barat lantai 1 dekat tangga eskalator',
    features: ['CCTV Bank & Kampus', 'Pencahayaan Terang', 'Dekat Jalur Keluar-Masuk'],
    recommendedHours: '08:00 - 19:00 WIB',
    safetyScore: 'Tinggi',
    hasCctv: true,
    hasSecurity: true,
    hasPowerOutlet: false,
    notes: 'Mudah ditemukan oleh mahasiswa beda fakultas.'
  },
  {
    id: 'viktor_kantin_basement',
    campusId: 'viktor',
    name: 'Kantin Basement Viktor Area Depan',
    exactLocation: 'Basement food court dekat tangga utama',
    features: ['Banyak Meja', 'Ramai Mahasiswa', 'Dekat Akses Parkiran Motor'],
    recommendedHours: '10:00 - 18:30 WIB',
    safetyScore: 'Sedang - Ramai',
    hasCctv: true,
    hasSecurity: false,
    hasPowerOutlet: true,
    notes: 'Disarankan jika COD sekaligus ingin tes nyala kalkulator atau aksesoris motor.'
  },

  // Kampus Witana Harja
  {
    id: 'witana_lobi',
    campusId: 'witana',
    name: 'Lobi Gedung Akademik Witana Harja',
    exactLocation: 'Lantai dasar pintu masuk gedung perkuliahan',
    features: ['Pos Satpam Gerbang Depan', 'CCTV Kampus', 'Suasana Tenang'],
    recommendedHours: '08:00 - 17:30 WIB',
    safetyScore: 'Tinggi',
    hasCctv: true,
    hasSecurity: true,
    hasPowerOutlet: true,
    notes: 'Titik aman utama di Kampus Witana Harja.'
  },
  {
    id: 'witana_gazebo',
    campusId: 'witana',
    name: 'Gazebo Lapangan Witana Harja',
    exactLocation: 'Tepi lapangan olahraga kampus',
    features: ['Area Terbuka (Open Air)', 'Terlihat dari Semua Sisi'],
    recommendedHours: '09:00 - 16:30 WIB (Siang hari saja)',
    safetyScore: 'Sedang',
    hasCctv: false,
    hasSecurity: false,
    hasPowerOutlet: false,
    notes: 'Hanya disarankan untuk siang hari dalam kondisi terang.'
  },

  // Kampus Serang
  {
    id: 'serang_lobi_rektorat',
    campusId: 'serang',
    name: 'Lobi Rektorat Kampus Unpam Serang',
    exactLocation: 'Lantai 1 Gedung Rektorat Kampus Serang',
    features: ['Pengawasan Satpam Penuh', 'CCTV 24 Jam', 'Tempat Duduk Nyaman'],
    recommendedHours: '08:00 - 18:00 WIB',
    safetyScore: 'Tinggi (Zona Aman Utama)',
    hasCctv: true,
    hasSecurity: true,
    hasPowerOutlet: true,
    notes: 'Titik teraman untuk mahasiswa Kampus Serang.'
  },
  {
    id: 'serang_kafetaria',
    campusId: 'serang',
    name: 'Kafetaria Mahasiswa Kampus Serang',
    exactLocation: 'Area kantin pusat kampus Serang',
    features: ['Banyak Mahasiswa Berkumpul', 'Area Terang'],
    recommendedHours: '09:00 - 17:00 WIB',
    safetyScore: 'Sedang - Ramai',
    hasCctv: true,
    hasSecurity: false,
    hasPowerOutlet: true,
    notes: 'Bagus untuk COD perlengkapan praktikum dan buku kuliah.'
  }
];

export const SafeMeetingPointsModal: React.FC<SafeMeetingPointsModalProps> = ({
  isOpen,
  onClose,
  selectedCampusId = 'all'
}) => {
  const [activeTabCampus, setActiveTabCampus] = useState<CampusId | 'all'>(
    selectedCampusId === 'all' ? 'pusat' : selectedCampusId
  );

  if (!isOpen) return null;

  const currentCampusSpots = SAFE_SPOTS_DATA.filter(
    s => activeTabCampus === 'all' || s.campusId === activeTabCampus
  );

  const selectedCampusData = CAMPUS_LIST.find(c => c.id === activeTabCampus);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-3xl max-h-[90vh] rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-blue-700 via-indigo-700 to-sky-700 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/20">
              <Compass className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold">Panduan Titik Temu COD Aman Kampus Unpam</h3>
                <span className="bg-amber-400 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded uppercase">
                  Zona Terverifikasi
                </span>
              </div>
              <p className="text-xs text-blue-100">
                Lokasi COD resmi dengan pengawasan CCTV, pos satpam, dan penerangan terjamin
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-white hover:bg-white/20 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Campus Tabs */}
        <div className="bg-slate-100 border-b border-slate-200 px-4 py-2.5 flex items-center gap-1.5 overflow-x-auto shrink-0">
          {CAMPUS_LIST.map((campus) => (
            <button
              key={campus.id}
              onClick={() => setActiveTabCampus(campus.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                activeTabCampus === campus.id
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>{campus.name}</span>
            </button>
          ))}
        </div>

        {/* Content body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 text-slate-800 text-xs">
          
          {/* Unpam Campus Info Banner */}
          {selectedCampusData && (
            <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="font-bold text-slate-900 block text-sm">
                  {selectedCampusData.fullName}
                </span>
                <span className="text-slate-500 text-[11px] flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3 text-blue-600 shrink-0" />
                  {selectedCampusData.address}
                </span>
              </div>
              <span className="text-[11px] font-semibold text-blue-700 bg-white px-2.5 py-1 rounded-lg border border-blue-200 shrink-0 self-start sm:self-center">
                {currentCampusSpots.length} Titik Aman Terdaftar
              </span>
            </div>
          )}

          {/* Golden Rules of Campus COD */}
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-amber-900 text-xs">
              <ShieldCheck className="w-4 h-4 text-amber-600" />
              <span>4 Pedoman Wajib COD Civitas Universitas Pamulang:</span>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-amber-800 pt-1">
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                <span><strong>Hanya di Area Kampus:</strong> Jangan pernah bersedia diajak COD di luar lingkungan resmi kampus Unpam.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                <span><strong>Cek Fisik Dulu:</strong> Lakukan checklist pemeriksaan barang secara langsung di depan penjual sebelum menyebut OTP.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                <span><strong>Jaga Rahasia Kode OTP:</strong> Jangan berikan 6-digit OTP jika barang tidak sesuai atau belum Anda pegang.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                <span><strong>Bantuan Satpam:</strong> Jika ada keraguan atau perselisihan barang, datangi pos satpam terdekat untuk mediasi.</span>
              </li>
            </ul>
          </div>

          {/* List of Verified Safe Spots */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-blue-600" />
              Daftar Titik Aman di {selectedCampusData?.name || 'Kampus'}
            </h4>

            <div className="grid grid-cols-1 gap-3">
              {currentCampusSpots.map((spot) => (
                <div
                  key={spot.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-blue-300 transition-colors shadow-xs space-y-2.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h5 className="font-bold text-slate-900 text-sm">
                        {spot.name}
                      </h5>
                      <span className="text-slate-500 text-[11px]">
                        {spot.exactLocation}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="bg-emerald-50 text-emerald-700 font-bold px-2.5 py-0.5 rounded-lg border border-emerald-200 text-[10px] flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" />
                        {spot.safetyScore}
                      </span>
                    </div>
                  </div>

                  {/* Feature Badges */}
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    {spot.hasCctv && (
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md flex items-center gap-1 font-medium">
                        <Camera className="w-3 h-3 text-blue-600" /> CCTV Kampus
                      </span>
                    )}
                    {spot.hasSecurity && (
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md flex items-center gap-1 font-medium">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" /> Ada Pos Satpam
                      </span>
                    )}
                    {spot.hasPowerOutlet && (
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md flex items-center gap-1 font-medium">
                        <Zap className="w-3 h-3 text-amber-600" /> Colokan Listrik
                      </span>
                    )}
                    <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" /> {spot.recommendedHours}
                    </span>
                  </div>

                  {/* Operational Notes */}
                  <div className="p-2.5 rounded-xl bg-slate-50 text-slate-600 text-[11px] border border-slate-100">
                    <span className="font-semibold text-slate-700">Catatan Khusus: </span>
                    {spot.notes}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs shrink-0">
          <span className="text-slate-500 text-[11px]">
            Dipantau bersama Satuan Pengamanan (Satpam) & Kemahasiswaan Universitas Pamulang
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors cursor-pointer"
          >
            Mengerti & Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
