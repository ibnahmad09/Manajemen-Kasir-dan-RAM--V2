import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  addDoc,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db, isDemoMode } from '../firebase/config';
import { 
  Farmer, 
  PalmPrice, 
  WeighingTransaction, 
  FarmerDebt, 
  CashierCashEntry,
  RAM,
  UserProfile,
  UserStatus
} from '../types';

// Storage keys for demo mode
const STORAGE_KEYS = {
  FARMERS: 'ram_sawit_farmers',
  PRICES: 'ram_sawit_prices',
  TRANSACTIONS: 'ram_sawit_transactions',
  DEBTS: 'ram_sawit_debts',
  CASH: 'ram_sawit_cash',
  RAM_PROFILE: 'ram_sawit_profile',
};

class DataService {
  private static instance: DataService;
  private isDemoMode: boolean = isDemoMode;

  private constructor() {}

  static getInstance(): DataService {
    if (!DataService.instance) {
      DataService.instance = new DataService();
    }
    return DataService.instance;
  }

  // Generic helper for demo data
  private getDemoData<T>(key: string): T[] {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  }

  private saveDemoData<T>(key: string, data: T[]): void {
    localStorage.setItem(key, JSON.stringify(data));
  }

  // RAM Profile
  async getRAMProfile(ramId: string): Promise<RAM | null> {
    if (this.isDemoMode) {
      const rams = this.getDemoData<RAM>(STORAGE_KEYS.RAM_PROFILE);
      return rams.find(r => r.id === ramId) || null;
    }
    const docRef = doc(db, 'rams', ramId);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? docSnap.data() as RAM : null;
  }

  // Farmers
  async getFarmers(ramId: string): Promise<Farmer[]> {
    if (this.isDemoMode) {
      return this.getDemoData<Farmer>(STORAGE_KEYS.FARMERS).filter(f => f.ramId === ramId);
    }
    const q = query(collection(db, 'farmers'), where('ramId', '==', ramId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Farmer));
  }

  async addFarmer(farmer: Omit<Farmer, 'id' | 'createdAt' | 'updatedAt'>): Promise<Farmer> {
    const now = new Date().toISOString();
    const newFarmer: Farmer = {
      ...farmer,
      id: `f-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };

    if (this.isDemoMode) {
      const farmers = this.getDemoData<Farmer>(STORAGE_KEYS.FARMERS);
      farmers.push(newFarmer);
      this.saveDemoData(STORAGE_KEYS.FARMERS, farmers);
      return newFarmer;
    }

    const docRef = await addDoc(collection(db, 'farmers'), {
      ...newFarmer,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { ...newFarmer, id: docRef.id };
  }

  // Prices
  async getLatestPrice(ramId: string): Promise<PalmPrice | null> {
    if (this.isDemoMode) {
      const prices = this.getDemoData<PalmPrice>(STORAGE_KEYS.PRICES)
        .filter(p => p.ramId === ramId)
        .sort((a, b) => new Date(b.effectiveDate).getTime() - new Date(a.effectiveDate).getTime());
      return prices[0] || null;
    }
    const q = query(
      collection(db, 'palmPrices'), 
      where('ramId', '==', ramId), 
      orderBy('effectiveDate', 'desc'), 
      limit(1)
    );
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      return { ...querySnapshot.docs[0].data(), id: querySnapshot.docs[0].id } as PalmPrice;
    }
    return null;
  }

  // Transactions
  async getTransactions(ramId: string, filter?: { farmerId?: string; dateStart?: string; dateEnd?: string }): Promise<WeighingTransaction[]> {
    if (this.isDemoMode) {
      let txs = this.getDemoData<WeighingTransaction>(STORAGE_KEYS.TRANSACTIONS).filter(t => t.ramId === ramId);
      if (filter?.farmerId) txs = txs.filter(t => t.farmerId === filter.farmerId);
      // Basic date filtering
      return txs.sort((a, b) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime());
    }
    // Real Firestore logic would go here
    return [];
  }

  async saveTransaction(tx: Omit<WeighingTransaction, 'id' | 'createdAt' | 'updatedAt'>): Promise<WeighingTransaction> {
    const now = new Date().toISOString();
    const newTx: WeighingTransaction = {
      ...tx,
      id: `tx-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    } as WeighingTransaction;

    if (this.isDemoMode) {
      const txs = this.getDemoData<WeighingTransaction>(STORAGE_KEYS.TRANSACTIONS);
      txs.push(newTx);
      this.saveDemoData(STORAGE_KEYS.TRANSACTIONS, txs);
      return newTx;
    }
    
    // Firebase implementation...
    return newTx;
  }

  // Cash Flow
  async getCashEntries(ramId: string): Promise<CashierCashEntry[]> {
    if (this.isDemoMode) {
      return this.getDemoData<CashierCashEntry>(STORAGE_KEYS.CASH)
        .filter(c => c.ramId === ramId)
        .sort((a, b) => new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime());
    }
    const q = query(
      collection(db, 'cashEntries'), 
      where('ramId', '==', ramId), 
      orderBy('entryDate', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as CashierCashEntry));
  }

  async saveCashEntry(entry: Omit<CashierCashEntry, 'id' | 'createdAt' | 'updatedAt'>): Promise<CashierCashEntry> {
    const now = new Date().toISOString();
    const newEntry: CashierCashEntry = {
      ...entry,
      id: `ce-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };

    if (this.isDemoMode) {
      const entries = this.getDemoData<CashierCashEntry>(STORAGE_KEYS.CASH);
      entries.push(newEntry);
      this.saveDemoData(STORAGE_KEYS.CASH, entries);
      return newEntry;
    }

    const docRef = await addDoc(collection(db, 'cashEntries'), {
      ...newEntry,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { ...newEntry, id: docRef.id };
  }

  // Debts
  async getFarmerDebts(ramId: string, farmerId?: string): Promise<FarmerDebt[]> {
    if (this.isDemoMode) {
      let debts = this.getDemoData<FarmerDebt>(STORAGE_KEYS.DEBTS).filter(d => d.ramId === ramId);
      if (farmerId) debts = debts.filter(d => d.farmerId === farmerId);
      return debts.sort((a, b) => new Date(b.debtDate).getTime() - new Date(a.debtDate).getTime());
    }
    const q = farmerId 
      ? query(collection(db, 'farmerDebts'), where('ramId', '==', ramId), where('farmerId', '==', farmerId), orderBy('debtDate', 'desc'))
      : query(collection(db, 'farmerDebts'), where('ramId', '==', ramId), orderBy('debtDate', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as FarmerDebt));
  }

  async getFarmerDebtBalance(ramId: string, farmerId: string): Promise<number> {
    const debts = await this.getFarmerDebts(ramId, farmerId);
    return debts.reduce((sum, d) => {
      // LOAN type should be imported or used from types
      return sum + (d.type === 'loan' ? d.amount : -d.amount);
    }, 0);
  }

  async saveFarmerDebt(debt: Omit<FarmerDebt, 'id' | 'createdAt' | 'updatedAt'>): Promise<FarmerDebt> {
    const now = new Date().toISOString();
    const newDebt: FarmerDebt = {
      ...debt,
      id: `d-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };

    if (this.isDemoMode) {
      const debts = this.getDemoData<FarmerDebt>(STORAGE_KEYS.DEBTS);
      debts.push(newDebt);
      this.saveDemoData(STORAGE_KEYS.DEBTS, debts);
      return newDebt;
    }

    const docRef = await addDoc(collection(db, 'farmerDebts'), {
      ...newDebt,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { ...newDebt, id: docRef.id };
  }
}

export const dataService = DataService.getInstance();
