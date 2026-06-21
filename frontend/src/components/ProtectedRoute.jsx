import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2 } from 'lucide-react';

/**
 * Melindungi semua route di dalamnya.
 * - Jika masih cek auth (loading) → tampilkan spinner
 * - Jika belum login → redirect ke /login
 * - Jika sudah login → render konten (Outlet)
 */
const ProtectedRoute = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-3 text-slate-500 dark:text-slate-400">
          <Loader2 size={32} className="animate-spin text-primary" />
          <p className="text-sm font-medium">Memuat aplikasi...</p>
        </div>
      </div>
    );
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
