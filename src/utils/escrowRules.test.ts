import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateUnpamCredentials,
  calculateEscrowFees,
  canTransitionOrderStatus,
  generateHandoverOtp,
  sortProductsByPriority
} from './escrowRules';
import type { Product } from '../types';

test('validateUnpamCredentials enforces NIM/NIDN and Unpam email domain', () => {
  const validStudent = validateUnpamCredentials('mahasiswa', '201011400289', 'siti@student.unpam.ac.id');
  assert.equal(validStudent.isValid, true);

  const invalidDomain = validateUnpamCredentials('mahasiswa', '201011400289', 'siti@gmail.com');
  assert.equal(invalidDomain.isValid, false);

  const invalidNim = validateUnpamCredentials('mahasiswa', '12345', 'siti@student.unpam.ac.id');
  assert.equal(invalidNim.isValid, false);

  const validLecturer = validateUnpamCredentials('dosen', '0415088901', 'wahyu@unpam.ac.id');
  assert.equal(validLecturer.isValid, true);
});

test('calculateEscrowFees computes flat micro fee for <100k and capped 1.5% for >=100k', () => {
  const smallOrder = calculateEscrowFees(65000);
  assert.equal(smallOrder.adminFee, 1500);
  assert.equal(smallOrder.netSellerAmount, 63500);
  assert.equal(smallOrder.totalBuyerPays, 65000);

  const midOrder = calculateEscrowFees(200000);
  assert.equal(midOrder.adminFee, 3000);
  assert.equal(midOrder.netSellerAmount, 197000);

  const largeOrder = calculateEscrowFees(4850000);
  assert.equal(largeOrder.adminFee, 5000);
  assert.equal(largeOrder.netSellerAmount, 4845000);
});

test('canTransitionOrderStatus validates escrow state machine transitions', () => {
  assert.equal(canTransitionOrderStatus('DANA_DITAHAN_ESCROW', 'JANJI_TEMU_COD'), true);
  assert.equal(canTransitionOrderStatus('JANJI_TEMU_COD', 'PENGECEKAN_FISIK'), true);
  assert.equal(canTransitionOrderStatus('PENGECEKAN_FISIK', 'SELESAI_DANA_CAIR'), true);
  assert.equal(canTransitionOrderStatus('PENGECEKAN_FISIK', 'SENGKETA_DIBATALKAN'), true);
  assert.equal(canTransitionOrderStatus('SELESAI_DANA_CAIR', 'SENGKETA_DIBATALKAN'), false);
});

test('generateHandoverOtp produces a 6-digit numeric string', () => {
  const otp = generateHandoverOtp();
  assert.equal(otp.length, 6);
  assert.match(otp, /^\d{6}$/);
});

test('sortProductsByPriority places Boosted Gold > Silver > Bronze > Regular', () => {
  const mockBase: Omit<Product, 'id' | 'isBoosted' | 'boostTier' | 'createdAt'> = {
    title: 'Test',
    description: 'Desc',
    price: 50000,
    category: 'Buku & Modul Kuliah',
    condition: 'Baru',
    sellerId: 'u1',
    seller: {} as Product['seller'],
    campusId: 'pusat',
    preferredMeetingPoints: [],
    images: [],
    isAvailable: true,
    viewsCount: 10
  };

  const items: Product[] = [
    { ...mockBase, id: 'p_reg', isBoosted: false, createdAt: '2026-10-14T10:00:00Z' },
    { ...mockBase, id: 'p_silver', isBoosted: true, boostTier: 'Silver', createdAt: '2026-10-12T10:00:00Z' },
    { ...mockBase, id: 'p_gold', isBoosted: true, boostTier: 'Gold', createdAt: '2026-10-11T10:00:00Z' },
  ];

  const sorted = sortProductsByPriority(items);
  assert.equal(sorted[0].id, 'p_gold');
  assert.equal(sorted[1].id, 'p_silver');
  assert.equal(sorted[2].id, 'p_reg');
});
