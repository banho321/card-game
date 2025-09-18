import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Card } from '../types';

const initialForm = {
  name: '',
  description: '',
  category: 'Hearts',
  rarity: 'Common',
  image_url: ''
};

const AdminDashboard: React.FC = () => {
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>('');
  const [form, setForm] = useState<typeof initialForm>(initialForm);

  const fetchCards = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get<Card[]>('/api/admin/cards');
      setCards(res.data);
    } catch (e: any) {
      setError(e?.message || 'Không thể tải danh sách thẻ');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCards();
  }, []);

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      await axios.post('/api/admin/cards', {
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category,
        rarity: form.rarity,
        image_url: form.image_url?.trim() || undefined
      });
      setForm(initialForm);
      await fetchCards();
      alert('Đã thêm thẻ mới');
    } catch (e: any) {
      setError(e?.response?.data?.error || e?.message || 'Thêm thẻ thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-purple-900 text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <Link to="/" className="text-indigo-200 hover:text-white underline">← Quay lại trang chủ</Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 bg-white/10 backdrop-blur rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-4">Thêm thẻ mới</h2>
            {error && <div className="mb-3 text-sm text-red-300">{error}</div>}
            <form onSubmit={onSubmit} className="space-y-4">
              <div>
                <label className="block text-sm mb-1">Tên thẻ</label>
                <input name="name" value={form.name} onChange={onChange} className="w-full px-3 py-2 rounded bg-white/80 text-black" placeholder="Ví dụ: Ace of Spades" />
              </div>
              <div>
                <label className="block text-sm mb-1">Mô tả</label>
                <textarea name="description" value={form.description} onChange={onChange} className="w-full px-3 py-2 rounded bg-white/80 text-black" rows={3} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm mb-1">Loại</label>
                  <select name="category" value={form.category} onChange={onChange} className="w-full px-3 py-2 rounded bg-white/80 text-black">
                    <option>Hearts</option>
                    <option>Diamonds</option>
                    <option>Clubs</option>
                    <option>Spades</option>
                    <option>Special</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm mb-1">Độ hiếm</label>
                  <select name="rarity" value={form.rarity} onChange={onChange} className="w-full px-3 py-2 rounded bg-white/80 text-black">
                    <option>Common</option>
                    <option>Rare</option>
                    <option>Epic</option>
                    <option>Legendary</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm mb-1">Ảnh (URL)</label>
                <input name="image_url" value={form.image_url} onChange={onChange} className="w-full px-3 py-2 rounded bg-white/80 text-black" placeholder="https://..." />
              </div>
              <button disabled={submitting || !form.name.trim()} className="w-full py-2 rounded bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50">
                {submitting ? 'Đang lưu...' : 'Thêm thẻ'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white/10 backdrop-blur rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Danh sách thẻ</h2>
              <button onClick={fetchCards} className="text-sm px-3 py-1 rounded bg-indigo-600 hover:bg-indigo-700">Làm mới</button>
            </div>
            {loading ? (
              <div className="text-indigo-200">Đang tải...</div>
            ) : cards.length === 0 ? (
              <div className="text-indigo-200">Chưa có thẻ nào</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {cards.map(card => (
                  <div key={card.id} className="p-4 rounded-lg bg-black/30 border border-white/10">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-semibold text-lg">{card.name}</div>
                        <div className="text-sm text-indigo-200">{card.category} • {card.rarity}</div>
                      </div>
                      <div className="text-xs text-indigo-300">#{card.id}</div>
                    </div>
                    {card.description && <div className="mt-2 text-sm text-indigo-100">{card.description}</div>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
