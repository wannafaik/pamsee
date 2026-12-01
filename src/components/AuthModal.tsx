import React, { useEffect, useState } from 'react';
import {
  X,
  ShieldCheck,
  CheckCircle2,
  Building2,
  Mail,
  Hash,
  BookOpen,
  Phone,
  User,
  UserPlus,
  ArrowLeft
} from 'lucide-react';
import { CampusId, CivitasRole, UserProfile } from '../types';
import { CAMPUS_LIST, MOCK_USERS, createAvatarSvg } from '../data/mockData';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  users?: UserProfile[];
  onUpdateUser: (user: UserProfile) => void;
  onCreateUser?: (newUser: UserProfile, initialBalance: number) => void;
  initialMode?: 'select' | 'create';
}

const AVATAR_PALETTES = [
  { bg: '#DBEAFE', fg: '#1D4ED8' },
  { bg: '#D1FAE5', fg: '#047857' },
  { bg: '#FEF3C7', fg: '#B45309' },
  { bg: '#E0E7FF', fg: '#4338CA' },
  { bg: '#FCE7F3', fg: '#BE185D' },
  { bg: '#E0F2FE', fg: '#0369A1' }
];

const getInitials = (name: string): string => {
  const cleaned = name
    .replace(/\b(Dr|Ir|Prof|M\.Kom|S\.Kom|M\.M|S\.E)\b\.?/gi, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'DU';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

const suggestEmail = (name: string, role: CivitasRole): string => {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .join('.');
  const cleanSlug = slug || 'civitas.demo';
  return role === 'dosen'
    ? `${cleanSlug}@unpam.ac.id`
    : `${cleanSlug}24@student.unpam.ac.id`;
};

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  users = MOCK_USERS,
  onUpdateUser,
  onCreateUser,
  initialMode = 'select'
}) => {
  const [selectedUser, setSelectedUser] = useState<UserProfile>(currentUser);
  const [mode, setMode] = useState<'select' | 'create'>(initialMode);

  // Create Demo Profile form state
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<CivitasRole>('mahasiswa');
  const [newIdentifier, setNewIdentifier] = useState('241011400512');
  const [newEmail, setNewEmail] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [newPhone, setNewPhone] = useState('081288776655');
  const [newFaculty, setNewFaculty] = useState('Ilmu Komputer');
  const [newStudyProgram, setNewStudyProgram] = useState('Teknik Informatika (S1)');
  const [newCampusId, setNewCampusId] = useState<CampusId>('viktor');
  const [newInitialBalance, setNewInitialBalance] = useState<number>(500000);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedUser(currentUser);
      setMode(initialMode);
      setFormError(null);
      setNewName('');
      setNewRole('mahasiswa');
      setNewIdentifier('241011400512');
      setNewEmail('');
      setEmailTouched(false);
      setNewPhone('081288776655');
      setNewFaculty('Ilmu Komputer');
      setNewStudyProgram('Teknik Informatika (S1)');
      setNewCampusId('viktor');
      setNewInitialBalance(500000);
    }
  }, [isOpen, currentUser, initialMode]);

  if (!isOpen) return null;

  const campus = CAMPUS_LIST.find(c => c.id === selectedUser.campusId);
  const isAlreadyActive = selectedUser.id === currentUser.id;

  const handleApplyAccount = () => {
    onUpdateUser(selectedUser);
    onClose();
  };

  const handleRoleChange = (role: CivitasRole) => {
    setNewRole(role);
    if (role === 'dosen') {
      if (newIdentifier === '241011400512') setNewIdentifier('0421099102');
      if (!emailTouched && newName.trim()) {
        setNewEmail(suggestEmail(newName, 'dosen'));
      }
    } else {
      if (newIdentifier === '0421099102') setNewIdentifier('241011400512');
      if (!emailTouched && newName.trim()) {
        setNewEmail(suggestEmail(newName, 'mahasiswa'));
      }
    }
  };

  const handleNameChange = (value: string) => {
    setNewName(value);
    setFormError(null);
    if (!emailTouched) {
      setNewEmail(value.trim() ? suggestEmail(value, newRole) : '');
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newName.trim();
    if (!trimmedName) {
      setFormError('Nama lengkap wajib diisi untuk membuat profil demo.');
      return;
    }

    const palette = AVATAR_PALETTES[users.length % AVATAR_PALETTES.length];
    const initials = getInitials(trimmedName);
    const createdProfile: UserProfile = {
      id: `usr_demo_${Date.now()}`,
      name: trimmedName,
      email: newEmail.trim() || suggestEmail(trimmedName, newRole),
      role: newRole,
      identifierNumber: newIdentifier.trim() || (newRole === 'dosen' ? '0421099102' : '241011400512'),
      faculty: newFaculty.trim() || 'Ilmu Komputer',
      studyProgram: newStudyProgram.trim() || 'Teknik Informatika (S1)',
      campusId: newCampusId,
      avatar: createAvatarSvg(initials, palette.bg, palette.fg),
      isVerifiedCivitas: true,
      rating: 5.0,
      totalTransactions: 0,
      joinedDate: 'Baru Dibuat',
      phoneNumber: newPhone.trim() || '081288776655'
    };

    if (onCreateUser) {
      onCreateUser(createdProfile, Math.max(0, newInitialBalance));
    } else {
      onUpdateUser(createdProfile);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 bg-white border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl border border-blue-100">
              {mode === 'create' ? <UserPlus className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {mode === 'create' ? 'Buat Profil Demo Baru' : 'Profil Demo Civitas Unpam'}
              </h2>
              <p className="text-xs text-slate-500">
                {mode === 'create'
                  ? 'Buat akun simulasi baru untuk jual-beli, etalase, dompet & chat'
                  : 'Pilih akun demo atau buat profil baru untuk simulasi transaksi'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Profil Demo"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {mode === 'select' ? (
          <>
            {/* Content: Select Existing Demo Account */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
              {/* Demo Account Selector */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700">
                    Pilih Akun Demo Civitas ({users.length}):
                  </span>
                  {onCreateUser && (
                    <button
                      type="button"
                      onClick={() => setMode('create')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Buat Profil Baru</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {users.map((usr) => {
                    const isSelected = selectedUser.id === usr.id;
                    const roleLabel = usr.role === 'dosen' ? 'Dosen' : 'Mahasiswa';
                    return (
                      <button
                        key={usr.id}
                        type="button"
                        onClick={() => setSelectedUser(usr)}
                        className={`text-left p-2.5 rounded-xl border transition-colors cursor-pointer flex items-center gap-2.5 ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50/70 text-slate-900'
                            : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                        }`}
                      >
                        <img
                          src={usr.avatar}
                          alt={usr.name}
                          className="w-9 h-9 rounded-lg object-cover shrink-0 border border-slate-200"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-slate-900 truncate">{usr.name}</p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {roleLabel} · {usr.campusId.toUpperCase()}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Read-only Pre-filled Civitas Identity Card */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200/80">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={selectedUser.avatar}
                      alt={selectedUser.name}
                      className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-slate-900 truncate">
                        {selectedUser.name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {selectedUser.role === 'dosen' ? 'Dosen Tetap Unpam' : 'Mahasiswa Aktif Unpam'}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold text-xs shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Terverifikasi</span>
                  </span>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="space-y-0.5">
                    <dt className="text-[11px] text-slate-500 flex items-center gap-1">
                      <Hash className="w-3 h-3 text-slate-400" />
                      <span>{selectedUser.role === 'dosen' ? 'NIDN / NUP' : 'NIM Mahasiswa'}</span>
                    </dt>
                    <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                      {selectedUser.identifierNumber}
                    </dd>
                  </div>

                  <div className="space-y-0.5">
                    <dt className="text-[11px] text-slate-500 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-slate-400" />
                      <span>Nomor WhatsApp</span>
                    </dt>
                    <dd className="font-semibold text-slate-900 tabular-nums">
                      {selectedUser.phoneNumber}
                    </dd>
                  </div>

                  <div className="space-y-0.5 sm:col-span-2">
                    <dt className="text-[11px] text-slate-500 flex items-center gap-1">
                      <Mail className="w-3 h-3 text-slate-400" />
                      <span>Email Resmi Kampus</span>
                    </dt>
                    <dd className="font-medium text-slate-900 break-all">
                      {selectedUser.email}
                    </dd>
                  </div>

                  <div className="space-y-0.5 sm:col-span-2">
                    <dt className="text-[11px] text-slate-500 flex items-center gap-1">
                      <BookOpen className="w-3 h-3 text-slate-400" />
                      <span>Fakultas &amp; Program Studi</span>
                    </dt>
                    <dd className="font-medium text-slate-900">
                      {selectedUser.faculty} · {selectedUser.studyProgram}
                    </dd>
                  </div>

                  <div className="space-y-0.5 sm:col-span-2">
                    <dt className="text-[11px] text-slate-500 flex items-center gap-1">
                      <Building2 className="w-3 h-3 text-slate-400" />
                      <span>Kampus Basis</span>
                    </dt>
                    <dd className="font-medium text-slate-900">
                      {campus?.fullName || 'Universitas Pamulang'}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="p-4 sm:px-6 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={handleApplyAccount}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <User className="w-3.5 h-3.5" />
                <span>{isAlreadyActive ? 'Akun Ini Sedang Aktif' : 'Gunakan Akun Demo Ini'}</span>
              </button>
            </div>
          </>
        ) : (
          /* Content: Create New Demo Profile Form */
          <form onSubmit={handleCreateSubmit} className="flex flex-col flex-1 overflow-hidden">
            <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                  {formError}
                </div>
              )}

              <div>
                <label htmlFor="demo-name" className="text-xs font-semibold text-slate-700 block mb-1">
                  Nama Lengkap
                </label>
                <input
                  id="demo-name"
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="Contoh: Andi Pratama"
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="demo-role" className="text-xs font-semibold text-slate-700 block mb-1">
                    Peran Civitas
                  </label>
                  <select
                    id="demo-role"
                    value={newRole}
                    onChange={(e) => handleRoleChange(e.target.value as CivitasRole)}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="mahasiswa">Mahasiswa Unpam</option>
                    <option value="dosen">Dosen Unpam</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="demo-campus" className="text-xs font-semibold text-slate-700 block mb-1">
                    Kampus Basis
                  </label>
                  <select
                    id="demo-campus"
                    value={newCampusId}
                    onChange={(e) => setNewCampusId(e.target.value as CampusId)}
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="demo-identifier" className="text-xs font-semibold text-slate-700 block mb-1">
                    {newRole === 'dosen' ? 'NIDN / NUP' : 'NIM Mahasiswa'}
                  </label>
                  <input
                    id="demo-identifier"
                    type="text"
                    value={newIdentifier}
                    onChange={(e) => setNewIdentifier(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden font-mono tabular-nums"
                  />
                </div>

                <div>
                  <label htmlFor="demo-phone" className="text-xs font-semibold text-slate-700 block mb-1">
                    Nomor WhatsApp
                  </label>
                  <input
                    id="demo-phone"
                    type="text"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="demo-email" className="text-xs font-semibold text-slate-700 block mb-1">
                  Email Kampus
                </label>
                <input
                  id="demo-email"
                  type="email"
                  value={newEmail}
                  onChange={(e) => {
                    setEmailTouched(true);
                    setNewEmail(e.target.value);
                  }}
                  placeholder="Otomatis terisi dari nama (misal: andi.pratama24@student.unpam.ac.id)"
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="demo-faculty" className="text-xs font-semibold text-slate-700 block mb-1">
                    Fakultas
                  </label>
                  <input
                    id="demo-faculty"
                    type="text"
                    value={newFaculty}
                    onChange={(e) => setNewFaculty(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label htmlFor="demo-prodi" className="text-xs font-semibold text-slate-700 block mb-1">
                    Program Studi
                  </label>
                  <input
                    id="demo-prodi"
                    type="text"
                    value={newStudyProgram}
                    onChange={(e) => setNewStudyProgram(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="demo-balance" className="text-xs font-semibold text-slate-700 block mb-1">
                  Saldo Awal Dompet Demo (Rp)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="demo-balance"
                    type="number"
                    min={0}
                    step={50000}
                    value={newInitialBalance}
                    onChange={(e) => setNewInitialBalance(Number(e.target.value))}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden font-bold text-blue-700 tabular-nums"
                  />
                  {[250000, 500000, 1000000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setNewInitialBalance(amt)}
                      className={`px-2.5 py-2 rounded-xl border text-[11px] font-semibold shrink-0 cursor-pointer transition-colors ${
                        newInitialBalance === amt
                          ? 'bg-blue-50 border-blue-600 text-blue-700'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {amt >= 1000000 ? '1 Jt' : `${amt / 1000}rb`}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="p-4 sm:px-6 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => setMode('select')}
                className="px-3.5 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali</span>
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer inline-flex items-center gap-1.5"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Simpan &amp; Gunakan Profil</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
