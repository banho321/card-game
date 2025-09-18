import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../types';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const defaultForm = {
  name: '',
  description: '',
  category: 'Hearts',
  rarity: 'Common',
  image_url: ''
};

const AdminPanel: React.FC<AdminPanelProps> = ({ isOpen, onClose }) => {
  const [form, setForm] = useState(defaultForm);
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchCards();
    }
  }, [isOpen]);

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
      const res = await axios.post('/api/admin/cards', form);
      setSuccess('Thêm lá bài thành công');
      setForm(defaultForm);
      await fetchCards();
    } catch (e: any) {
      setError(e?.response?.data?.error || e?.message || 'Có lỗi xảy ra');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-5xl rounded-xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white flex items-center justify-between">
              <h2 className="text-2xl font-bold">Admin Panel - Quản lý lá bài</h2>
              <button onClick={onClose} className="hover:text-gray-200">✖</button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
              {/* Form */}
              <div className="bg-gray-50 rounded-lg p-4 border">
                <h3 className="font-semibold mb-3">Thêm lá bài mới</h3>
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
                        <option>Hearts</option>
                        <option>Diamonds</option>
                        <option>Clubs</option>
                        <option>Spades</option>
                        <option>Special</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Độ hiếm (rarity)</label>
                      <select name="rarity" value={form.rarity} onChange={handleChange} className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400">
                        <option>Common</option>
                        <option>Rare</option>
                        <option>Epic</option>
                        <option>Legendary</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Ảnh (image_url)</label>
                    <input name="image_url" value={form.image_url} onChange={handleChange} placeholder="https://..." className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                  </div>
                  <div className="flex justify-end gap-3">
                    <button type="button" onClick={() => setForm(defaultForm)} className="px-4 py-2 rounded border">Reset</button>
                    <button disabled={submitting} className="px-4 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50">
                      {submitting ? 'Đang lưu...' : 'Thêm lá bài'}
                    </button>
                  </div>
                </form>
              </div>

              {/* List */}
              <div className="bg-gray-50 rounded-lg p-4 border">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold">Danh sách lá bài</h3>
                  <button onClick={fetchCards} className="text-indigo-600 hover:text-indigo-700 text-sm">Làm mới</button>
                </div>
                {loading ? (
                  <div className="py-10 text-center text-gray-500">Đang tải...</div>
                ) : (
                  <div className="max-h-[55vh] overflow-auto divide-y">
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
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AdminPanel;
