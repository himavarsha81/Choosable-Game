/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Gamepad2, 
  Music as MusicIcon, 
  Trophy, 
  Settings, 
  Cpu, 
  Activity,
  Terminal,
  ChevronRight,
  Play
} from 'lucide-react';

import { SnakeGame } from './components/games/SnakeGame';
import { MemoryGame } from './components/games/MemoryGame';
import { TargetTapGame } from './components/games/TargetTapGame';
import { MusicPlayer } from './components/MusicPlayer';
import { GameType, ScoreEntry } from './types';
import { soundService } from './services/soundService';

export default function App() {
  const [activeGame, setActiveGame] = useState<GameType | null>(null);
  const [leaderboard, setLeaderboard] = useState<ScoreEntry[]>([]);
  const [showWelcome, setShowWelcome] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('neon_arcade_leaderboard');
    if (saved) setLeaderboard(JSON.parse(saved));
  }, []);

  const handleGameOver = (score: number) => {
    if (!activeGame) return;
    
    const newEntry: ScoreEntry = {
      game: activeGame,
      score,
      date: new Date().toLocaleDateString(),
    };

    const updated = [...leaderboard, newEntry]
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
    
    setLeaderboard(updated);
    localStorage.setItem('neon_arcade_leaderboard', JSON.stringify(updated));
  };

  const renderGame = () => {
    switch (activeGame) {
      case 'SNAKE': return <SnakeGame onGameOver={handleGameOver} />;
      case 'MEMORY': return <MemoryGame onGameOver={handleGameOver} />;
      case 'TARGET': return <TargetTapGame onGameOver={handleGameOver} />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex flex-col relative overflow-hidden font-mono text-white">
      <div className="scanline" />
      <div className="crt-overlay" />
      
      <AnimatePresence mode="wait">
        {showWelcome ? (
          <motion.div 
            key="welcome"
            initial={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 1.1, filter: 'blur(20px)', y: -50 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="flex-1 flex flex-col items-center justify-center z-10 text-center px-4 min-h-screen"
          >
            <motion.div 
              animate={{ y: [0, -5, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="mb-2 text-cyan-400 font-pixel text-[10px] tracking-[0.2em]"
            >
              INITIALIZING_CORE_SYSTEMS...
            </motion.div>
            <h1 className="font-pixel text-4xl mb-6 neon-text glitch" data-text="NEON:ARCADE">NEON:ARCADE</h1>
            <p className="text-gray-500 text-xs max-w-sm mx-auto mb-10 leading-relaxed uppercase tracking-tighter">
              Terminal interface for juvenile operative training. 
              Access authorized for level 1 glitch-seekers.
            </p>

            <div className="flex flex-col gap-4 max-w-xs mx-auto">
              <button 
                onClick={() => {
                  soundService.playClick();
                  setShowWelcome(false);
                }}
                className="group relative px-8 py-4 bg-transparent neon-border overflow-hidden transition-all hover:bg-cyan-400/10"
              >
                <div className="relative z-10 flex items-center justify-center gap-3 font-pixel text-sm">
                  <Play className="w-4 h-4 fill-cyan-400 text-cyan-400" />
                  INITIATE_SESSION
                </div>
                <motion.div 
                  className="absolute inset-0 bg-cyan-400/20 translate-x-[-100%]"
                  whileHover={{ translateX: '0%' }}
                />
              </button>
              <div className="flex justify-between items-center px-2">
                <div className="text-[8px] text-gray-600 flex items-center gap-1 opacity-50 uppercase">
                  <Activity className="w-3 h-3" /> System Stable
                </div>
                <div className="text-[8px] text-gray-600 flex items-center gap-1 opacity-50 uppercase">
                  <Cpu className="w-3 h-3" /> v4.0.1_R
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="dashboard"
            initial={{ opacity: 0, filter: 'brightness(0.5) blur(10px)' }}
            animate={{ opacity: 1, filter: 'brightness(1) blur(0px)' }}
            exit={{ opacity: 0, filter: 'brightness(0.5) blur(10px)' }}
            transition={{ duration: 0.6 }}
            className="min-h-screen p-4 md:p-8 relative sm:overflow-x-hidden w-full flex-1"
          >
            {/* Header */}
            <header className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
              <div>
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-2 mb-1"
                >
                  <Terminal className="w-4 h-4 text-cyan-400" />
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest">User: Juvenile_Op_Alpha</span>
                </motion.div>
                <h1 className="font-pixel text-xl neon-text glitch" data-text="GLITCH_HUB">GLITCH_HUB</h1>
              </div>

              <div className="flex items-center gap-4 w-full md:w-auto overflow-x-auto no-scrollbar pb-2 md:pb-0">
                <div className="flex gap-2 flex-shrink-0">
                  {['SNAKE', 'MEMORY', 'TARGET'].map((game, i) => (
                    <motion.button 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      key={game}
                      onClick={() => {
                        setActiveGame(game as GameType);
                        soundService.playClick();
                      }}
                      className={`px-3 py-1 font-pixel text-[9px] border transition-all ${
                        activeGame === game 
                          ? 'bg-cyan-400/20 border-cyan-400 text-cyan-400 shadow-[0_0_10px_#00ffff]' 
                          : 'border-gray-800 text-gray-600 hover:border-gray-600'
                      }`}
                    >
                      {game}
                    </motion.button>
                  ))}
                </div>
                <button 
                  onClick={() => {
                    setActiveGame(null);
                    soundService.playClick();
                  }}
                  className="p-2 border border-gray-800 text-gray-600 hover:text-cyan-400 transition-colors flex-shrink-0"
                  title="Return to Dashboard"
                >
                  <Gamepad2 className="w-4 h-4" />
                </button>
              </div>
            </header>

            <main className="max-w-6xl mx-auto space-y-12">
              {/* Center: Game Window */}
              <div className="flex justify-center">
                <div className="relative neon-border aspect-square w-full max-w-2xl rounded-3xl bg-black/40 backdrop-blur-md overflow-hidden flex flex-col items-center justify-center p-1">
                  <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-magenta-500/5 pointer-events-none" />
                  
                  {activeGame ? (
                    <AnimatePresence mode="wait">
                      <motion.div 
                        key={activeGame}
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 1.05, y: -10 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 120 }}
                        className="w-full h-full flex items-center justify-center p-4 relative z-10"
                      >
                        {renderGame()}
                      </motion.div>
                    </AnimatePresence>
                  ) : (
                    <div className="text-center p-8 space-y-8 relative z-10">
                      <motion.div 
                        animate={{ 
                          scale: [1, 1.05, 1],
                          rotate: [0, 2, -2, 0]
                        }}
                        transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
                        className="w-24 h-24 bg-cyan-400/5 border border-cyan-400/20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(34,211,238,0.1)]"
                      >
                        <Gamepad2 className="w-12 h-12 text-cyan-400/40" />
                      </motion.div>
                      <div className="space-y-4">
                        <h3 className="font-pixel text-xl neon-text glitch" data-text="SYSTEM_READY">SYSTEM_READY</h3>
                        <p className="font-mono text-[10px] text-gray-500 uppercase max-w-xs mx-auto leading-relaxed tracking-widest opacity-60">
                          Tactical training modules initialized. Select core sequence to engage.
                        </p>
                      </div>
                      <div className="flex justify-center gap-6 mt-10">
                        {['SNAKE', 'MEMORY', 'TARGET'].map((g) => (
                          <motion.button
                            key={g}
                            whileHover={{ scale: 1.1, y: -8 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                              setActiveGame(g as GameType);
                              soundService.playClick();
                            }}
                            className="w-16 h-16 bg-black/60 border border-gray-800 rounded-lg flex flex-col items-center justify-center hover:border-cyan-400/50 hover:bg-cyan-400/5 group transition-all"
                          >
                            <span className="text-[10px] text-gray-600 group-hover:text-cyan-400 font-pixel mb-1">{g[0]}</span>
                            <div className="w-1 h-1 rounded-full bg-gray-800 group-hover:bg-cyan-400 animate-pulse" />
                          </motion.button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* High-tech corner accents */}
                  <div className="absolute top-6 left-6 w-8 h-8 border-t border-l border-cyan-400/30 rounded-tl-xl" />
                  <div className="absolute top-6 right-6 w-8 h-8 border-t border-r border-magenta-400/30 rounded-tr-xl" />
                  <div className="absolute bottom-6 left-6 w-8 h-8 border-b border-l border-magenta-400/30 rounded-bl-xl" />
                  <div className="absolute bottom-6 right-6 w-8 h-8 border-b border-r border-cyan-400/30 rounded-br-xl" />
                </div>
              </div>

              {/* Console Modules (The "Last Two Rows" - Reorganized for verticality) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:max-w-4xl lg:mx-auto">
                {/* Module 1: Music */}
                <motion.section 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="space-y-3"
                >
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-2 text-cyan-400/80">
                      <MusicIcon className="w-3.5 h-3.5" />
                      <h2 className="font-pixel text-[9px] uppercase tracking-tighter">Sonic_Engine</h2>
                    </div>
                    <div className="flex gap-1">
                      <div className="w-[2px] h-3 bg-cyan-900 animate-[bounce_1s_infinite]" />
                      <div className="w-[2px] h-3 bg-cyan-900 animate-[bounce_1.2s_infinite]" />
                      <div className="w-[2px] h-3 bg-cyan-900 animate-[bounce_0.8s_infinite]" />
                    </div>
                  </div>
                  <MusicPlayer />
                </motion.section>

                {/* Module 2: Leaderboard */}
                <motion.section 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="neon-border bg-black/40 p-4 rounded-xl"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2 text-magenta-400/80">
                      <Trophy className="w-3.5 h-3.5" />
                      <h2 className="font-pixel text-[9px] uppercase tracking-tighter">Ops_Ranking</h2>
                    </div>
                    <button 
                      onClick={() => {
                        setLeaderboard([]);
                        localStorage.removeItem('neon_arcade_leaderboard');
                        soundService.playMiss();
                      }}
                      className="text-[7px] text-gray-700 hover:text-magenta-800 transition-colors bg-magenta-500/5 px-1.5 py-0.5 rounded border border-magenta-500/10"
                    >
                      WIPE
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {leaderboard.length === 0 ? (
                      <div className="text-[9px] text-gray-700 uppercase text-center py-6 border border-dashed border-gray-900 rounded-lg">Buffer_Empty</div>
                    ) : (
                      leaderboard.slice(0, 5).map((entry, i) => (
                        <motion.div 
                          initial={{ opacity: 0, x: -5 }}
                          animate={{ opacity: 1, x: 0 }}
                          key={i} 
                          className="relative group overflow-hidden"
                        >
                          <div className="flex justify-between items-center text-[9px] border-b border-gray-900/50 pb-1.5 group-hover:border-cyan-400/30 transition-colors">
                            <div className="flex items-center gap-2">
                              <span className="text-gray-700 font-mono">0{i + 1}</span>
                              <span className="text-cyan-400/70 font-bold group-hover:text-cyan-400 transition-colors">{entry.game}</span>
                            </div>
                            <span className="text-magenta-400/70 font-pixel group-hover:text-magenta-400 transition-colors">{entry.score}</span>
                          </div>
                        </motion.div>
                      ))
                    )}
                  </div>
                </motion.section>

                {/* Module 3: Live Feed (Moved "Down") */}
                <motion.section 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="magenta-border bg-black/40 p-4 rounded-xl flex flex-col"
                >
                  <div className="flex items-center gap-2 mb-3 text-magenta-400/80">
                    <Activity className="w-3.5 h-3.5" />
                    <h2 className="font-pixel text-[9px] uppercase tracking-tighter">Matrix_Feed</h2>
                  </div>
                  <div className="font-mono text-[8px] space-y-2.5 opacity-60 flex-1 overflow-y-auto no-scrollbar max-h-[140px]">
                    <div className="flex items-start gap-2 text-gray-400">
                      <span className="text-magenta-500 font-bold">[OK]</span>
                      <span>Kernel sequence validated.</span>
                    </div>
                    <div className="flex items-start gap-2 text-gray-400">
                      <span className="text-magenta-500 font-bold">[OK]</span>
                      <span>Power_Cell: Stable at 104%</span>
                    </div>
                    {activeGame && (
                      <motion.div 
                        initial={{ opacity: 0, x: -5 }} animate={{ opacity: 1, x: 0 }}
                        className="flex items-start gap-2 text-cyan-400"
                      >
                        <span className="font-bold">[SYS]</span>
                        <span>{activeGame}_CORE attached.</span>
                      </motion.div>
                    )}
                    <div className="flex items-start gap-2 text-gray-600 italic">
                      <span className="font-bold">{" >> "}</span>
                      <span className="animate-pulse">Monitoring active...</span>
                    </div>
                  </div>
                </motion.section>

                {/* Module 4: Diagnostics (Moved "Down") */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="space-y-3"
                >
                   <div className="p-4 border border-gray-900 rounded-xl bg-black/20 backdrop-blur-sm">
                      <div className="text-[7px] text-gray-500 uppercase tracking-widest mb-4 flex justify-between items-center opacity-40">
                        <span>Terminal_Diag</span>
                        <div className="flex gap-0.5">
                          {[1,2,3].map(i => <div key={i} className="w-1 h-1 bg-green-500/50 rounded-full" />)}
                        </div>
                      </div>
                      <div className="space-y-4">
                        {[
                          { label: 'CPU_CORE', val: '42.5%', color: 'bg-cyan-400/50', width: '42%' },
                          { label: 'VM_OVERLAY', val: '12.4GB', color: 'bg-magenta-400/50', width: '68%' },
                          { label: 'GL_LATENCY', val: '4.2ms', color: 'bg-yellow-400/50', width: '15%' }
                        ].map((stat, i) => (
                          <div key={i}>
                            <div className="flex justify-between text-[7px] text-gray-600 mb-1 font-mono">
                              <span>{stat.label}</span>
                              <span>{stat.val}</span>
                            </div>
                            <div className="w-full h-[1px] bg-gray-900/50">
                              <motion.div 
                                animate={{ width: stat.width }}
                                transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse' }}
                                className={`h-full ${stat.color} shadow-[0_0_8px_rgba(0,0,0,0.5)]`} 
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                   </div>

                   <button 
                    onClick={() => {
                      setShowWelcome(true);
                      soundService.playGameOver();
                    }}
                    className="w-full py-2 bg-black/40 border border-gray-900/50 rounded-lg text-gray-700 font-pixel text-[7px] hover:text-magenta-400 hover:border-magenta-400/30 transition-all uppercase group"
                   >
                    Eject_Terminal <span className="opacity-0 group-hover:opacity-100 ml-1">⏏</span>
                   </button>
                </motion.div>
              </div>
            </main>

            {/* Decorative Footer */}
            <footer className="max-w-6xl mx-auto mt-20 pt-8 border-t border-gray-900 flex flex-col md:flex-row justify-between items-center gap-4 opacity-30 pointer-events-none">
              <div className="font-pixel text-[8px] text-center md:text-left">NEON:ARCADE // PROTOCOL_01_ARCADE_ENGINE</div>
              <div className="flex gap-4">
                <div className="w-3 h-3 bg-cyan-400" />
                <div className="w-3 h-3 bg-magenta-400" />
                <div className="w-3 h-3 bg-yellow-400" />
                <div className="w-3 h-3 bg-gray-800" />
              </div>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ambient background glitches */}
      <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-cyan-500/5 blur-[100px] animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-40 h-40 bg-magenta-500/5 blur-[100px] animate-pulse" />

      <style dangerouslySetInnerHTML={{ __html: `
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </div>
  );
}
