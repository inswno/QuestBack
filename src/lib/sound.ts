let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!audioCtx) audioCtx = new AC();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq: number, duration: number, type: OscillatorType, gainVal: number, delay = 0): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSound(kind: 'pop' | 'submit' | 'upvote' | 'levelup' | 'badge', muted: boolean): void {
  if (muted) return;
  if (kind === 'pop') {
    playTone(520, 0.08, 'triangle', 0.06);
  } else if (kind === 'upvote') {
    playTone(440, 0.08, 'sine', 0.06);
    playTone(660, 0.12, 'sine', 0.06, 0.06);
  } else if (kind === 'submit') {
    playTone(392, 0.1, 'triangle', 0.07);
    playTone(523, 0.12, 'triangle', 0.07, 0.07);
    playTone(659, 0.16, 'triangle', 0.06, 0.14);
  } else if (kind === 'badge') {
    playTone(523, 0.12, 'triangle', 0.08);
    playTone(659, 0.12, 'triangle', 0.08, 0.09);
    playTone(784, 0.24, 'triangle', 0.09, 0.18);
  } else if (kind === 'levelup') {
    playTone(440, 0.1, 'triangle', 0.08);
    playTone(554, 0.1, 'triangle', 0.08, 0.08);
    playTone(659, 0.1, 'triangle', 0.08, 0.16);
    playTone(880, 0.3, 'triangle', 0.1, 0.24);
  }
}
