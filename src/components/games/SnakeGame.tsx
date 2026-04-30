import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'motion/react';
import { soundService } from '../../services/soundService';

interface Props {
  onGameOver: (score: number) => void;
}

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };

export const SnakeGame: React.FC<Props> = ({ onGameOver }) => {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isDead, setIsDead] = useState(false);
  const hasReportedScore = useRef(false);
  
  const gameLoopRef = useRef<number | null>(null);
  const lastUpdateRef = useRef(0);

  useEffect(() => {
    if (isDead && !hasReportedScore.current) {
      onGameOver(score);
      hasReportedScore.current = true;
    }
  }, [isDead, score, onGameOver]);

  const generateFood = useCallback(() => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // Check if food is on snake
      if (!snake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) break;
    }
    setFood(newFood);
  }, [snake]);

  const moveSnake = useCallback(() => {
    if (isPaused || isDead) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = {
        x: (head.x + direction.x + GRID_SIZE) % GRID_SIZE,
        y: (head.y + direction.y + GRID_SIZE) % GRID_SIZE,
      };

      // Check collision with self
      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setIsDead(true);
        soundService.playGameOver();
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check if ate food
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => s + 10);
        soundService.playScore();
        generateFood();
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, isPaused, isDead, score, onGameOver, generateFood]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': if (direction.y === 0) setDirection({ x: 0, y: -1 }); break;
        case 'ArrowDown': if (direction.y === 0) setDirection({ x: 0, y: 1 }); break;
        case 'ArrowLeft': if (direction.x === 0) setDirection({ x: -1, y: 0 }); break;
        case 'ArrowRight': if (direction.x === 0) setDirection({ x: 1, y: 0 }); break;
        case ' ': setIsPaused(p => !p); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  useEffect(() => {
    const loop = (time: number) => {
      if (time - lastUpdateRef.current > 150) {
        moveSnake();
        lastUpdateRef.current = time;
      }
      gameLoopRef.current = requestAnimationFrame(loop);
    };
    gameLoopRef.current = requestAnimationFrame(loop);
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [moveSnake]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setIsDead(false);
    setIsPaused(false);
    hasReportedScore.current = false;
    generateFood();
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex justify-between w-full px-4 mb-2">
        <div className="font-pixel text-xs neon-text">SCORE: {score}</div>
        <div className="font-pixel text-xs magenta-text">{isPaused ? 'PAUSED' : 'SNAKE.EXE'}</div>
      </div>
      
      <div 
        className="relative bg-black neon-border overflow-hidden" 
        style={{ width: '320px', height: '320px', position: 'relative' }}
      >
        {/* Snake Body */}
        {snake.map((segment, i) => (
          <motion.div
            key={i}
            initial={false}
            animate={{ x: segment.x * 16, y: segment.y * 16 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className={`absolute w-3.5 h-3.5 rounded-sm ${i === 0 ? 'bg-cyan-400' : 'bg-cyan-600/60'}`}
            style={{ 
              boxShadow: i === 0 ? '0 0 10px #00ffff' : 'none',
              marginLeft: '2px',
              marginTop: '2px',
              position: 'absolute'
            }}
          />
        ))}

        {/* Food */}
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 1 }}
          className="absolute w-3.5 h-3.5 bg-magenta-400 rounded-full"
          style={{ 
            x: food.x * 16, 
            y: food.y * 16, 
            boxShadow: '0 0 10px #ff00ff',
            marginLeft: '2px',
            marginTop: '2px',
            position: 'absolute'
          }}
        />

        {/* Overlay for Game Over */}
        {isDead && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-10">
            <h2 className="font-pixel text-xl magenta-text mb-4 glitch" data-text="GAME OVER">GAME OVER</h2>
            <button 
              onClick={resetGame}
              className="px-6 py-2 neon-border font-pixel text-xs hover:bg-cyan-400/20 transition-all"
            >
              REBOOT_SYSTEM
            </button>
          </div>
        )}
      </div>

      <div className="flex gap-4 mt-2">
        <button 
          onClick={() => setIsPaused(p => !p)}
          className="px-4 py-1 text-[10px] font-pixel magenta-border hover:bg-magenta-400/20"
        >
          {isPaused ? 'RESUME' : 'PAUSE'}
        </button>
        <button 
          onClick={resetGame}
          className="px-4 py-1 text-[10px] font-pixel neon-border hover:bg-cyan-400/20"
        >
          RESTART
        </button>
      </div>

      <div className="text-[10px] text-gray-500 font-mono mt-2">
        [ ARROWS ] TO MOVE | [ SPACE ] TO PAUSE
      </div>
    </div>
  );
};
