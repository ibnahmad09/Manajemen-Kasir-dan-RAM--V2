/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { UserProfile, UserRole } from './types';
import { authService } from './services/authService';
import { seedDemoData } from './services/seedService';
import { DashboardLayout } from './layouts/DashboardLayout';

// Pages
import LoginPage from './pages/LoginPage';
import CashierDashboard from './pages/CashierDashboard';
import WeighingForm from './pages/WeighingForm';
import WeighingList from './pages/WeighingList';
import WeighingSuccess from './pages/WeighingSuccess';
import FarmersList from './pages/FarmersList';
import FarmerForm from './pages/FarmerForm';
import PalmPriceList from './pages/PalmPriceList';
import FarmerDebtList from './pages/FarmerDebtList';
import CashierCashFlow from './pages/CashierCashFlow';
import ReportsPage from './pages/ReportsPage';
import AdminDashboard from './pages/AdminDashboard';
import OwnerDashboard from './pages/OwnerDashboard';

const Forbidden = () => (
  <div className="p-8 flex flex-col items-center justify-center h-screen bg-zinc-50 font-sans">
    <h1 className="text-4xl font-bold mb-4">403</h1>
    <p className="text-xl">Anda tidak memiliki akses ke halaman ini.</p>
    <a href="/" className="mt-4 text-zinc-600 underline">Kembali ke Beranda</a>
  </div>
);

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(authService.getCurrentUser());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Seed and handle auth
    seedDemoData();
    
    const unsubscribe = authService.onAuthChange((userData) => {
      setUser(userData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen space-y-4 bg-zinc-50 font-sans">
        <div className="w-12 h-12 border-4 border-zinc-200 border-t-zinc-900 rounded-full animate-spin" />
        <p className="text-zinc-500 font-medium tracking-wide animate-pulse">Memuat RAM HND System...</p>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route 
          path="/login" 
          element={user ? <Navigate to={`/${user.role}`} replace /> : <LoginPage />} 
        />
        
        {/* Super Admin Routes */}
        <Route path="/super_admin/*" element={
          user?.role === UserRole.SUPER_ADMIN ? (
            <DashboardLayout user={user}>
              <Routes>
                <Route index element={<AdminDashboard user={user} />} />
                <Route path="weighing" element={<WeighingList user={user} />} />
                <Route path="weighing/new" element={<WeighingForm user={user} />} />
                <Route path="weighing/success" element={<WeighingSuccess user={user} />} />
                <Route path="reports" element={<ReportsPage user={user} />} />
                {/* More admin subroutes will go here */}
                <Route path="*" element={<div className="p-8">Admin Halaman Sedang Dikembangkan</div>} />
              </Routes>
            </DashboardLayout>
          ) : (
            <Navigate to="/forbidden" />
          )
        } />

        {/* Cashier Routes */}
        <Route path="/cashier/*" element={
          user?.role === UserRole.CASHIER ? (
            <DashboardLayout user={user}>
              <Routes>
                <Route index element={<CashierDashboard user={user} />} />
                <Route path="weighing" element={<WeighingList user={user} />} />
                <Route path="weighing/new" element={<WeighingForm user={user} />} />
                <Route path="weighing/success" element={<WeighingSuccess user={user} />} />
                <Route path="farmers" element={<FarmersList user={user} />} />
                <Route path="farmers/new" element={<FarmerForm user={user} />} />
                <Route path="farmers/:id" element={<FarmerForm user={user} />} />
                <Route path="prices" element={<PalmPriceList user={user} />} />
                <Route path="debts" element={<FarmerDebtList user={user} />} />
                <Route path="cash" element={<CashierCashFlow user={user} />} />
                <Route path="reports" element={<ReportsPage user={user} />} />
                {/* More cashier subroutes will go here */}
                <Route path="*" element={<div className="p-8">Cashier Halaman Sedang Dikembangkan</div>} />
              </Routes>
            </DashboardLayout>
          ) : (
            <Navigate to="/forbidden" />
          )
        } />

        {/* Owner Routes */}
        <Route path="/owner/*" element={
          user?.role === UserRole.OWNER ? (
            <DashboardLayout user={user}>
              <Routes>
                <Route index element={<OwnerDashboard user={user} />} />
                <Route path="reports" element={<ReportsPage user={user} />} />
                <Route path="*" element={<div className="p-8">Owner Halaman Sedang Dikembangkan</div>} />
              </Routes>
            </DashboardLayout>
          ) : (
            <Navigate to="/forbidden" />
          )
        } />

        <Route path="/forbidden" element={<Forbidden />} />
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
