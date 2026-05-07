import { 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, isDemoMode } from '../firebase/config';
import { UserProfile, UserRole, UserStatus } from '../types';

class AuthService {
  private static instance: AuthService;
  private currentUser: UserProfile | null = null;
  private isDemoMode: boolean = isDemoMode;

  private constructor() {
    // Flag is initialized above
  }

  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  async login(email: string, password: string): Promise<UserProfile> {
    if (this.isDemoMode) {
      return this.mockLogin(email, password);
    }

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (!userDoc.exists()) {
        throw new Error('User data not found in Firestore.');
      }

      const userData = userDoc.data() as UserProfile;
      if (userData.status === UserStatus.INACTIVE) {
        throw new Error('Akun Anda tidak aktif. Silakan hubungi admin.');
      }

      this.currentUser = userData;
      return userData;
    } catch (error: any) {
      console.error('Login error:', error);
      throw new Error(error.message || 'Gagal login.');
    }
  }

  private mockLogin(email: string, password: string): Promise<UserProfile> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (password !== 'password123') {
          reject(new Error('Password salah.'));
          return;
        }

        let role: UserRole;
        let name: string;
        let ramId: string | null = 'ram_001';

        if (email === 'superadmin@example.com') {
          role = UserRole.SUPER_ADMIN;
          name = 'Super Admin';
          ramId = null;
        } else if (email === 'kasir@example.com') {
          role = UserRole.CASHIER;
          name = 'Kasir HND';
        } else if (email === 'pemilik@example.com') {
          role = UserRole.OWNER;
          name = 'Pak Haji (Owner)';
        } else {
          reject(new Error('User tidak ditemukan di database demo.'));
          return;
        }

        const mockUser: UserProfile = {
          id: 'mock-uid-' + role,
          ramId,
          name,
          email,
          role,
          status: UserStatus.ACTIVE,
          lastLoginAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        this.currentUser = mockUser;
        localStorage.setItem('ram_sawit_demo_user', JSON.stringify(mockUser));
        resolve(mockUser);
      }, 500);
    });
  }

  getCurrentUser(): UserProfile | null {
    if (!this.currentUser) {
      const saved = localStorage.getItem('ram_sawit_demo_user');
      if (saved) {
        this.currentUser = JSON.parse(saved);
      }
    }
    return this.currentUser;
  }

  async logout(): Promise<void> {
    if (!this.isDemoMode) {
      await signOut(auth);
    }
    this.currentUser = null;
    localStorage.removeItem('ram_sawit_demo_user');
  }

  onAuthChange(callback: (user: UserProfile | null) => void) {
    if (this.isDemoMode) {
      callback(this.getCurrentUser());
      return () => {};
    }

    return onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const userDoc = await getDoc(doc(db, 'users', fbUser.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data() as UserProfile;
          this.currentUser = userData;
          callback(userData);
        } else {
          callback(null);
        }
      } else {
        this.currentUser = null;
        callback(null);
      }
    });
  }
}

export const authService = AuthService.getInstance();
