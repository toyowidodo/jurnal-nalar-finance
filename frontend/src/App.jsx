import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './components/layout/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Auth/Login';
import Dashboard from './pages/Dashboard';
import JurnalIndex from './pages/Jurnal/Index';
import AuthorIndex from './pages/Author/Index';
import ArtikelIndex from './pages/Artikel/Index';
import ApcPaymentIndex from './pages/ApcPayment/Index';
import PemasukanIndex from './pages/Pemasukan/Index';
import PengeluaranIndex from './pages/Pengeluaran/Index';
import SettingsIndex from './pages/Settings/Index';

function App() {
  return (
    <Router>
      <Routes>
        {/* Route Publik */}
        <Route path="/login" element={<Login />} />

        {/* Route Terproteksi */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="jurnal"       element={<JurnalIndex />} />
            <Route path="author"       element={<AuthorIndex />} />
            <Route path="artikel"      element={<ArtikelIndex />} />
            <Route path="apc-payments" element={<ApcPaymentIndex />} />
            <Route path="pemasukan"    element={<PemasukanIndex />} />
            <Route path="pengeluaran"  element={<PengeluaranIndex />} />
            <Route path="settings"     element={<SettingsIndex />} />
          </Route>
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
