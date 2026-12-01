import React, { useState } from 'react';
import { 
  Layers, 
  Database, 
  GitFork, 
  Terminal, 
  ShieldCheck, 
  Server, 
  Cpu, 
  Lock, 
  Copy, 
  Check, 
  Globe, 
  Smartphone, 
  Radio, 
  CloudLightning,
  Workflow,
  Code2,
  Table,
  CheckCircle2,
  FileCode
} from 'lucide-react';

export const ArchitectureDocs: React.FC = () => {
  const [activeSection, setActiveSection] = useState<'techstack' | 'erd' | 'flowchart' | 'api' | 'deployment'>('techstack');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopy = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const sqlDDL = `-- PAMSEE HYPERLOCAL MARKETPLACE & ESCROW ENGINE
-- PostgreSQL Production DDL Schema with Foreign Keys & Constraints

CREATE TYPE civitas_role AS ENUM ('mahasiswa', 'dosen', 'staf');
CREATE TYPE campus_code AS ENUM ('pusat', 'viktor', 'witana', 'serang');
CREATE TYPE product_condition AS ENUM ('Baru', 'Seperti Baru', 'Bekas Layak Pakai');
CREATE TYPE order_status AS ENUM (
  'MENUNGGU_PEMBAYARAN', 
  'DANA_DITAHAN_ESCROW', 
  'JANJI_TEMU_COD', 
  'PENGECEKAN_FISIK', 
  'SELESAI_DANA_CAIR', 
  'SENGKETA_DIBATALKAN'
);
CREATE TYPE boost_tier AS ENUM ('Bronze', 'Silver', 'Gold');

-- 1. Campuses Reference Table
CREATE TABLE campuses (
    id VARCHAR(32) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    address TEXT NOT NULL,
    meeting_points JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Civitas Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nim_nidn VARCHAR(30) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    role civitas_role NOT NULL DEFAULT 'mahasiswa',
    faculty VARCHAR(100) NOT NULL,
    study_program VARCHAR(100) NOT NULL,
    campus_id VARCHAR(32) REFERENCES campuses(id),
    phone_number VARCHAR(25) NOT NULL,
    avatar_url TEXT,
    is_verified_civitas BOOLEAN DEFAULT TRUE,
    rating NUMERIC(3,2) DEFAULT 5.00,
    total_transactions INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Products Catalog Table
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    campus_id VARCHAR(32) NOT NULL REFERENCES campuses(id),
    title VARCHAR(200) NOT NULL,
    category VARCHAR(80) NOT NULL,
    condition product_condition NOT NULL,
    price BIGINT NOT NULL CHECK (price >= 1000),
    description TEXT NOT NULL,
    images JSONB NOT NULL DEFAULT '[]'::jsonb,
    preferred_meeting_points JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_available BOOLEAN DEFAULT TRUE,
    is_boosted BOOLEAN DEFAULT FALSE,
    boost_tier boost_tier,
    boost_expires_at TIMESTAMP WITH TIME ZONE,
    views_count INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Escrow Orders & COD Lifecycle Table
CREATE TABLE orders (
    id VARCHAR(50) PRIMARY KEY, -- e.g. ORD-PAM-88912
    product_id UUID NOT NULL REFERENCES products(id),
    buyer_id UUID NOT NULL REFERENCES users(id),
    seller_id UUID NOT NULL REFERENCES users(id),
    amount BIGINT NOT NULL,
    admin_fee INT NOT NULL,
    net_seller_amount BIGINT NOT NULL,
    status order_status NOT NULL DEFAULT 'MENUNGGU_PEMBAYARAN',
    payment_method VARCHAR(30) NOT NULL,
    payment_ref VARCHAR(100),
    handover_otp VARCHAR(6) NOT NULL, -- 6-digit confidential OTP
    meeting_point TEXT,
    meeting_time TEXT,
    dispute_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Escrow Ledger Transactions (Double-Entry Financial Safety)
CREATE TABLE escrow_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id VARCHAR(50) NOT NULL REFERENCES orders(id),
    held_amount BIGINT NOT NULL,
    platform_fee INT NOT NULL,
    seller_payout BIGINT NOT NULL,
    is_held BOOLEAN DEFAULT TRUE,
    released_at TIMESTAMP WITH TIME ZONE,
    refunded_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. User Digital Wallets Table
CREATE TABLE wallets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    available_balance BIGINT NOT NULL DEFAULT 0 CHECK (available_balance >= 0),
    escrow_held_balance BIGINT NOT NULL DEFAULT 0 CHECK (escrow_held_balance >= 0),
    pin_hash VARCHAR(255) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. Wallet Transaction Audit History
CREATE TABLE wallet_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_id UUID NOT NULL REFERENCES wallets(id),
    type VARCHAR(40) NOT NULL, -- 'pemasukan_penjualan','penarikan_dana','biaya_admin','refund'
    amount BIGINT NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'berhasil',
    reference_id VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. Boost Listing Monetization Table
CREATE TABLE boost_listings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    seller_id UUID NOT NULL REFERENCES users(id),
    tier boost_tier NOT NULL,
    duration_days INT NOT NULL,
    fee_paid INT NOT NULL,
    starts_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_products_campus ON products(campus_id);
CREATE INDEX idx_products_boosted ON products(is_boosted, boost_tier) WHERE is_boosted = TRUE;
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_buyer_seller ON orders(buyer_id, seller_id);
`;

  return (
    <div className="space-y-6 pb-12">
      
      {/* Blueprint Header */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 rounded-3xl border border-indigo-900/50 shadow-xl space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1 bg-amber-400 text-slate-950 font-black text-xs rounded-full uppercase tracking-wider flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 fill-slate-950" /> System Architecture Blueprint
          </span>
          <span className="px-3 py-1 bg-white/10 text-blue-200 font-semibold text-xs rounded-full border border-white/10">
            PAMSEE Engine v1.0 • High-Security Hyperlocal Campus Escrow
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
          Arsitektur Sistem, Skema Database & Alur Logika PAMSEE
        </h1>

        <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
          Dokumen spesifikasi komprehensif rancangan teknis untuk platform marketplace civitas academica Universitas Pamulang. 
          Dirancang untuk performa tinggi, zero-trust civitas verification, dan sistem escrow rekber aman bebas ongkir COD.
        </p>

        {/* Section Navigation Tabs */}
        <div className="pt-4 flex flex-wrap items-center gap-2 border-t border-white/10">
          {[
            { id: 'techstack', label: '1. Rekomendasi Tech Stack', icon: Layers },
            { id: 'erd', label: '2. ERD & Skema Database', icon: Database },
            { id: 'flowchart', label: '3. State Flowchart Escrow', icon: Workflow },
            { id: 'api', label: '4. RESTful API Spec', icon: Terminal },
            { id: 'deployment', label: '5. Strategi Deployment & Security', icon: Server },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id as any)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                  isActive
                    ? 'bg-amber-400 text-slate-950 shadow-md ring-2 ring-amber-300'
                    : 'bg-white/10 hover:bg-white/20 text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 1: TECH STACK */}
      {activeSection === 'techstack' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-blue-100 text-blue-800 rounded-2xl">
                <Layers className="w-6 h-6 text-blue-700" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Rekomendasi Tech Stack Scalable & Modern
                </h2>
                <p className="text-xs text-slate-500">
                  Kombinasi teknologi yang optimal untuk 100.000+ civitas aktif Unpam di 4 kampus
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              
              {/* Frontend Web */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Globe className="w-4 h-4 text-blue-600" /> Frontend Web / PWA
                  </span>
                  <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded">
                    Next.js 15 / React 19
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  Next.js App Router + TypeScript + Tailwind CSS
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Pilihan terbaik dengan Server-Side Rendering (SSR) untuk katalog cepat, PWA (Progressive Web App) dengan service workers agar responsif saat jaringan seluler padat di area kampus Viktor/Pusat.
                </p>
              </div>

              {/* Mobile App */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4 text-emerald-600" /> Mobile App (iOS & Android)
                  </span>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded">
                    React Native / Expo
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  React Native (Expo SDK)
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Berbagi model TypeScript & logika bisnis dari web. Fitur push notification instan saat pembeli bayar, chat COD masuk, dan kamera scanner QR kode serah terima di kampus.
                </p>
              </div>

              {/* Backend & Escrow Engine */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Server className="w-4 h-4 text-indigo-600" /> Backend Core & Escrow
                  </span>
                  <span className="text-[10px] bg-indigo-100 text-indigo-800 font-bold px-2 py-0.5 rounded">
                    NestJS / Go (Golang)
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  NestJS (Node.js) + Go Escrow Engine
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Arsitektur Modular Monolith / Microservices. NestJS menangani katalog, auth, dan user management; Microservice Go menangani Ledger Escrow concurrency tinggi & WebSocket real-time chat.
                </p>
              </div>

              {/* Database & Ledger */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Database className="w-4 h-4 text-amber-600" /> Database & Distributed Lock
                  </span>
                  <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded">
                    PostgreSQL + Redis
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  PostgreSQL 16 + Redis Cluster (Redlock)
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  PostgreSQL menjamin integritas transaksi keuangan ACID. Redis digunakan untuk token session, cache katalog per kampus, dan distributed locking untuk mencegah double-spending pencairan escrow.
                </p>
              </div>

              {/* Payment & Payout Gateway */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Lock className="w-4 h-4 text-purple-600" /> Payment & Disbursement
                  </span>
                  <span className="text-[10px] bg-purple-100 text-purple-800 font-bold px-2 py-0.5 rounded">
                    Midtrans / Xendit API
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  Core API Payment + Automated Iris/Payout
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  QRIS Dinamis & Bank Virtual Account untuk penerimaan dana masuk (Escrow hold), serta API Disbursement otomatis untuk penarikan saldo instan (Cashout) ke 140+ bank dan e-wallet.
                </p>
              </div>

              {/* Cloud & Object Storage */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <CloudLightning className="w-4 h-4 text-teal-600" /> Cloud Infra & Storage
                  </span>
                  <span className="text-[10px] bg-teal-100 text-teal-800 font-bold px-2 py-0.5 rounded">
                    AWS / GCP + Cloudflare
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  S3 Storage / Cloud Storage + Cloudflare CDN
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Penyimpanan foto produk terkompresi WebP/AVIF. Cloudflare CDN memberikan proteksi DDoS, Web Application Firewall (WAF), dan caching gambar instan di edge network Jakarta.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: ERD & DATABASE SCHEMA */}
      {activeSection === 'erd' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-100 text-blue-800 rounded-2xl">
                  <Database className="w-6 h-6 text-blue-700" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Entity Relationship Diagram (ERD) & Struktur Database
                  </h2>
                  <p className="text-xs text-slate-500">
                    Relasi antarentitas: Users, Campuses, Products, Orders, EscrowTransactions, Wallets, BoostListings
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleCopy(sqlDDL, 'sql')}
                className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-2 self-start sm:self-center"
              >
                {copiedCode === 'sql' ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>SQL DDL Berhasil Disalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Salin SQL DDL Schema</span>
                  </>
                )}
              </button>
            </div>

            {/* Visual Schema Entity Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              
              {/* Entity: Users */}
              <div className="p-4 rounded-2xl border-2 border-blue-200 bg-blue-50/30 space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-blue-200">
                  <span className="font-mono font-bold text-xs text-blue-900">users (Civitas)</span>
                  <span className="text-[10px] bg-blue-600 text-white font-bold px-1.5 py-0.2 rounded">Core Entity</span>
                </div>
                <div className="text-[11px] font-mono space-y-1 text-slate-700">
                  <div className="flex justify-between"><span className="font-bold text-blue-700">id</span> <span>UUID (PK)</span></div>
                  <div className="flex justify-between"><span className="font-bold">nim_nidn</span> <span>VARCHAR (UK)</span></div>
                  <div className="flex justify-between"><span>email</span> <span>VARCHAR (UK)</span></div>
                  <div className="flex justify-between"><span>role</span> <span>ENUM</span></div>
                  <div className="flex justify-between"><span className="text-amber-700">campus_id</span> <span>VARCHAR (FK)</span></div>
                  <div className="flex justify-between"><span>faculty</span> <span>VARCHAR</span></div>
                  <div className="flex justify-between"><span>is_verified_civitas</span> <span>BOOLEAN</span></div>
                  <div className="flex justify-between"><span>rating</span> <span>NUMERIC</span></div>
                </div>
              </div>

              {/* Entity: Campuses */}
              <div className="p-4 rounded-2xl border-2 border-emerald-200 bg-emerald-50/30 space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-emerald-200">
                  <span className="font-mono font-bold text-xs text-emerald-900">campuses (Unpam)</span>
                  <span className="text-[10px] bg-emerald-600 text-white font-bold px-1.5 py-0.2 rounded">Reference</span>
                </div>
                <div className="text-[11px] font-mono space-y-1 text-slate-700">
                  <div className="flex justify-between"><span className="font-bold text-emerald-700">id</span> <span>VARCHAR (PK)</span></div>
                  <div className="flex justify-between"><span>name</span> <span>VARCHAR</span></div>
                  <div className="flex justify-between"><span>full_name</span> <span>VARCHAR</span></div>
                  <div className="flex justify-between"><span>meeting_points</span> <span>JSONB</span></div>
                </div>
              </div>

              {/* Entity: Products */}
              <div className="p-4 rounded-2xl border-2 border-amber-200 bg-amber-50/30 space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-amber-200">
                  <span className="font-mono font-bold text-xs text-amber-900">products (Etalase)</span>
                  <span className="text-[10px] bg-amber-600 text-white font-bold px-1.5 py-0.2 rounded">Hyperlocal</span>
                </div>
                <div className="text-[11px] font-mono space-y-1 text-slate-700">
                  <div className="flex justify-between"><span className="font-bold text-amber-700">id</span> <span>UUID (PK)</span></div>
                  <div className="flex justify-between"><span className="text-blue-700">seller_id</span> <span>UUID (FK)</span></div>
                  <div className="flex justify-between"><span className="text-emerald-700">campus_id</span> <span>VARCHAR (FK)</span></div>
                  <div className="flex justify-between"><span>title</span> <span>VARCHAR</span></div>
                  <div className="flex justify-between"><span>price</span> <span>BIGINT</span></div>
                  <div className="flex justify-between"><span>condition</span> <span>ENUM</span></div>
                  <div className="flex justify-between"><span>is_boosted</span> <span>BOOLEAN</span></div>
                  <div className="flex justify-between"><span>preferred_meeting_pts</span> <span>JSONB</span></div>
                </div>
              </div>

              {/* Entity: Orders */}
              <div className="p-4 rounded-2xl border-2 border-indigo-200 bg-indigo-50/30 space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-indigo-200">
                  <span className="font-mono font-bold text-xs text-indigo-900">orders (Transactions)</span>
                  <span className="text-[10px] bg-indigo-600 text-white font-bold px-1.5 py-0.2 rounded">Escrow Core</span>
                </div>
                <div className="text-[11px] font-mono space-y-1 text-slate-700">
                  <div className="flex justify-between"><span className="font-bold text-indigo-700">id</span> <span>VARCHAR (PK)</span></div>
                  <div className="flex justify-between"><span className="text-amber-700">product_id</span> <span>UUID (FK)</span></div>
                  <div className="flex justify-between"><span className="text-blue-700">buyer_id</span> <span>UUID (FK)</span></div>
                  <div className="flex justify-between"><span className="text-blue-700">seller_id</span> <span>UUID (FK)</span></div>
                  <div className="flex justify-between"><span>amount</span> <span>BIGINT</span></div>
                  <div className="flex justify-between"><span>admin_fee</span> <span>INT</span></div>
                  <div className="flex justify-between"><span>status</span> <span>ENUM</span></div>
                  <div className="flex justify-between"><span className="font-bold">handover_otp</span> <span>VARCHAR(6)</span></div>
                </div>
              </div>

              {/* Entity: Escrow Ledger */}
              <div className="p-4 rounded-2xl border-2 border-purple-200 bg-purple-50/30 space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-purple-200">
                  <span className="font-mono font-bold text-xs text-purple-900">escrow_transactions</span>
                  <span className="text-[10px] bg-purple-600 text-white font-bold px-1.5 py-0.2 rounded">Financial</span>
                </div>
                <div className="text-[11px] font-mono space-y-1 text-slate-700">
                  <div className="flex justify-between"><span className="font-bold text-purple-700">id</span> <span>UUID (PK)</span></div>
                  <div className="flex justify-between"><span className="text-indigo-700">order_id</span> <span>VARCHAR (FK)</span></div>
                  <div className="flex justify-between"><span>held_amount</span> <span>BIGINT</span></div>
                  <div className="flex justify-between"><span>platform_fee</span> <span>INT</span></div>
                  <div className="flex justify-between"><span>is_held</span> <span>BOOLEAN</span></div>
                  <div className="flex justify-between"><span>released_at</span> <span>TIMESTAMP</span></div>
                </div>
              </div>

              {/* Entity: Wallets */}
              <div className="p-4 rounded-2xl border-2 border-teal-200 bg-teal-50/30 space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-teal-200">
                  <span className="font-mono font-bold text-xs text-teal-900">wallets & transactions</span>
                  <span className="text-[10px] bg-teal-600 text-white font-bold px-1.5 py-0.2 rounded">Balance</span>
                </div>
                <div className="text-[11px] font-mono space-y-1 text-slate-700">
                  <div className="flex justify-between"><span className="font-bold text-teal-700">id</span> <span>UUID (PK)</span></div>
                  <div className="flex justify-between"><span className="text-blue-700">user_id</span> <span>UUID (FK)</span></div>
                  <div className="flex justify-between"><span className="font-bold">available_balance</span> <span>BIGINT</span></div>
                  <div className="flex justify-between"><span className="font-bold">escrow_held_balance</span> <span>BIGINT</span></div>
                  <div className="flex justify-between"><span>pin_hash</span> <span>VARCHAR</span></div>
                </div>
              </div>
            </div>

            {/* DDL Code Box */}
            <div className="pt-2">
              <span className="text-xs font-bold text-slate-800 block mb-2">
                Pratinjau PostgreSQL DDL Script:
              </span>
              <pre className="p-4 bg-slate-950 text-slate-200 font-mono text-xs rounded-2xl overflow-x-auto max-h-72 leading-relaxed">
                {sqlDDL}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: STATE FLOWCHART */}
      {activeSection === 'flowchart' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-blue-100 text-blue-800 rounded-2xl">
                <Workflow className="w-6 h-6 text-blue-700" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Rancangan State Machine & Alur Status Pesanan Escrow
                </h2>
                <p className="text-xs text-slate-500">
                  Siklus hidup transaksi dari pembayaran digital hingga pelepasan dana dompet atau sengketa
                </p>
              </div>
            </div>

            {/* Interactive Flowchart Diagram */}
            <div className="space-y-4">
              
              {/* Step 1 */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-black text-xs flex items-center justify-center shrink-0">
                    1
                  </div>
                  <div>
                    <span className="font-mono text-xs font-bold text-blue-700">
                      STATE: MENUNGGU_PEMBAYARAN
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">
                      Pembeli Checkout & Generate Payment (QRIS / VA)
                    </h3>
                    <p className="text-xs text-slate-600">
                      Midtrans/Xendit mengembalikan QRIS / Virtual Account number. Status pesanan diinisiasi.
                    </p>
                  </div>
                </div>
                <div className="text-xs bg-white border border-slate-200 px-3 py-1.5 rounded-xl text-slate-600 font-mono shrink-0">
                  Trigger: Webhook Payment_Success
                </div>
              </div>

              {/* Step 2 */}
              <div className="p-4 rounded-2xl border-2 border-amber-300 bg-amber-50/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-amber-500 text-slate-950 font-black text-xs flex items-center justify-center shrink-0">
                    2
                  </div>
                  <div>
                    <span className="font-mono text-xs font-bold text-amber-800">
                      STATE: DANA_DITAHAN_ESCROW (Locked in Vault)
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">
                      Rekber Pamsee Menahan Dana Transaksi
                    </h3>
                    <p className="text-xs text-slate-600">
                      Sistem membekukan dana ke dalam tabel <code className="font-mono">escrow_transactions</code>. Penjual menerima notifikasi pesanan aman.
                    </p>
                  </div>
                </div>
                <div className="text-xs bg-amber-100 text-amber-900 font-bold px-3 py-1.5 rounded-xl shrink-0">
                  Escrow Balance On-Hold
                </div>
              </div>

              {/* Step 3 */}
              <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-black text-xs flex items-center justify-center shrink-0">
                    3
                  </div>
                  <div>
                    <span className="font-mono text-xs font-bold text-blue-700">
                      STATE: JANJI_TEMU_COD
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">
                      Koordinasi Lokasi Kampus & Waktu via In-App Chat
                    </h3>
                    <p className="text-xs text-slate-600">
                      Kedua pihak menyepakati titik temu spesifik (misal: Lobi Viktor Lantai 1 atau Gazebo Witana). Bebas ongkir COD!
                    </p>
                  </div>
                </div>
                <div className="text-xs bg-blue-100 text-blue-900 font-bold px-3 py-1.5 rounded-xl shrink-0">
                  Meeting Point Locked
                </div>
              </div>

              {/* Step 4 */}
              <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-purple-600 text-white font-black text-xs flex items-center justify-center shrink-0">
                    4
                  </div>
                  <div>
                    <span className="font-mono text-xs font-bold text-purple-700">
                      STATE: PENGECEKAN_FISIK (Physical Inspection)
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">
                      Pertemuan Fisik di Area Kampus & Uji Kelayakan
                    </h3>
                    <p className="text-xs text-slate-600">
                      Pembeli memeriksa kesesuaian fisik, fungsi alat/buku secara langsung di tempat sebelum mengizinkan pencairan dana.
                    </p>
                  </div>
                </div>
                <div className="text-xs bg-purple-100 text-purple-900 font-bold px-3 py-1.5 rounded-xl shrink-0">
                  Handover OTP Ready
                </div>
              </div>

              {/* Step 5 - Branching Decision */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Branch A: Success */}
                <div className="p-4 rounded-2xl border-2 border-emerald-300 bg-emerald-50/60 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-xs text-emerald-800">
                      STATE: SELESAI_DANA_CAIR (Success)
                    </span>
                    <span className="text-[10px] bg-emerald-600 text-white font-bold px-2 py-0.5 rounded">
                      Happy Path
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Validasi OTP & Pelepasan Dana ke Dompet
                  </h4>
                  <p className="text-xs text-slate-600">
                    Penjual memasukkan 6-digit OTP pembeli atau pembeli tap konfirmasi. Sistem otomatis memotong biaya mikro platform (Rp 1.500) dan mengkreditkan saldo bersih ke dompet penjual.
                  </p>
                </div>

                {/* Branch B: Dispute */}
                <div className="p-4 rounded-2xl border-2 border-red-300 bg-red-50/60 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-xs text-red-800">
                      STATE: SENGKETA_DIBATALKAN (Dispute/Refund)
                    </span>
                    <span className="text-[10px] bg-red-600 text-white font-bold px-2 py-0.5 rounded">
                      Fall-back Path
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Barang Cacat/Batal & Refund Otomatis
                  </h4>
                  <p className="text-xs text-slate-600">
                    Jika barang rusak atau tidak sesuai sebelum kode OTP divalidasi, pembeli mengajukan sengketa. Dana escrow segera direfund utuh 100% ke saldo pembeli.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 4: RESTFUL API SPEC */}
      {activeSection === 'api' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-blue-100 text-blue-800 rounded-2xl">
                <Terminal className="w-6 h-6 text-blue-700" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Struktur RESTful API Endpoints Utama
                </h2>
                <p className="text-xs text-slate-500">
                  Desain endpoint API backend dengan standar REST, JWT Auth Guard, dan respons JSON
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-100 space-y-3">
              
              {/* API 1: Auth */}
              <div className="pt-3 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-blue-600 text-white">
                    POST
                  </span>
                  <span className="font-mono text-xs font-bold text-slate-800">
                    /api/v1/auth/verify-civitas
                  </span>
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                    Publik
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Registrasi / login civitas Unpam dengan validasi NIM/NIDN & domain email kampus.
                </p>
              </div>

              {/* API 2: Catalog Products */}
              <div className="pt-3 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-emerald-600 text-white">
                    GET
                  </span>
                  <span className="font-mono text-xs font-bold text-slate-800">
                    /api/v1/products?campus_id=viktor&category=Buku&is_boosted=true
                  </span>
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                    Publik
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Mendapatkan daftar produk hyperlocal terfilter berdasarkan kampus basis titik temu dan prioritas boost.
                </p>
              </div>

              {/* API 3: Create Escrow Order */}
              <div className="pt-3 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-blue-600 text-white">
                    POST
                  </span>
                  <span className="font-mono text-xs font-bold text-slate-800">
                    /api/v1/orders/checkout-escrow
                  </span>
                  <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded">
                    JWT Civitas
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Membuat pesanan escrow baru, menghitung fee mikro, mengunci harga, dan menghasilkan dynamic QRIS / Virtual Account payment URL.
                </p>
              </div>

              {/* API 4: Validate OTP Handover */}
              <div className="pt-3 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-purple-600 text-white">
                    POST
                  </span>
                  <span className="font-mono text-xs font-bold text-slate-800">
                    /api/v1/orders/:order_id/validate-handover
                  </span>
                  <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded">
                    JWT Penjual/Pembeli
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Memvalidasi 6-digit OTP serah terima fisik barang di kampus dan mengeksekusi transfer pelepasan dana escrow ke dompet penjual secara atomik (DB Transaction).
                </p>
              </div>

              {/* API 5: Cashout */}
              <div className="pt-3 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-blue-600 text-white">
                    POST
                  </span>
                  <span className="font-mono text-xs font-bold text-slate-800">
                    /api/v1/wallet/cashout
                  </span>
                  <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded">
                    JWT Penjual + PIN
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Melakukan pencairan dana dari saldo dompet ke rekening bank / e-wallet melalui API Iris/Disbursement Gateway dengan verifikasi PIN.
                </p>
              </div>

              {/* API 6: Boost Listing */}
              <div className="pt-3 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-amber-600 text-white">
                    POST
                  </span>
                  <span className="font-mono text-xs font-bold text-slate-800">
                    /api/v1/products/:product_id/boost
                  </span>
                  <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded">
                    JWT Penjual
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Membeli promosi listing (Bronze/Silver/Gold) dengan memotong saldo dompet internal atau direct checkout.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 5: DEPLOYMENT & SECURITY */}
      {activeSection === 'deployment' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-blue-100 text-blue-800 rounded-2xl">
                <Server className="w-6 h-6 text-blue-700" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Strategi Deployment & Keamanan Transaksi Escrow
                </h2>
                <p className="text-xs text-slate-500">
                  High availability, pencegahan race condition double-spend, dan mitigasi risiko penipuan kampus
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Concurrency & Race Condition */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2">
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-amber-600" />
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                    Pencegahan Race Condition & Double-Spend
                  </h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Pada sistem escrow, risiko terbesar adalah pembeli menekan konfirmasi pelepasan dana secara berulang bersamaan dengan pembatalan (double-spend). PAMSEE menggunakan:
                </p>
                <ul className="text-xs text-slate-600 list-disc list-inside space-y-1">
                  <li><strong>Distributed Lock (Redis Redlock):</strong> Mengunci kunci order <code className="font-mono">lock:order:{'{order_id}'}</code> selama eksekusi pelepasan dana.</li>
                  <li><strong>PostgreSQL Row-Level Locking:</strong> <code className="font-mono">SELECT * FROM orders WHERE id = $1 FOR UPDATE</code> di dalam blok ACID transaction.</li>
                  <li><strong>Idempotency Key:</strong> Setiap request transfer dana ke dompet memiliki token idempotensi unik.</li>
                </ul>
              </div>

              {/* Zero-Trust Civitas Verification */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                    Verifikasi Civitas & Pencegahan Akun Anonim
                  </h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Untuk menjaga kenyamanan dan keamanan transaksi di kampus:
                </p>
                <ul className="text-xs text-slate-600 list-disc list-inside space-y-1">
                  <li><strong>Validasi Email Kampus:</strong> Wajib verifikasi OTP via email <code className="font-mono">@student.unpam.ac.id</code> atau SSO kampus.</li>
                  <li><strong>Integrasi API SIAKAD Unpam:</strong> Verifikasi otomatis status mahasiswa aktif (bukan mahasiswa drop-out/alumni tak terdaftar).</li>
                  <li><strong>Nomor WhatsApp Terverifikasi:</strong> Untuk koordinasi janji temu dan deteksi fraud multi-akun.</li>
                </ul>
              </div>

              {/* Infrastructure & Containerization */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2">
                <div className="flex items-center gap-2">
                  <CloudLightning className="w-4 h-4 text-emerald-600" />
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                    Containerization & Auto-Scaling (K8s)
                  </h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Deploy aplikasi menggunakan Docker Multi-Stage Build dan Kubernetes / Cloud Run:
                </p>
                <ul className="text-xs text-slate-600 list-disc list-inside space-y-1">
                  <li><strong>Horizontal Pod Autoscaler (HPA):</strong> Otomatis scale up pod saat lonjakan transaksi di awal semester perkuliahan dan musim wisuda/skripsi.</li>
                  <li><strong>Database Replication:</strong> 1 Master DB (Write) + 2 Read Replicas untuk query katalog dan pencarian produk.</li>
                  <li><strong>Automated Backup:</strong> Backup harian terenkripsi AES-256 ke S3 Glacier dengan Point-In-Time Recovery (PITR).</li>
                </ul>
              </div>

              {/* CDN & WAF Protection */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2">
                <div className="flex items-center gap-2">
                  <Radio className="w-4 h-4 text-purple-600" />
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                    Keamanan Jaringan & Rate Limiting (Cloudflare)
                  </h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Mitigasi serangan siber pada endpoint sensitif:
                </p>
                <ul className="text-xs text-slate-600 list-disc list-inside space-y-1">
                  <li><strong>Rate Limiting OTP:</strong> Maksimal 3x percobaan input OTP per 5 menit untuk mencegah serangan brute force pada kode serah terima.</li>
                  <li><strong>Web Application Firewall (WAF):</strong> Mencegah SQL Injection, Cross-Site Scripting (XSS), dan scraping katalog produk.</li>
                  <li><strong>SSL/TLS 1.3:</strong> Enkripsi end-to-end untuk seluruh komunikasi web, mobile, dan payment webhook.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
