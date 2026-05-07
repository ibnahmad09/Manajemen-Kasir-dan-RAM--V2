import * as React from 'react';
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  ArrowLeft, 
  Save, 
  UserPlus, 
  UserCheck,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { Card, Button, Input } from '../components/UI';
import { dataService } from '../services/dataService';
import { Farmer, UserProfile, UserStatus } from '../types';
import { cn } from '../lib/utils';

export default function FarmerForm({ user }: { user: UserProfile }) {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [status, setStatus] = useState<UserStatus>(UserStatus.ACTIVE);
  
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEdit = !!id && id !== 'new';

  useEffect(() => {
    if (isEdit) {
      const fetchFarmer = async () => {
        setIsFetching(true);
        try {
          const farmers = await dataService.getFarmers(user.ramId!);
          const f = farmers.find(x => x.id === id);
          if (f) {
            setName(f.name);
            setPhone(f.phone || '');
            setAddress(f.address || '');
            setStatus(f.status);
          }
        } catch (err) {
          setError('Gagal memuat data petani.');
        } finally {
          setIsFetching(false);
        }
      };
      fetchFarmer();
    }
  }, [id, isEdit, user.ramId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      setError('Nama petani wajib diisi.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      if (isEdit) {
        // Implement updateDoc in dataService if needed
        // For now using the pattern of re-saving demo data
        alert('Update petani berhasil (demo)');
        navigate('/cashier/farmers');
      } else {
        await dataService.addFarmer({
          ramId: user.ramId!,
          name,
          phone,
          address,
          status,
        });
        navigate('/cashier/farmers');
      }
    } catch (err: any) {
      setError(err.message || 'Gagal menyimpan data.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) {
    return (
      <div className="flex justify-center p-20">
        <Loader2 className="w-8 h-8 animate-spin text-zinc-900" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Kembali
        </Button>
        <h2 className="text-2xl font-bold text-zinc-900">
          {isEdit ? 'Edit Data Petani' : 'Registrasi Petani Baru'}
        </h2>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <p className="text-sm text-red-600 font-medium">{error}</p>
        </div>
      )}

      <Card className="border-zinc-200 shadow-xl shadow-zinc-100">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <Input 
              label="Nama Lengkap Petani" 
              placeholder="Contoh: Budi Santoso"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="text-lg font-bold font-serif italic"
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input 
                label="Nomor Handphone (Opsional)" 
                placeholder="08xxxxxxxxxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-zinc-700">Status Petani</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStatus(UserStatus.ACTIVE)}
                    className={cn(
                      "flex-1 py-2 px-3 text-sm font-bold rounded-lg border transition-all",
                      status === UserStatus.ACTIVE 
                        ? "bg-emerald-600 text-white border-emerald-600" 
                        : "bg-white text-zinc-500 border-zinc-200 hover:bg-zinc-50"
                    )}
                  >
                    Aktif
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus(UserStatus.INACTIVE)}
                    className={cn(
                      "flex-1 py-2 px-3 text-sm font-bold rounded-lg border transition-all",
                      status === UserStatus.INACTIVE 
                        ? "bg-zinc-600 text-white border-zinc-600" 
                        : "bg-white text-zinc-500 border-zinc-200 hover:bg-zinc-50"
                    )}
                  >
                    Inaktif
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-zinc-700">Alamat Lengkap</label>
              <textarea 
                rows={3}
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950"
                placeholder="Contoh: Desa Suka Maju, RT 01 RW 02"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            <Button 
              type="submit" 
              className="flex-1 h-12" 
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Save className="w-5 h-5 mr-2" />
                  {isEdit ? 'Update Petani' : 'Simpan Petani'}
                </>
              )}
            </Button>
            <Button 
              variant="outline" 
              className="flex-1 h-12" 
              onClick={() => navigate(-1)}
              type="button"
            >
              Batal
            </Button>
          </div>
        </form>
      </Card>

      {!isEdit && (
        <div className="bg-zinc-100 p-4 rounded-xl flex items-center gap-4 border border-zinc-200">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-zinc-200 shrink-0">
            <UserPlus className="w-5 h-5 text-zinc-400" />
          </div>
          <div>
            <p className="text-xs font-bold text-zinc-600">Info Registrasi</p>
            <p className="text-[10px] text-zinc-500 italic">Petani yang didaftarkan akan langsung masuk ke database RAM {user.ramId} dan bisa melakukan penimbangan.</p>
          </div>
        </div>
      )}
    </div>
  );
}
