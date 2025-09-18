import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import CardDisplay from './components/CardDisplay';
import DrawButton from './components/DrawButton';
import HistoryPanel from './components/HistoryPanel';
import { Card, DrawResult } from './types';
import './App.css';
import { Link } from 'react-router-dom';
import AdminPanel from './components/AdminPanel';

function Home() {
  const [currentCard, setCurrentCard] = useState<Card | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [sessionId, setSessionId] = useState<string>('');
  const [showHistory, setShowHistory] = useState(false);
  const [playerName, setPlayerName] = useState('');
  const [showNameInput, setShowNameInput] = useState(false);
  const [drawCount, setDrawCount] = useState(0);
  const [showAdmin, setShowAdmin] = useState(false);
  const [category, setCategory] = useState<string>('');

  useEffect(() => {
    if (!sessionId) {
      setSessionId(Math.random().toString(36).substring(2, 15));
    }
  }, [sessionId]);

  const handleDraw = async () => {
    if (isDrawing) return;

    setIsDrawing(true);
    
    try {
      const response = await axios.post<DrawResult>('/api/draw', {
        sessionId,
        playerName: playerName || 'Anonymous',
        category: category || undefined
      });

      await new Promise(resolve => setTimeout(resolve, 1500));

      setCurrentCard(response.data.card);
      setDrawCount(prev => prev + 1);
      setTimeout(() => {
        setIsDrawing(false);
      }, 500);

    } catch (error) {
      console.error('Error drawing card:', error);
      setIsDrawing(false);
      alert('Có lỗi xảy ra khi bốc bài. Vui lòng thử lại!');
    }
  };

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (playerName.trim()) {
      setShowNameInput(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 180, 360],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-purple-500/20 to-blue-500/20 rounded-full"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [360, 180, 0],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-full"
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Admin Button */}
        <div className="absolute right-4 top-4 z-20">
          <button
            onClick={() => setShowAdmin(true)}
            className="px-4 py-2 rounded-lg bg-amber-500 text-white hover:bg-amber-600 shadow"
            title="Open Admin Panel"
          >
            ⚙️ Admin
          </button>
        </div>
        <header className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-4 drop-shadow-lg">🎴 Card Drawing App</h1>
          <p className="text-xl text-purple-200 mb-2">Bốc bài và khám phá vận may của bạn!</p>
          <Link to="/admin" className="inline-block mt-2 text-sm text-purple-200 hover:text-white underline">Đi đến Admin</Link>
          {showNameInput ? (
            <motion.form initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} onSubmit={handleNameSubmit} className="flex items-center justify-center gap-4 mb-6">
              <input type="text" value={playerName} onChange={(e) => setPlayerName(e.target.value)} placeholder="Nhập tên của bạn..." className="px-4 py-2 rounded-lg border-2 border-purple-300 focus:border-purple-500 focus:outline-none bg-white/90 backdrop-blur-sm" autoFocus />
              <button type="submit" className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">Xác nhận</button>
            </motion.form>
          ) : (
            <div className="flex items-center justify-center gap-4 mb-6">
              <span className="text-purple-200">Người chơi: <span className="font-semibold text-white">{playerName || 'Anonymous'}</span></span>
              <button onClick={() => setShowNameInput(true)} className="text-purple-300 hover:text-white transition-colors text-sm">Thay đổi</button>
            </div>
          )}

          <div className="flex flex-col items-center justify-center gap-4 text-purple-200">
            <div className="flex items-center justify-center gap-6">
              <div className="text-center"><div className="text-2xl font-bold text-white">{drawCount}</div><div className="text-sm">Lần bốc</div></div>
              <div className="text-center"><div className="text-2xl font-bold text-white">{sessionId.substring(0, 8)}</div><div className="text-sm">Session ID</div></div>
            </div>
            <div className="flex items-center gap-3">
              <label className="text-sm">Nhóm bốc:</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="px-3 py-2 rounded border bg-white/90 text-gray-900">
                <option value="">Ngẫu nhiên (tất cả)</option>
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
          </div>
        </header>

        <div className="flex flex-col lg:flex-row items-center justify-center gap-12 mb-8">
          <motion.div initial={{ opacity: 0, x: -100 }} animate={{ opacity: 1, x: 0 }} className="flex-shrink-0">
            <CardDisplay card={currentCard} isDrawing={isDrawing} />
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 100 }} animate={{ opacity: 1, x: 0 }} className="flex flex-col items-center gap-6">
            <DrawButton onDraw={handleDraw} isDrawing={isDrawing} disabled={!playerName.trim() && !showNameInput} />
            <div className="flex gap-4">
              <button onClick={() => setShowHistory(true)} className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"><span>📜</span>Lịch sử</button>
              <button onClick={() => { setCurrentCard(null); setDrawCount(0); }} className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center gap-2"><span>🔄</span>Reset</button>
            </div>
          </motion.div>
        </div>
      </div>

      <HistoryPanel sessionId={sessionId} isOpen={showHistory} onClose={() => setShowHistory(false)} />

      {/* Admin Panel */}
      <AdminPanel isOpen={showAdmin} onClose={() => setShowAdmin(false)} />

      <motion.footer initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="relative z-10 text-center py-6 text-purple-300 text-sm">
        <p>© 2024 Card Drawing App - Made with ❤️</p>
        <p className="mt-2">Phiên bản v1.0 - Hỗ trợ nhiều người chơi cùng lúc</p>
      </motion.footer>
    </div>
  );
}

export default Home;
