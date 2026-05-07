import { ReactNode, useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Tag, 
  Scale, 
  Wallet, 
  History, 
  BarChart3, 
  Settings, 
  LogOut,
  Menu,
  X,
  User as UserIcon,
  CreditCard,
  FileText,
  AlertCircle
} from 'lucide-react';
import { authService } from '../services/authService';
import { UserProfile, UserRole } from '../types';
import { cn } from '../lib/utils';
import { Button } from '../components/UI';

interface DashboardLayoutProps {
  children: ReactNode;
  user: UserProfile;
}

export function DashboardLayout({ children, user }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await authService.logout();
    navigate('/login');
  };

  const menuItems = [
    { name: 'Dashboard', path: `/${user.role}`, icon: LayoutDashboard, roles: [UserRole.SUPER_ADMIN, UserRole.CASHIER, UserRole.OWNER] },
    { name: 'Data Petani', path: `/${user.role}/farmers`, icon: Users, roles: [UserRole.SUPER_ADMIN, UserRole.CASHIER] },
    { name: 'Harga Sawit', path: `/${user.role}/prices`, icon: Tag, roles: [UserRole.SUPER_ADMIN, UserRole.CASHIER] },
    { name: 'Timbangan', path: `/${user.role}/weighing`, icon: Scale, roles: [UserRole.SUPER_ADMIN, UserRole.CASHIER] },
    { name: 'Hutang Petani', path: `/${user.role}/debts`, icon: CreditCard, roles: [UserRole.SUPER_ADMIN, UserRole.CASHIER] },
    { name: 'Kas Operasional', path: `/${user.role}/cash`, icon: Wallet, roles: [UserRole.SUPER_ADMIN, UserRole.CASHIER] },
    { name: 'Laporan', path: `/${user.role}/reports`, icon: BarChart3, roles: [UserRole.SUPER_ADMIN, UserRole.CASHIER, UserRole.OWNER] },
    { name: 'Riwayat Revisi', path: `/${user.role}/revisions`, icon: History, roles: [UserRole.SUPER_ADMIN] },
    { name: 'Audit Log', path: `/${user.role}/audit`, icon: AlertCircle, roles: [UserRole.SUPER_ADMIN] },
    { name: 'Manajemen User', path: `/${user.role}/users`, icon: UserIcon, roles: [UserRole.SUPER_ADMIN] },
    { name: 'Profil RAM', path: `/${user.role}/settings`, icon: Settings, roles: [UserRole.SUPER_ADMIN] },
  ].filter(item => item.roles.includes(user.role));

  const isActive = (path: string) => {
    if (path === `/${user.role}`) return location.pathname === path;
    return location.pathname.startsWith(path);
  };

  return (
    <div className="flex h-screen bg-zinc-50 font-sans text-zinc-900 overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-zinc-900/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-zinc-200 transition-transform duration-300 transform lg:relative lg:translate-x-0 outline-none",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full">
          <div className="p-6 border-bottom border-zinc-100 flex items-center gap-3">
            <div className="w-10 h-10 bg-zinc-900 rounded-lg flex items-center justify-center text-white font-bold text-xl">
              H
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">RAM HND Jaya</h1>
              <p className="text-xs text-zinc-500 uppercase tracking-widest">{user.role.replace('_', ' ')}</p>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="ml-auto lg:hidden">
              <X className="w-6 h-6" />
            </button>
          </div>

          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            {menuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                  isActive(item.path) 
                    ? "bg-zinc-900 text-white" 
                    : "text-zinc-600 hover:bg-zinc-100"
                )}
                onClick={() => setSidebarOpen(false)}
              >
                <item.icon className="w-5 h-5 opacity-80" />
                {item.name}
              </Link>
            ))}
          </nav>

          <div className="p-4 border-t border-zinc-200">
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="w-8 h-8 bg-zinc-100 rounded-full flex items-center justify-center border border-zinc-200">
                <UserIcon className="w-4 h-4 text-zinc-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user.name}</p>
                <p className="text-xs text-zinc-500 truncate">{user.email}</p>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-4 py-3 mt-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Keluar
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-zinc-200 flex items-center px-4 lg:px-8">
          <button 
            onClick={() => setSidebarOpen(true)}
            className="p-2 -ml-2 lg:hidden text-zinc-600"
          >
            <Menu className="w-6 h-6" />
          </button>
          
          <div className="flex-1" />
          
          <div className="flex items-center gap-4">
            <p className="hidden md:block text-sm text-zinc-500">
              {new Date().toLocaleDateString('id-ID', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
