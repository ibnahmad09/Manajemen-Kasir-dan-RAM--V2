import * as React from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Scale, Lock, Mail, Loader2, AlertCircle } from 'lucide-react';
import { authService } from '../services/authService';
import { Button, Input, Card } from '../components/UI';
import { getRedirectPath } from '../lib/roleService';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const user = await authService.login(email, password);
      // Brief delay for smoother transition
      setTimeout(() => {
        navigate(getRedirectPath(user.role));
      }, 500);
    } catch (err: any) {
      setError(err.message || 'Email atau password salah.');
    } finally {
      setIsLoading(false);
    }
  };

  const setDemoCredentials = (e: string, p: string = 'password123') => {
    setEmail(e);
    setPassword(p);
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-zinc-900 rounded-2xl flex items-center justify-center text-white mb-4 shadow-xl shadow-zinc-200">
            <Scale className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-zinc-900">RAM HND JAYA</h1>
          <p className="text-zinc-500">Sistem Manajemen Operasional Sawit</p>
        </div>

        <Card className="shadow-xl border-zinc-200">
          <form onSubmit={handleLogin} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 p-4 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <div className="space-y-4">
              <Input
                label="Email"
                type="email"
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full"
              />
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full"
              />
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 text-base" 
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Mengautentikasi...
                </>
              ) : 'Masuk'}
            </Button>
          </form>

          {/* Demo Login Helpers */}
          <div className="mt-8 border-t border-zinc-100 pt-6">
            <p className="text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-4">Login Demo</p>
            <div className="grid grid-cols-1 gap-2">
              <button 
                onClick={() => setDemoCredentials('superadmin@example.com')}
                className="text-left px-3 py-2 text-xs rounded border border-zinc-200 hover:bg-zinc-50 flex justify-between"
              >
                <span>Super Admin</span>
                <span className="text-zinc-400 font-mono italic">password123</span>
              </button>
              <button 
                onClick={() => setDemoCredentials('kasir@example.com')}
                className="text-left px-3 py-2 text-xs rounded border border-zinc-200 hover:bg-zinc-50 flex justify-between"
              >
                <span>Kasir</span>
                <span className="text-zinc-400 font-mono italic">password123</span>
              </button>
              <button 
                onClick={() => setDemoCredentials('pemilik@example.com')}
                className="text-left px-3 py-2 text-xs rounded border border-zinc-200 hover:bg-zinc-50 flex justify-between"
              >
                <span>Pemilik RAM</span>
                <span className="text-zinc-400 font-mono italic">password123</span>
              </button>
            </div>
          </div>
        </Card>

        <p className="mt-8 text-center text-sm text-zinc-500">
          &copy; {new Date().getFullYear()} RAM HND Jaya. v1.0.0
        </p>
      </div>
    </div>
  );
}
