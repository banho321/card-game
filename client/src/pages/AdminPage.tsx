import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Card } from '../types';

const defaultForm = {
  name: '',
  description: '',
  category: 'Bạn bè',
  rarity: 'Phổ biến',
  image_url: ''
};

const AdminPage: React.FC = () => {
  const [form, setForm] = useState(defaultForm);
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => { fetchCards(); }, []);

  const fetchCards = async () => {
    setLoading(true);
    try {
      const res = await axios.get<Card[]>('/api/admin/cards');
      setCards(res.data);
    } catch (e: any) {
      setError(e?.message || 'Không thể tải danh sách lá bài');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      await axios.post('/api/admin/cards', form);
      setSuccess('Thêm lá bài thành công');
      setForm(defaultForm);
      await fetchCards();
    } catch (e: any) {
      setError(e?.response?.data?.error || e?.message || 'Có lỗi xảy ra');
    } finally {
      setSubmitting(false);
    }
  };

  const seedVietnamese = async () => {
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      await axios.post('/api/admin/seed');
      setSuccess('Đã nạp dữ liệu mẫu tiếng Việt thành công');
      await fetchCards();
    } catch (e: any) {
      setError(e?.response?.data?.error || e?.message || 'Có lỗi khi nạp dữ liệu');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-indigo-600 text-white">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold">Admin Dashboard</h1>
          <div className="flex items-center gap-4">
            <a
              href={process.env.NODE_ENV === 'development' ? 'http://localhost:5000/api-docs' : '/api-docs'}
              target="_blank"
              rel="noreferrer"
              className="text-white/90 hover:text-white"
            >
              📘 Swagger Docs
            </a>
            <a href="/" className="text-white/90 hover:text-white">← Quay lại chơi</a>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Form */}
          <section className="bg-white rounded-lg shadow border p-4">
            <h2 className="font-semibold mb-3">Thêm lá bài mới</h2>
            {error && <div className="mb-3 text-red-600 text-sm">{error}</div>}
            {success && <div className="mb-3 text-green-600 text-sm">{success}</div>}
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Tên lá bài</label>
                <input name="name" value={form.name} onChange={handleChange} required className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Mô tả</label>
                <textarea name="description" value={form.description} onChange={handleChange} rows={3} className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Loại (category)</label>
                  <select name="category" value={form.category} onChange={handleChange} className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400">
                    <option>Bạn bè</option>
                    <option>Tình yêu</option>
                    <option>Đồng nghiệp</option>
                    <option>Gia đình</option>
                    <option>Sức khỏe</option>
                    <option>Tài chính</option>
                    <option>Sự nghiệp</option>
                    <option>Tinh thần</option>
                    <option>May mắn</option>
                    <option>Khác</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Độ hiếm (rarity)</label>
                  <select name="rarity" value={form.rarity} onChange={handleChange} className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400">
                    <option>Phổ biến</option>
                    <option>Hiếm</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Ảnh (image_url)</label>
                <input name="image_url" value={form.image_url} onChange={handleChange} placeholder="https://..." className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
              </div>
              <div className="flex justify-between items-center gap-3">
                <button type="button" onClick={seedVietnamese} className="px-4 py-2 rounded border text-indigo-700 border-indigo-300 hover:bg-indigo-50" disabled={submitting}>
                  Nạp dữ liệu mẫu (TV)
                </button>
                <button type="button" onClick={() => setForm(defaultForm)} className="px-4 py-2 rounded border">Reset</button>
                <button disabled={submitting} className="px-4 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50">
                  {submitting ? 'Đang lưu...' : 'Thêm lá bài'}
                </button>
              </div>
            </form>
          </section>

          {/* List */}
          <section className="bg-white rounded-lg shadow border p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold">Danh sách lá bài</h2>
              <button onClick={fetchCards} className="text-indigo-600 hover:text-indigo-700 text-sm">Làm mới</button>
            </div>
            {loading ? (
              <div className="py-10 text-center text-gray-500">Đang tải...</div>
            ) : (
              <div className="max-h-[65vh] overflow-auto divide-y">
                {cards.map((c) => (
                  <div key={c.id} className="py-3 flex items-start gap-3">
                    <div className="w-12 h-12 flex-shrink-0 bg-gray-200 rounded overflow-hidden flex items-center justify-center">
                      {c.image_url ? (
                        <img src={c.image_url} alt={c.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-xl">🃏</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <div className="font-medium truncate">{c.name}</div>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-gray-200">{c.category}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-200">{c.rarity}</span>
                      </div>
                      {c.description && (
                        <div className="text-sm text-gray-600 truncate">{c.description}</div>
                      )}
                    </div>
                    <div className="text-xs text-gray-400">#{c.id}</div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};

export default AdminPage;
