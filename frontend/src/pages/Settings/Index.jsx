import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserCircle, Users } from 'lucide-react';
import ProfileTab from './ProfileTab';
import UsersTab from './UsersTab';

const Index = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Pengaturan Sistem</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Kelola profil pribadi dan pengaturan sistem lainnya.
        </p>
      </div>

      {/* Tabs Header */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'profile'
              ? 'border-primary text-primary'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
          }`}
        >
          <UserCircle size={18} />
          Profil Saya
        </button>
        
        {user?.role === 'super_admin' && (
          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-2 px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'users'
                ? 'border-primary text-primary'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
            }`}
          >
            <Users size={18} />
            Manajemen Pengguna
          </button>
        )}
      </div>

      {/* Tab Content */}
      <div className="pt-2">
        {activeTab === 'profile' && <div className="max-w-3xl"><ProfileTab /></div>}
        {activeTab === 'users' && user?.role === 'super_admin' && <UsersTab />}
      </div>
    </div>
  );
};

export default Index;
