/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, Trophy, RefreshCw, Music, Terminal, Cpu, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Constants ---
const GRID_SIZE = 20;
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 120;

const TRACKS = [
  {
    id: 1,
    title: "NULL_POINTER_EXCEPTION",
    artist: "VOID_CORE",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    color: "bg-[#ff00ff]"
  },
  {
    id: 2,
    title: "KERNEL_PANIC_0x00",
    artist: "ROOT_ACCESS",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    color: "bg-[#00ffff]"
  },
  {
    id: 3,
    title: "BUFFER_OVERFLOW_V3",
    artist: "SYSTEM_FAILURE",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    color: "bg-white"
  }
];

export default function App() {
  // --- Game State ---
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);

  // --- Music State ---
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  // --- Game Logic ---
  const generateFood = useCallback(() => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const onSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!onSnake) break;
    }
    setFood(newFood);
  }, [snake]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    generateFood();
  };

  const moveSnake = useCallback(() => {
    if (gameOver || isPaused) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = {
        x: (head.x + direction.x + GRID_SIZE) % GRID_SIZE,
        y: (head.y + direction.y + GRID_SIZE) % GRID_SIZE,
      };

      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setGameOver(true);
        if (score > highScore) setHighScore(score);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => s + 10);
        generateFood();
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, gameOver, isPaused, score, highScore, generateFood]);

  useEffect(() => {
    const interval = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(interval);
  }, [moveSnake]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          if (direction.y === 0) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
          if (direction.y === 0) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
          if (direction.x === 0) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
          if (direction.x === 0) setDirection({ x: 1, y: 0 });
          break;
        case ' ':
          setIsPaused(prev => !prev);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [direction]);

  // --- Music Logic ---
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const nextTrack = () => setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
  const prevTrack = () => setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);

  return (
    <div className="min-h-screen bg-black text-[#00ffff] font-mono selection:bg-[#ff00ff]/30 overflow-hidden flex flex-col items-center justify-center p-4 relative">
      <div className="crt-overlay" />
      <div className="scanline" />

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        
        {/* Left Panel: Machine Interface */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-4 space-y-4"
        >
          <div className="border-2 border-[#00ffff] bg-black p-4 shadow-[4px_4px_0px_#ff00ff] relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-[#00ffff] opacity-20 animate-pulse" />
            
            <div className="flex items-center gap-2 mb-4 border-b border-[#00ffff]/30 pb-2">
              <Terminal className="w-4 h-4" />
              <h2 className="text-sm uppercase tracking-tighter glitch-text" data-text="AUDIO_PROCESSOR_V1">AUDIO_PROCESSOR_V1</h2>
            </div>

            <div className="space-y-4">
              {/* Glitchy Album Art */}
              <div className={`aspect-square border border-[#ff00ff] ${currentTrack.color} relative overflow-hidden group`}>
                <div className="absolute inset-0 bg-black/40 mix-blend-overlay" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Music className="w-12 h-12 text-black animate-[noise_0.2s_infinite]" />
                </div>
                {isPlaying && (
                  <div className="absolute inset-0 flex items-center justify-center opacity-20">
                    <div className="w-full h-full bg-[url('https://www.transparenttextures.com/patterns/asfalt-dark.png')] animate-[glitch_0.1s_infinite]" />
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <h3 className="text-lg font-bold text-[#ff00ff] truncate leading-none">{currentTrack.title}</h3>
                <p className="text-[#00ffff] text-xs opacity-70 tracking-widest">{currentTrack.artist}</p>
              </div>

              {/* Jarring Controls */}
              <div className="flex items-center justify-between border-t border-[#00ffff]/30 pt-4">
                <button onClick={prevTrack} className="hover:bg-[#00ffff] hover:text-black p-1 transition-colors">
                  <SkipBack className="w-5 h-5" />
                </button>
                <button 
                  onClick={togglePlay}
                  className="px-6 py-2 bg-[#ff00ff] text-black font-bold hover:bg-[#00ffff] transition-colors shadow-[2px_2px_0px_white]"
                >
                  {isPlaying ? "HALT" : "EXECUTE"}
                </button>
                <button onClick={nextTrack} className="hover:bg-[#00ffff] hover:text-black p-1 transition-colors">
                  <SkipForward className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <Volume2 className="w-3 h-3" />
                <div className="flex-1 h-2 bg-[#00ffff]/10 border border-[#00ffff]/30">
                  <div className="h-full bg-[#ff00ff] w-2/3 animate-pulse" />
                </div>
              </div>
            </div>
          </div>

          {/* System Status */}
          <div className="border-2 border-[#ff00ff] bg-black p-4 shadow-[4px_4px_0px_#00ffff] space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="flex items-center gap-1"><Cpu className="w-3 h-3" /> CORE_TEMP:</span>
              <span className="text-[#ff00ff]">42.0°C</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="flex items-center gap-1"><Zap className="w-3 h-3" /> POWER_LVL:</span>
              <span className="text-[#ff00ff]">CRITICAL</span>
            </div>
            <div className="pt-2 border-t border-[#ff00ff]/30 flex justify-between items-end">
              <div>
                <p className="text-[10px] opacity-50 uppercase">MAX_YIELD</p>
                <p className="text-2xl font-bold leading-none">{highScore}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] opacity-50 uppercase">CURR_YIELD</p>
                <p className="text-2xl font-bold text-[#ff00ff] leading-none">{score}</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Center Panel: Neural Link (Snake) */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="lg:col-span-8 flex flex-col items-center"
        >
          <div className="relative p-2 border-4 border-[#00ffff] bg-black shadow-[8px_8px_0px_#ff00ff]">
            <div className="absolute -top-6 left-0 text-[10px] tracking-[0.3em] text-[#00ffff]/50">NEURAL_INTERFACE_ACTIVE</div>
            
            <div className="bg-black relative">
              {/* Game Grid */}
              <div 
                className="grid gap-0 border border-[#00ffff]/20"
                style={{ 
                  gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
                  width: 'min(85vw, 540px)',
                  height: 'min(85vw, 540px)'
                }}
              >
                {[...Array(GRID_SIZE * GRID_SIZE)].map((_, i) => {
                  const x = i % GRID_SIZE;
                  const y = Math.floor(i / GRID_SIZE);
                  const isSnake = snake.some(s => s.x === x && s.y === y);
                  const isHead = snake[0].x === x && snake[0].y === y;
                  const isFood = food.x === x && food.y === y;

                  return (
                    <div 
                      key={i} 
                      className={`relative border-[0.5px] border-[#00ffff]/5 ${
                        isSnake ? 'z-10' : ''
                      }`}
                    >
                      {isSnake && (
                        <div 
                          className={`absolute inset-0 ${
                            isHead ? 'bg-[#ff00ff] shadow-[0_0_10px_#ff00ff]' : 'bg-[#00ffff]'
                          } ${isHead ? 'animate-[noise_0.1s_infinite]' : ''}`}
                        />
                      )}
                      {isFood && (
                        <div 
                          className="absolute inset-0 bg-white animate-pulse shadow-[0_0_15px_white]"
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Machine Feedback Overlays */}
              <AnimatePresence>
                {(gameOver || isPaused) && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-30 p-8 text-center"
                  >
                    {gameOver ? (
                      <>
                        <h2 className="text-5xl font-black mb-4 glitch-text" data-text="SYSTEM_CRASH">SYSTEM_CRASH</h2>
                        <p className="text-[#ff00ff] mb-8 tracking-[0.5em]">YIELD_COLLECTED: {score}</p>
                        <button 
                          onClick={resetGame}
                          className="px-10 py-4 border-2 border-[#00ffff] text-[#00ffff] font-bold hover:bg-[#00ffff] hover:text-black transition-all shadow-[4px_4px_0px_#ff00ff] active:translate-x-1 active:translate-y-1 active:shadow-none"
                        >
                          REBOOT_SYSTEM
                        </button>
                      </>
                    ) : (
                      <>
                        <h2 className="text-5xl font-black mb-4 text-white animate-pulse">STANDBY</h2>
                        <p className="text-[#00ffff]/50 mb-8 tracking-widest">AWAITING_INPUT_SIGNAL</p>
                        <button 
                          onClick={() => setIsPaused(false)}
                          className="px-10 py-4 bg-[#00ffff] text-black font-bold hover:bg-[#ff00ff] transition-all shadow-[4px_4px_0px_white]"
                        >
                          INITIALIZE
                        </button>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Data Logs */}
          <div className="mt-6 w-full flex justify-between text-[10px] text-[#00ffff]/40 uppercase tracking-widest">
            <div className="flex gap-4">
              <span>[X_POS: {snake[0].x}]</span>
              <span>[Y_POS: {snake[0].y}]</span>
            </div>
            <div className="flex gap-4">
              <span>[STATUS: {gameOver ? 'FAILED' : isPaused ? 'IDLE' : 'RUNNING'}]</span>
              <span>[VER: 0.9.4-BETA]</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Hidden Audio Element */}
      <audio 
        ref={audioRef}
        src={currentTrack.url}
        onEnded={nextTrack}
        loop={false}
      />
    </div>
  );
}
