import { 
  UserRole, 
  UserStatus, 
  RoundingMode, 
  RAM, 
  Farmer, 
  PalmPrice, 
  DebtType,
  PaymentMethod,
  TransactionStatus,
  CashEntryType,
  CashCategory
} from '../types';

const RAM_PROFILE: RAM = {
  id: 'ram_001',
  name: 'RAM HND Jaya',
  address: 'Jl. Raya Sawit No. 1, Bengkulu',
  phone: '081234567890',
  ownerName: 'H. Ahmad',
  notaFooterText: 'Harap hitung kembali sebelum meninggalkan tempat.',
  roundingMode: RoundingMode.NONE,
  isActive: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const FARMERS: Farmer[] = [
  { id: 'f-1', ramId: 'ram_001', name: 'Budi', phone: '08111222333', address: 'Dusun I', status: UserStatus.ACTIVE, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'f-2', ramId: 'ram_001', name: 'Ahmad', phone: '08111222334', address: 'Dusun II', status: UserStatus.ACTIVE, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'f-3', ramId: 'ram_001', name: 'Rudi', phone: '08111222335', address: 'Dusun III', status: UserStatus.ACTIVE, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'f-4', ramId: 'ram_001', name: 'Hanafi', phone: '08111222336', address: 'Dusun IV', status: UserStatus.ACTIVE, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
];

const INITIAL_PRICE: PalmPrice = {
  id: 'p-1',
  ramId: 'ram_001',
  pricePerKg: 2500,
  effectiveDate: new Date().toISOString(),
  createdBy: 'mock-uid-super_admin',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export function seedDemoData() {
  if (localStorage.getItem('ram_sawit_profile')) return; // Already seeded

  localStorage.setItem('ram_sawit_profile', JSON.stringify([RAM_PROFILE]));
  localStorage.setItem('ram_sawit_farmers', JSON.stringify(FARMERS));
  localStorage.setItem('ram_sawit_prices', JSON.stringify([INITIAL_PRICE]));
  
  // Initial Debts
  localStorage.setItem('ram_sawit_debts', JSON.stringify([
    { id: 'd-1', ramId: 'ram_001', farmerId: 'f-1', farmerNameSnapshot: 'Budi', type: DebtType.LOAN, amount: 500000, createdAt: new Date().toISOString() },
    { id: 'd-2', ramId: 'ram_001', farmerId: 'f-2', farmerNameSnapshot: 'Ahmad', type: DebtType.LOAN, amount: 300000, createdAt: new Date().toISOString() },
  ]));

  // Initial Cash
  localStorage.setItem('ram_sawit_cash', JSON.stringify([
    { id: 'c-1', ramId: 'ram_001', cashierId: 'mock-uid-cashier', cashierNameSnapshot: 'Kasir Demo', type: CashEntryType.CASH_IN, category: CashCategory.MODAL_KASIR, amount: 10000000, paymentMethod: PaymentMethod.CASH, entryDate: new Date().toISOString() }
  ]));

  localStorage.setItem('ram_sawit_transactions', JSON.stringify([]));
  
  console.log('Demo data seeded successfully.');
}
