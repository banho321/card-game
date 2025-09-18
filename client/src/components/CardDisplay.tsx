import React from 'react';
import { motion } from 'framer-motion';
import { Card } from '../types';

interface CardDisplayProps {
  card: Card | null;
  isDrawing: boolean;
}

const CardDisplay: React.FC<CardDisplayProps> = ({ card, isDrawing }) => {
  const getRarityColor = (rarity: string) => {
    const r = rarity.toLowerCase();
    if (r === 'hiếm' || r === 'rare') return 'from-purple-500 to-pink-500';
    if (r === 'huyền thoại' || r === 'legendary') return 'from-yellow-400 to-orange-500';
    if (r === 'sử thi' || r === 'epic') return 'from-orange-500 to-red-500';
    return 'from-blue-500 to-cyan-500';
  };

  const getCategoryColor = (category: string) => {
    const c = category.toLowerCase();
    if (c.includes('bạn')) return 'text-pink-700';
    if (c.includes('tình')) return 'text-rose-700';
    if (c.includes('đồng')) return 'text-emerald-700';
    if (c.includes('gia')) return 'text-orange-700';
    if (c.includes('sức')) return 'text-teal-700';
    if (c.includes('tài')) return 'text-amber-700';
    if (c.includes('sự')) return 'text-indigo-700';
    if (c.includes('tinh')) return 'text-violet-700';
    if (c.includes('may')) return 'text-yellow-700';
    return 'text-gray-700';
  };

  if (!card) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-[250px] h-[350px] bg-gradient-to-br from-gray-200 to-gray-300 rounded-xl shadow-lg border-2 border-dashed border-gray-400 flex items-center justify-center"
      >
        <div className="text-center text-gray-500">
          <div className="text-6xl mb-4">🃏</div>
          <p className="text-lg font-medium">Chưa có lá bài nào</p>
          <p className="text-sm">Nhấn nút bốc bài để bắt đầu</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, rotateY: -180 }}
      animate={{ 
        opacity: 1, 
        scale: 1, 
        rotateY: 0,
        transition: { 
          duration: 0.8,
          type: "spring",
          stiffness: 100
        }
      }}
      whileHover={{ 
        scale: 1.05,
        rotateY: 5,
        transition: { duration: 0.2 }
      }}
      className="w-[250px] h-[350px] bg-white rounded-xl shadow-2xl border-4 border-gray-200 overflow-hidden relative"
    >
      {/* Card Header */}
      <div className={`h-16 bg-gradient-to-r ${getRarityColor(card.rarity)} flex items-center justify-center`}>
        <h2 className="text-white font-bold text-xl">{card.name}</h2>
      </div>

      {/* Card Content */}
      <div className="p-4 flex flex-col h-full">
        {/* Category Badge */}
        <div className="mb-4">
          <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium bg-gray-100 ${getCategoryColor(card.category)}`}>
            {card.category}
          </span>
          <span className="ml-2 inline-block px-3 py-1 rounded-full text-sm font-medium bg-gradient-to-r from-yellow-400 to-orange-500 text-white">
            {card.rarity}
          </span>
        </div>

        {/* Card Image */}
        <div className="flex-1 flex items-center justify-center mb-3">
          <motion.div
            animate={isDrawing ? { rotate: [0, 3, 0], scale: [1, 1.03, 1] } : {}}
            transition={{ duration: 1.2, repeat: isDrawing ? Infinity : 0 }}
            className="w-full h-full flex items-center justify-center"
          >
            {card.image_url ? (
              <img src={card.image_url} alt={card.name} className="max-w-full max-h-[180px] object-cover rounded-md shadow" />
            ) : (
              <div className="text-6xl">🍻</div>
            )}
          </motion.div>
        </div>

        {/* Description */}
        <div className="text-center">
          <p className="text-gray-700 text-sm leading-relaxed">
            {card.description}
          </p>
        </div>

        {/* Card ID */}
        <div className="absolute bottom-2 right-2 text-xs text-gray-400">
          #{card.id}
        </div>
      </div>

      {/* Shine Effect */}
      <motion.div
        animate={{
          x: [-100, 400],
          opacity: [0, 0.3, 0]
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          repeatDelay: 3
        }}
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent transform -skew-x-12"
      />
    </motion.div>
  );
};

export default CardDisplay;
