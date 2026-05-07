export enum UserRole {
  SUPER_ADMIN = 'super_admin',
  CASHIER = 'cashier',
  OWNER = 'owner',
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

export enum TransactionStatus {
  DRAFT = 'draft',
  PRINTED = 'printed',
  REVISED = 'revised',
  CANCELLED = 'cancelled',
}

export enum PaymentMethod {
  CASH = 'cash',
  TRANSFER = 'transfer',
}

export enum DebtType {
  LOAN = 'loan',
  PAYMENT = 'payment',
  ADJUSTMENT = 'adjustment',
}

export enum CashEntryType {
  CASH_IN = 'cash_in',
  EXPENSE = 'expense',
  FARMER_PAYMENT = 'farmer_payment',
}

export enum CashCategory {
  MODAL_KASIR = 'modal_kasir',
  BAYAR_PETANI = 'bayar_petani',
  ADMIN_BANK = 'admin_bank',
  LAIN_LAIN = 'lain_lain',
}

export enum RoundingMode {
  NONE = 'none',
  NEAREST_100 = 'nearest_100',
  NEAREST_500 = 'nearest_500',
  NEAREST_1000 = 'nearest_1000',
}

export interface UserProfile {
  id: string;
  ramId: string | null;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  lastLoginAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface RAM {
  id: string;
  name: string;
  address: string;
  phone: string;
  ownerName: string;
  logoUrl?: string;
  notaFooterText: string;
  roundingMode: RoundingMode;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Farmer {
  id: string;
  ramId: string;
  name: string;
  phone?: string;
  address?: string;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PalmPrice {
  id: string;
  ramId: string;
  pricePerKg: number;
  effectiveDate: string;
  note?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface WeighingTransaction {
  id: string;
  ramId: string;
  farmerId: string;
  farmerNameSnapshot: string;
  createdBy: string;
  cashierNameSnapshot: string;
  notaNumber: string;
  transactionDate: string;
  grossWeight: number;
  tareWeight: number;
  initialWeight: number;
  hasDeduction: boolean;
  deductionPercentage: number;
  deductionWeight: number;
  netWeight: number;
  palmPricePerKg: number;
  palmTotalAmount: number;
  hasSorting: boolean;
  sortingWeight: number;
  sortingPricePerKg: number;
  sortingTotalAmount: number;
  grossTotalAmount: number;
  previousDebtAmount: number;
  debtPaidAmount: number;
  remainingDebtAmount: number;
  finalPaidAmount: number;
  finalPaidAmountRounded: number;
  paymentMethod: PaymentMethod;
  cashierBalanceDeducted: boolean;
  status: TransactionStatus;
  printedAt?: string;
  revisionOf?: string;
  revisionNumber: number;
  revisionReason?: string;
  isLatestVersion: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FarmerDebt {
  id: string;
  ramId: string;
  farmerId: string;
  farmerNameSnapshot: string;
  type: DebtType;
  amount: number;
  debtDate: string;
  description?: string;
  transactionId?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CashierCashEntry {
  id: string;
  ramId: string;
  cashierId: string;
  cashierNameSnapshot: string;
  type: CashEntryType;
  amount: number;
  paymentMethod: PaymentMethod;
  category: CashCategory;
  description?: string;
  transactionId?: string;
  entryDate: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionRevision {
  id: string;
  transactionId: string;
  revisedTransactionId: string;
  editedBy: string;
  oldData: Partial<WeighingTransaction>;
  newData: Partial<WeighingTransaction>;
  reason: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  ramId?: string;
  userId: string;
  action: string;
  collectionName: string;
  recordId: string;
  oldData?: any;
  newData?: any;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
}
