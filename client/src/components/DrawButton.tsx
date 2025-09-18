import React from 'react';
import { motion } from 'framer-motion';

interface DrawButtonProps {
  onDraw: () => void;
  isDrawing: boolean;
  disabled?: boolean;
}

const DrawButton: React.FC<DrawButtonProps> = ({ onDraw, isDrawing, disabled = false }) => {
  return (
    <motion.button
      onClick={onDraw}
      disabled={disabled || isDrawing}
      whileHover={{ 
        scale: disabled ? 1 : 1.05,
        boxShadow: disabled ? "0 4px 6px -1px rgba(0, 0, 0, 0.1)" : "0 20px 25px -5px rgba(0, 0, 0, 0.1)"
      }}
      whileTap={{ scale: disabled ? 1 : 0.95 }}
      animate={isDrawing ? {
        scale: [1, 1.1, 1],
        rotate: [0, 5, -5, 0]
      } : {}}
      transition={{
        duration: 0.5,
        repeat: isDrawing ? Infinity : 0
      }}
      className={`
        relative px-8 py-4 rounded-full font-bold text-lg text-white
        ${disabled 
          ? 'bg-gray-400 cursor-not-allowed' 
          : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700'
        }
        shadow-lg transform transition-all duration-200
      `}
    >
      {/* Background Animation */}
      <motion.div
        animate={isDrawing ? {
          scale: [1, 1.2, 1],
          opacity: [0.5, 0.8, 0.5]
        } : {}}
        transition={{
          duration: 1,
          repeat: isDrawing ? Infinity : 0
        }}
        className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full opacity-0"
      />
      
      {/* Button Content */}
      <div className="relative z-10 flex items-center justify-center">
        {isDrawing ? (
          <>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="mr-3"
            >
              🎲
            </motion.div>
            <span>Đang bốc...</span>
          </>
        ) : (
          <>
            <span className="mr-3">🎴</span>
            <span>Bốc Bài</span>
          </>
        )}
      </div>

      {/* Particle Effects */}
      {isDrawing && (
        <>
          <motion.div
            animate={{
              y: [-10, -50],
              x: [-20, 20],
              opacity: [1, 0]
            }}
            transition={{
              duration: 1,
              repeat: Infinity,
              delay: 0
            }}
            className="absolute top-0 left-1/4 w-2 h-2 bg-yellow-400 rounded-full"
          />
          <motion.div
            animate={{
              y: [-10, -40],
              x: [10, -10],
              opacity: [1, 0]
            }}
            transition={{
              duration: 1,
              repeat: Infinity,
              delay: 0.2
            }}
            className="absolute top-0 right-1/4 w-2 h-2 bg-orange-400 rounded-full"
          />
          <motion.div
            animate={{
              y: [-10, -60],
              x: [-10, 30],
              opacity: [1, 0]
            }}
            transition={{
              duration: 1,
              repeat: Infinity,
              delay: 0.4
            }}
            className="absolute top-0 left-1/2 w-2 h-2 bg-red-400 rounded-full"
          />
        </>
      )}
    </motion.button>
  );
};

export default DrawButton;
