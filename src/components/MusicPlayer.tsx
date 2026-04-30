import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Play, Pause, SkipForward, SkipBack, Volume2, Music } from 'lucide-react';
import { Track } from '../types';

const MOCK_TRACKS: Track[] = [
  { id: '1', title: 'NEON_LULLABY.WAV', artist: 'CHILL_CYBER', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3' },
  { id: '2', title: 'PIXEL_CLOUDS.SYS', artist: 'ZEN_GLITCH', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-15.mp3' },
  { id: '3', title: 'EVENING_GRID.EXE', artist: 'LOFI_LOGIC', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-16.mp3' },
];

export const MusicPlayer: React.FC = () => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const track = MOCK_TRACKS[currentIdx];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(() => setIsPlaying(false));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentIdx]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(p || 0);
    }
  };

  const nextTrack = () => {
    setCurrentIdx((prev) => (prev + 1) % MOCK_TRACKS.length);
    setProgress(0);
  };

  const prevTrack = () => {
    setCurrentIdx((prev) => (prev - 1 + MOCK_TRACKS.length) % MOCK_TRACKS.length);
    setProgress(0);
  };

  return (
    <div className="w-full bg-black/40 backdrop-blur-md neon-border p-4 rounded-xl">
      <audio 
        ref={audioRef} 
        src={track.url} 
        onTimeUpdate={handleTimeUpdate}
        onEnded={nextTrack}
      />
      
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-black magenta-border flex items-center justify-center overflow-hidden relative">
          <Music className={`w-6 h-6 text-magenta-400 ${isPlaying ? 'animate-pulse' : ''}`} />
          {isPlaying && (
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
              className="absolute inset-0 border-2 border-dashed border-cyan-400/30 rounded-full scale-150"
            />
          )}
        </div>

        <div className="flex-1 overflow-hidden">
          <div className="font-pixel text-[10px] text-cyan-400 truncate mb-1 glitch" data-text={track.title}>{track.title}</div>
          <div className="font-mono text-[8px] text-gray-400 uppercase tracking-widest">{track.artist}</div>
          
          <div className="w-full h-1 bg-gray-800 mt-2 relative overflow-hidden">
            <motion.div 
              className="absolute top-0 left-0 h-full bg-cyan-400"
              style={{ width: `${progress}%`, boxShadow: '0 0 10px #00ffff' }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={prevTrack} className="p-2 hover:text-cyan-400 transition-colors">
            <SkipBack className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-2 w-10 h-10 bg-cyan-400/10 neon-border rounded-full flex items-center justify-center hover:bg-cyan-400/20 transition-all"
          >
            {isPlaying ? <Pause className="w-4 h-4 text-cyan-400" /> : <Play className="w-4 h-4 text-cyan-400 translate-x-0.5" />}
          </button>
          <button onClick={nextTrack} className="p-2 hover:text-cyan-400 transition-colors">
            <SkipForward className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3 mt-4 px-2">
        <Volume2 className="w-3 h-3 text-gray-500" />
        <input 
          type="range" 
          min="0" 
          max="1" 
          step="0.01" 
          value={volume} 
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          className="flex-1 h-1 bg-gray-800 appearance-none cursor-pointer accent-cyan-400"
          style={{ height: '2px' }}
        />
      </div>
    </div>
  );
};
