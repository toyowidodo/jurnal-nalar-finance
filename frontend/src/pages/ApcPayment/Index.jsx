import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, X, FileText, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import api from '../../utils/axios';

const statusConfig = {
  lunas:                { label: 'Lunas',       class: 'bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400' },
  menunggu_verifikasi:  { label: 'Menunggu',    class: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-400' },
  belum_bayar:          { label: 'Belum Bayar', class: 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400' },
};

const formatRupiah = (val) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val || 0);

const Index = () => {
  const [payments, setPayments] = useState([]);
  const [artikels, setArtikels] = useState([]);
  const [authors,  setAuthors]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId,   setEditingId]   = useState(null);
  const [formData,    setFormData]    = useState({
    artikel_id: '', author_id: '', nominal: '', tanggal: '', status: 'belum_bayar', bukti_bayar: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [payRes, artRes, autRes] = await Promise.all([
        api.get('/apc-payments'),
        api.get('/artikels'),
        api.get('/authors'),
      ]);
      setPayments(payRes.data.data);
      setArtikels(artRes.data.data);
      setAuthors(autRes.data.data);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/apc-payments/${editingId}`, formData);
      } else {
        await api.post('/apc-payments', formData);
      }
      setIsModalOpen(false);
      resetForm();
      fetchData();
    } catch (err) {
      console.error('Error saving:', err);
      alert('Gagal menyimpan data!');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Hapus tagihan APC ini?')) {
      try {
        await api.delete(`/apc-payments/${id}`);
        fetchData();
      } catch (err) {
        console.error('Error deleting:', err);
      }
    }
  };

  const handleEdit = (p) => {
    setEditingId(p.id);
    setFormData({
      artikel_id:  p.artikel_id,
      author_id:   p.author_id,
      nominal:     p.nominal,
      tanggal:     p.tanggal || '',
      status:      p.status,
      bukti_bayar: p.bukti_bayar || '',
    });
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({ artikel_id: '', author_id: '', nominal: '', tanggal: '', status: 'belum_bayar', bukti_bayar: '' });
  };

  const filtered = payments.filter(p =>
    (p.artikel?.judul || '').toLowerCase().includes(search.toLowerCase()) ||
    (p.author?.nama   || '').toLowerCase().includes(search.toLowerCase()) ||
    (p.no_invoice     || '').toLowerCase().includes(search.toLowerCase())
  );

  // Summary counts
  const totalLunas   = payments.filter(p => p.status === 'lunas').length;
  const totalBelum   = payments.filter(p => p.status === 'belum_bayar').length;
  const totalMenunggu= payments.filter(p => p.status === 'menunggu_verifikasi').length;
  const totalNominal = payments.filter(p => p.status === 'lunas').reduce((s, p) => s + Number(p.nominal), 0);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Tagihan APC</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Kelola pembayaran Article Processing Charge dari para penulis.
          </p>
        </div>
        <button
          id="btn-tambah-apc"
          onClick={() => { resetForm(); setIsModalOpen(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors shadow-sm shadow-blue-500/20 w-fit"
        >
          <Plus size={18} />
          Buat Tagihan
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Lunas',    value: totalLunas,    icon: <CheckCircle size={20} className="text-green-500" />,  bg: 'bg-green-50 dark:bg-green-500/10' },
          { label: 'Belum Bayar',    value: totalBelum,    icon: <AlertCircle size={20} className="text-red-500" />,    bg: 'bg-red-50 dark:bg-red-500/10' },
          { label: 'Menunggu',       value: totalMenunggu, icon: <Clock size={20} className="text-yellow-500" />,       bg: 'bg-yellow-50 dark:bg-yellow-500/10' },
          { label: 'Pendapatan APC', value: formatRupiah(totalNominal), icon: <FileText size={20} className="text-blue-500" />, bg: 'bg-blue-50 dark:bg-blue-500/10' },
        ].map((s, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex items-center gap-4">
            <div className={`p-2.5 rounded-xl ${s.bg}`}>{s.icon}</div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{s.label}</p>
              <p className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Cari no. invoice, artikel, atau author..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:bg-white focus:border-primary outline-none transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 font-medium border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4">No. Invoice</th>
                <th className="px-6 py-4">Artikel</th>
                <th className="px-6 py-4">Author</th>
                <th className="px-6 py-4">Nominal</th>
                <th className="px-6 py-4">Tanggal</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7" className="text-center py-12 text-slate-400">Memuat data...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan="7" className="text-center py-12 text-slate-400">Belum ada data tagihan APC.</td></tr>
              ) : (
                filtered.map(p => (
                  <tr key={p.id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs font-medium text-slate-700 dark:text-slate-300">{p.no_invoice}</td>
                    <td className="px-6 py-4 max-w-[200px] truncate" title={p.artikel?.judul}>{p.artikel?.judul || '-'}</td>
                    <td className="px-6 py-4">{p.author?.nama || '-'}</td>
                    <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">{formatRupiah(p.nominal)}</td>
                    <td className="px-6 py-4">{p.tanggal || '-'}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusConfig[p.status]?.class}`}>
                        {statusConfig[p.status]?.label || p.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 flex items-center justify-end gap-2">
                      <button onClick={() => handleEdit(p)} className="p-2 text-slate-400 hover:text-primary hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleDelete(p.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div className="relative bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg border border-slate-200 dark:border-slate-800 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800 sticky top-0 bg-white dark:bg-slate-900">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingId ? 'Edit Tagihan APC' : 'Buat Tagihan APC Baru'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Pilih Artikel *</label>
                <select required value={formData.artikel_id} onChange={e => setFormData({...formData, artikel_id: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:border-primary outline-none">
                  <option value="">-- Pilih Artikel --</option>
                  {artikels.map(a => <option key={a.id} value={a.id}>{a.judul}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Pilih Author *</label>
                <select required value={formData.author_id} onChange={e => setFormData({...formData, author_id: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:border-primary outline-none">
                  <option value="">-- Pilih Author --</option>
                  {authors.map(a => <option key={a.id} value={a.id}>{a.nama}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Nominal (Rp) *</label>
                  <input type="number" required min="0" value={formData.nominal} onChange={e => setFormData({...formData, nominal: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:border-primary outline-none"
                    placeholder="500000" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Tanggal</label>
                  <input type="date" value={formData.tanggal} onChange={e => setFormData({...formData, tanggal: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:border-primary outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Status Pembayaran *</label>
                <select required value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:border-primary outline-none">
                  <option value="belum_bayar">Belum Bayar</option>
                  <option value="menunggu_verifikasi">Menunggu Verifikasi</option>
                  <option value="lunas">Lunas</option>
                </select>
              </div>
              <div className="pt-4 flex gap-3 justify-end">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                  Batal
                </button>
                <button type="submit" className="px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-blue-600 transition-colors shadow-sm shadow-blue-500/20">
                  Simpan Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Index;
