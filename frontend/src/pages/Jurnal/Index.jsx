import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, X } from 'lucide-react';
import api from '../../utils/axios';

const Index = () => {
  const [jurnals, setJurnals] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ nama: '', issn: '', website: '', is_active: true });

  // Fetch Data
  const fetchJurnals = async () => {
    try {
      setLoading(true);
      const response = await api.get('/jurnals');
      setJurnals(response.data.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJurnals();
  }, []);

  // Handle Form Submit (Create & Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/jurnals/${editingId}`, formData);
      } else {
        await api.post('/jurnals', formData);
      }
      setIsModalOpen(false);
      setFormData({ nama: '', issn: '', website: '', is_active: true });
      setEditingId(null);
      fetchJurnals();
    } catch (error) {
      console.error('Error saving data:', error);
      alert('Gagal menyimpan data!');
    }
  };

  // Handle Delete
  const handleDelete = async (id) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus jurnal ini?')) {
      try {
        await api.delete(`/jurnals/${id}`);
        fetchJurnals();
      } catch (error) {
        console.error('Error deleting data:', error);
      }
    }
  };

  // Open Edit Modal
  const handleEdit = (jurnal) => {
    setEditingId(jurnal.id);
    setFormData({
      nama: jurnal.nama,
      issn: jurnal.issn || '',
      website: jurnal.website || '',
      is_active: jurnal.is_active
    });
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Manajemen Jurnal</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Kelola daftar jurnal yang menerbitkan artikel.</p>
        </div>
        <button 
          onClick={() => {
            setEditingId(null);
            setFormData({ nama: '', issn: '', website: '', is_active: true });
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors shadow-sm shadow-blue-500/20 w-fit"
        >
          <Plus size={18} />
          Tambah Jurnal
        </button>
      </div>

      {/* Main Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {/* Search Bar */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Cari nama jurnal atau ISSN..." 
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:bg-white focus:border-primary outline-none transition-all"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 font-medium border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4">Nama Jurnal</th>
                <th className="px-6 py-4">ISSN</th>
                <th className="px-6 py-4">Website</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" className="text-center py-8">Memuat data...</td></tr>
              ) : jurnals.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-8">Belum ada data jurnal.</td></tr>
              ) : (
                jurnals.map((jurnal) => (
                  <tr key={jurnal.id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">{jurnal.nama}</td>
                    <td className="px-6 py-4">{jurnal.issn || '-'}</td>
                    <td className="px-6 py-4">
                      {jurnal.website ? (
                        <a href={jurnal.website} target="_blank" rel="noreferrer" className="text-primary hover:underline">Kunjungi</a>
                      ) : '-'}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        jurnal.is_active ? 'bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400'
                      }`}>
                        {jurnal.is_active ? 'Aktif' : 'Non-Aktif'}
                      </span>
                    </td>
                    <td className="px-6 py-4 flex items-center justify-end gap-2">
                      <button onClick={() => handleEdit(jurnal)} className="p-2 text-slate-400 hover:text-primary hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleDelete(jurnal.id)} className="p-2 text-slate-400 hover:text-danger hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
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
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="relative bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md border border-slate-200 dark:border-slate-800 shadow-xl">
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingId ? 'Edit Jurnal' : 'Tambah Jurnal Baru'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Nama Jurnal *</label>
                <input 
                  type="text" required
                  value={formData.nama} onChange={(e) => setFormData({...formData, nama: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:border-primary outline-none"
                  placeholder="Misal: Jurnal Nalar"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">ISSN</label>
                <input 
                  type="text" 
                  value={formData.issn} onChange={(e) => setFormData({...formData, issn: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:border-primary outline-none"
                  placeholder="Misal: 1234-5678"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Website URL</label>
                <input 
                  type="url" 
                  value={formData.website} onChange={(e) => setFormData({...formData, website: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:border-primary outline-none"
                  placeholder="https://..."
                />
              </div>
              <div className="flex items-center gap-2 pt-2">
                <input 
                  type="checkbox" id="is_active"
                  checked={formData.is_active} onChange={(e) => setFormData({...formData, is_active: e.target.checked})}
                  className="w-4 h-4 text-primary rounded border-slate-300 focus:ring-primary"
                />
                <label htmlFor="is_active" className="text-sm font-medium text-slate-700 dark:text-slate-300">Jurnal Aktif</label>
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
