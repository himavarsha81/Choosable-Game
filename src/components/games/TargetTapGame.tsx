import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Target, Zap } from 'lucide-react';
import { soundService } from '../../services/soundService';

interface Props {
  onGameOver: (score: number) => void;
}

interface Item {
  id: number;
  x: number;
  y: number;
  type: 'TARGET' | 'BOMB';
  createdAt: number;
}

export const TargetTapGame: React.FC<Props> = ({ onGameOver }) => {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [items, setItems] = useState<Item[]>([]);
  const [isGameOver, setIsGameOver] = useState(false);
  const hasReportedScore = useRef(false);
  const nextId = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isGameOver && !hasReportedScore.current) {
      onGameOver(score);
      hasReportedScore.current = true;
    }
  }, [isGameOver, score, onGameOver]);

  const spawnItem = () => {
    if (isGameOver) return;
    
    const type = Math.random() > 0.2 ? 'TARGET' : 'BOMB';
    const newItem: Item = {
      id: nextId.current++,
      x: Math.random() * 80 + 10, // 10% to 90%
      y: Math.random() * 80 + 10,
      type,
      createdAt: Date.now(),
    };

    setItems(prev => [...prev, newItem]);

    // Auto-remove item after 2 seconds
    setTimeout(() => {
      setItems(prev => prev.filter(i => i.id !== newItem.id));
    }, 1500);
  };

  useEffect(() => {
    const spawnInterval = setInterval(spawnItem, 800);
    
    timerRef.current = window.setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          setIsGameOver(true);
          soundService.playGameOver();
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => {
      clearInterval(spawnInterval);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isGameOver, score, onGameOver]);

  const handleTap = (item: Item, e: React.MouseEvent) => {
    e.stopPropagation();
    if (isGameOver) return;

    if (item.type === 'TARGET') {
      setScore(s => s + 50);
      soundService.playScore();
    } else {
      setScore(s => Math.max(0, s - 100));
      soundService.playMiss();
    }
    setItems(prev => prev.filter(i => i.id !== item.id));
  };

  const restart = () => {
    setScore(0);
    setTimeLeft(30);
    setItems([]);
    setIsGameOver(false);
    hasReportedScore.current = false;
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-md">
      <div className="flex justify-between w-full px-4 mb-2">
        <div className="font-pixel text-xs neon-text">TIME: {timeLeft}s</div>
        <div className="font-pixel text-xs magenta-text">SCORE: {score}</div>
      </div>

      <div 
        ref={containerRef}
        className="relative w-full aspect-square bg-black neon-border overflow-hidden cursor-crosshair"
      >
        <AnimatePresence>
          {items.map(item => (
            <motion.div
              key={item.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="absolute transform -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${item.x}%`, top: `${item.y}%`, zIndex: 10 }}
              onClick={(e) => handleTap(item, e)}
            >
              <div className={`p-2 rounded-full ${item.type === 'TARGET' ? 'bg-cyan-400/20 neon-border' : 'bg-magenta-400/20 magenta-border'}`}>
                {item.type === 'TARGET' ? (
                  <Target className="w-8 h-8 text-cyan-400" />
                ) : (
                  <Zap className="w-8 h-8 text-magenta-400" />
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isGameOver && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/80">
            <h2 className="font-pixel text-xl magenta-text mb-4 glitch" data-text="TIME EXPIRED">TIME EXPIRED</h2>
            <div className="font-pixel text-lg neon-text mb-8">FINAL SCORE: {score}</div>
            <button 
              onClick={restart}
              className="px-8 py-3 neon-border font-pixel text-sm hover:bg-cyan-400/20"
            >
              SYSTEM_BOOT
            </button>
          </div>
        )}
      </div>

      <div className="text-[10px] text-gray-500 font-mono mt-2 text-center uppercase">
        Tap blue targets for points.<br/>Avoid pink zaps!
      </div>
    </div>
  );
};
