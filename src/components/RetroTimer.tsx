import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { playSound } from '../lib/sound';

interface RetroTimerProps {
  muted: boolean;
  onFinish?: () => void;
}

const PRESETS = [3, 5, 10];

export function RetroTimer({ muted, onFinish }: RetroTimerProps) {
  const [minutes, setMinutes] = useState(5);
  const [secondsLeft, setSecondsLeft] = useState(5 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          playSound('badge', muted);
          onFinish?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, muted, onFinish]);

  const applyPreset = (min: number) => {
    setRunning(false);
    setMinutes(min);
    setSecondsLeft(min * 60);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const low = secondsLeft > 0 && secondsLeft <= 30;

  return (
    <div className="flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0f1722] border border-[#2a3a50]">
      <Timer className={`w-3.5 h-3.5 shrink-0 ${low ? 'text-rose-400' : 'text-amber-400'}`} />
      <span
        className={`font-mono text-xs font-semibold tabular-nums min-w-[42px] ${
          secondsLeft === 0 ? 'text-emerald-400' : low ? 'text-rose-300' : 'text-white'
        }`}
      >
        {mm}:{ss}
      </span>
      <div className="flex items-center gap-1 border-l border-[#2a3a50] pl-2">
        {PRESETS.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => applyPreset(m)}
            className={`px-1.5 py-0.5 rounded text-[11px] font-mono cursor-pointer transition-colors ${
              minutes === m && !running
                ? 'bg-[#1f2d3f] text-amber-300'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {m}m
          </button>
        ))}
      </div>
      <div className="flex items-center gap-1 border-l border-[#2a3a50] pl-2">
        <button
          type="button"
          onClick={() => {
            if (secondsLeft === 0) setSecondsLeft(minutes * 60);
            setRunning((r) => !r);
          }}
          aria-label={running ? 'Jeda timer' : 'Mulai timer'}
          className="p-1 rounded text-amber-300 hover:bg-[#1f2d3f] cursor-pointer"
        >
          {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
        </button>
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setSecondsLeft(minutes * 60);
          }}
          aria-label="Reset timer"
          className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#1f2d3f] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
