import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, X } from 'lucide-react';
import api from '../../utils/axios';

const Index = () => {
  const [artikels, setArtikels] = useState([]);
  const [jurnals, setJurnals] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ 
    judul: '', 
    author_id: '', 
    jurnal_id: '', 
    status_review: 'under_review', 
    status_pembayaran: 'belum_bayar' 
  });


  // Fetch Data (Artikels, Jurnals, Authors)
  const fetchData = async () => {
    try {
      setLoading(true);
      const [artikelRes, jurnalRes, authorRes] = await Promise.all([
        api.get('/artikels'),
        api.get('/jurnals'),
        api.get('/authors')
      ]);
      setArtikels(artikelRes.data.data);
      setJurnals(jurnalRes.data.data);
      setAuthors(authorRes.data.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle Form Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/artikels/${editingId}`, formData);
      } else {
        await api.post('/artikels', formData);
      }
      setIsModalOpen(false);
      setFormData({ judul: '', author_id: '', jurnal_id: '', status_review: 'under_review', status_pembayaran: 'belum_bayar' });
      setEditingId(null);
      const response = await api.get('/artikels');
      setArtikels(response.data.data);
    } catch (error) {
      console.error('Error saving data:', error);
      alert('Gagal menyimpan data!');
    }
  };

  // Handle Delete
  const handleDelete = async (id) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus artikel ini?')) {
      try {
        await api.delete(`/artikels/${id}`);
        const response = await api.get('/artikels');
        setArtikels(response.data.data);
      } catch (error) {
        console.error('Error deleting data:', error);
      }
    }
  };

  // Open Edit Modal
  const handleEdit = (artikel) => {
    setEditingId(artikel.id);
    setFormData({
      judul: artikel.judul,
      author_id: artikel.author_id,
      jurnal_id: artikel.jurnal_id,
      status_review: artikel.status_review,
      status_pembayaran: artikel.status_pembayaran
    });
    setIsModalOpen(true);
  };

  const getStatusReviewColor = (status) => {
    switch(status) {
      case 'accepted': return 'bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400';
      case 'rejected': return 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400';
      default: return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-400';
    }
  };

  const getStatusPaymentColor = (status) => {
    switch(status) {
      case 'lunas': return 'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400';
      default: return 'bg-slate-100 text-slate-700 dark:bg-slate-500/10 dark:text-slate-400';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Data Artikel</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Kelola naskah artikel yang masuk dari para penulis.</p>
        </div>
        <button 
          onClick={() => {
            setEditingId(null);
            setFormData({ judul: '', author_id: '', jurnal_id: '', status_review: 'under_review', status_pembayaran: 'belum_bayar' });
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors shadow-sm shadow-blue-500/20 w-fit"
        >
          <Plus size={18} />
          Tambah Artikel
        </button>
      </div>

      {/* Main Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {/* Search */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Cari judul artikel..." 
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:bg-white focus:border-primary outline-none transition-all"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 font-medium border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4">Judul Artikel</th>
                <th className="px-6 py-4">Jurnal</th>
                <th className="px-6 py-4">Author Utama</th>
                <th className="px-6 py-4 text-center">Review</th>
                <th className="px-6 py-4 text-center">APC</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" className="text-center py-8">Memuat data...</td></tr>
              ) : artikels.length === 0 ? (
                <tr><td colSpan="6" className="text-center py-8">Belum ada data artikel.</td></tr>
              ) : (
                artikels.map((artikel) => (
                  <tr key={artikel.id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900 dark:text-white max-w-xs truncate" title={artikel.judul}>
                      {artikel.judul}
                    </td>
                    <td className="px-6 py-4">
                      <span className="bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400 px-2 py-1 rounded text-xs font-medium border border-indigo-100 dark:border-indigo-500/20">
                        {artikel.jurnal?.nama || 'Unknown'}
                      </span>
                    </td>
                    <td className="px-6 py-4">{artikel.author?.nama || 'Unknown'}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${getStatusReviewColor(artikel.status_review)}`}>
                        {artikel.status_review.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${getStatusPaymentColor(artikel.status_pembayaran)}`}>
                        {artikel.status_pembayaran.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 flex items-center justify-end gap-2">
                      <button onClick={() => handleEdit(artikel)} className="p-2 text-slate-400 hover:text-primary hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleDelete(artikel.id)} className="p-2 text-slate-400 hover:text-danger hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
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
          <div className="relative bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg border border-slate-200 dark:border-slate-800 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800 sticky top-0 bg-white dark:bg-slate-900 z-10">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingId ? 'Edit Artikel' : 'Tambah Artikel Baru'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Judul Artikel *</label>
                <textarea required rows="3"
                  value={formData.judul} onChange={(e) => setFormData({...formData, judul: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:border-primary outline-none resize-none"
                  placeholder="Masukkan judul artikel"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Pilih Jurnal *</label>
                  <select required
                    value={formData.jurnal_id} onChange={(e) => setFormData({...formData, jurnal_id: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:border-primary outline-none"
                  >
                    <option value="">-- Pilih Jurnal --</option>
                    {jurnals.map(j => <option key={j.id} value={j.id}>{j.nama}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Pilih Author *</label>
                  <select required
                    value={formData.author_id} onChange={(e) => setFormData({...formData, author_id: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:border-primary outline-none"
                  >
                    <option value="">-- Pilih Author --</option>
                    {authors.map(a => <option key={a.id} value={a.id}>{a.nama}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Status Review</label>
                  <select 
                    value={formData.status_review} onChange={(e) => setFormData({...formData, status_review: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:border-primary outline-none"
                  >
                    <option value="under_review">Under Review</option>
                    <option value="accepted">Accepted</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Status APC (Bayar)</label>
                  <select 
                    value={formData.status_pembayaran} onChange={(e) => setFormData({...formData, status_pembayaran: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:border-primary outline-none"
                  >
                    <option value="belum_bayar">Belum Bayar</option>
                    <option value="lunas">Lunas</option>
                  </select>
                </div>
              </div>
              
              <div className="pt-6 flex gap-3 justify-end sticky bottom-0 bg-white dark:bg-slate-900 pb-2">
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
