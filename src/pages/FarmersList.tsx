import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  Plus, 
  Search, 
  MapPin, 
  Phone, 
  ChevronRight,
  MoreVertical,
  UserCheck,
  UserMinus
} from 'lucide-react';
import { Card, Button, Input } from '../components/UI';
import { dataService } from '../services/dataService';
import { Farmer, UserProfile, UserStatus } from '../types';
import { cn } from '../lib/utils';

export default function FarmersList({ user }: { user: UserProfile }) {
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const loadFarmers = async () => {
      if (user.ramId) {
        const data = await dataService.getFarmers(user.ramId);
        setFarmers(data);
        setIsLoading(false);
      }
    };
    loadFarmers();
  }, [user.ramId]);

  const filteredFarmers = farmers.filter(f => 
    f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (f.address && f.address.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900">Data Petani</h2>
          <p className="text-zinc-500">Kelola informasi mitra petani yang mengantar sawit.</p>
        </div>
        <Button onClick={() => navigate('/cashier/farmers/new')}>
          <Plus className="w-5 h-5 mr-2" />
          Tambah Petani
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
          <input 
            type="text" 
            placeholder="Cari nama atau alamat petani..." 
            className="w-full pl-10 pr-4 h-11 bg-white border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3].map(i => (
            <div key={i} className="h-44 bg-zinc-200 animate-pulse rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFarmers.map((farmer) => (
            <Card key={farmer.id} className="hover:border-zinc-900 transition-all cursor-pointer group" onClick={() => navigate(`/cashier/farmers/${farmer.id}`)}>
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-zinc-100 rounded-xl flex items-center justify-center text-zinc-600 font-bold text-lg group-hover:bg-zinc-900 group-hover:text-white transition-colors">
                    {farmer.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-zinc-900 italic font-serif leading-tight">{farmer.name}</h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      {farmer.status === UserStatus.ACTIVE ? (
                        <div className="flex items-center gap-1 text-[10px] bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                          <UserCheck className="w-3 h-3" /> Aktif
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-[10px] bg-zinc-100 text-zinc-500 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                          <UserMinus className="w-3 h-3" /> Inaktif
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="p-2 h-auto rounded-lg">
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>

              <div className="space-y-2 mt-6">
                <div className="flex items-center gap-2 text-sm text-zinc-500">
                  <Phone className="w-4 h-4 shrink-0" />
                  <span className="truncate">{farmer.phone || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-zinc-500">
                  <MapPin className="w-4 h-4 shrink-0" />
                  <span className="truncate">{farmer.address || 'Alamat tidak diatur'}</span>
                </div>
              </div>
            </Card>
          ))}
          {filteredFarmers.length === 0 && (
            <div className="col-span-full py-12 text-center text-zinc-400 italic">
              Tidak ada petani yang ditemukan.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
