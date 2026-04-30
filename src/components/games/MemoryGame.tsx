import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HelpCircle } from 'lucide-react';
import { soundService } from '../../services/soundService';

interface Props {
  onGameOver: (score: number) => void;
}

const EMOJIS = ['👾', '🤖', '🔋', '📡', '💾', '💿', '🕹️', '💻'];

interface Card {
  id: number;
  content: string;
  isFlipped: boolean;
  isMatched: boolean;
}

export const MemoryGame: React.FC<Props> = ({ onGameOver }) => {
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [score, setScore] = useState(0);
  const [isWon, setIsWon] = useState(false);
  const hasReportedScore = React.useRef(false);

  useEffect(() => {
    if (isWon && !hasReportedScore.current) {
      onGameOver(score);
      hasReportedScore.current = true;
    }
  }, [isWon, score, onGameOver]);

  useEffect(() => {
    initializeGame();
  }, []);

  const initializeGame = () => {
    const duplicatedEmojis = [...EMOJIS, ...EMOJIS];
    const shuffledCards = duplicatedEmojis
      .sort(() => Math.random() - 0.5)
      .map((emoji, index) => ({
        id: index,
        content: emoji,
        isFlipped: false,
        isMatched: false,
      }));
    setCards(shuffledCards);
    setFlippedIndices([]);
    setMoves(0);
    setScore(0);
    setIsWon(false);
    hasReportedScore.current = false;
  };

  const handleCardClick = (index: number) => {
    if (flippedIndices.length === 2 || cards[index].isFlipped || cards[index].isMatched) return;

    const newCards = [...cards];
    newCards[index].isFlipped = true;
    setCards(newCards);
    soundService.playClick();

    const newFlipped = [...flippedIndices, index];
    setFlippedIndices(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      const [first, second] = newFlipped;

      if (cards[first].content === cards[second].content) {
        setTimeout(() => {
          setCards(prev => {
            const next = [...prev];
            next[first].isMatched = true;
            next[second].isMatched = true;
            return next;
          });
          setScore(s => s + 100);
          soundService.playMatch();
          setFlippedIndices([]);
          
          // Check win condition
          setCards(prev => {
            if (prev.every(c => c.isMatched)) {
              setIsWon(true);
              soundService.playScore();
            }
            return prev;
          });
        }, 500);
      } else {
        setTimeout(() => {
          setCards(prev => {
            const next = [...prev];
            next[first].isFlipped = false;
            next[second].isFlipped = false;
            return next;
          });
          setFlippedIndices([]);
          setScore(s => Math.max(0, s - 10));
          soundService.playMiss();
        }, 1000);
      }
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex justify-between w-full px-4 mb-2">
        <div className="font-pixel text-xs neon-text">MOVES: {moves}</div>
        <div className="font-pixel text-xs magenta-text">SCORE: {score}</div>
      </div>

      <div className="grid grid-cols-4 gap-3 bg-black/50 p-4 neon-border">
        {cards.map((card, index) => (
          <motion.div
            key={card.id}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`w-14 h-14 cursor-pointer relative perspective-1000`}
            onClick={() => handleCardClick(index)}
          >
            <motion.div
              animate={{ rotateY: card.isFlipped || card.isMatched ? 180 : 0 }}
              transition={{ duration: 0.6, type: 'spring' }}
              className="w-full h-full relative"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Back of Card */}
              <div className="absolute inset-0 bg-black neon-border flex items-center justify-center backface-hidden">
                <HelpCircle className="w-6 h-6 text-cyan-400 opacity-50" />
              </div>
              {/* Front of Card */}
              <div 
                className="absolute inset-0 bg-black magenta-border flex items-center justify-center backface-hidden"
                style={{ transform: 'rotateY(180deg)' }}
              >
                <span className="text-2xl">{card.content}</span>
              </div>
            </motion.div>
          </motion.div>
        ))}
      </div>

      {isWon && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/90"
        >
          <div className="font-pixel text-2xl neon-text glitch mb-4" data-text="MATCH_COMPLETE">MATCH_COMPLETE</div>
          <div className="font-pixel text-lg magenta-text mb-8">FINAL SCORE: {score}</div>
          <button 
            onClick={initializeGame}
            className="px-8 py-3 neon-border font-pixel text-sm hover:bg-cyan-400/20"
          >
            SYS_RESET
          </button>
        </motion.div>
      )}

      <button 
        onClick={initializeGame}
        className="mt-4 px-6 py-2 magenta-border font-pixel text-[10px] hover:bg-magenta-400/20 transition-all"
      >
        RESTART_SCAN
      </button>

      <style dangerouslySetInnerHTML={{ __html: `
        .perspective-1000 { perspective: 1000px; }
        .backface-hidden { backface-visibility: hidden; }
      `}} />
    </div>
  );
};
