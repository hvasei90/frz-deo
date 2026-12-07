/**
 * Web Audio API synthesizer for responsive, lightweight, zero-latency gaming feedback
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export const soundFx = {
  tap: () => {
    const ctx = getAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.05);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.05);
  },

  correct: () => {
    const ctx = getAudioContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + index * 0.08);
      gain.gain.setValueAtTime(0, ctx.currentTime + index * 0.08);
      gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + index * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + index * 0.08 + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + index * 0.08);
      osc.stop(ctx.currentTime + index * 0.08 + 0.25);
    });
  },

  wrong: () => {
    const ctx = getAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(110, ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  },

  move: () => {
    const ctx = getAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, ctx.currentTime);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.08);
  },

  win: () => {
    const ctx = getAudioContext();
    if (!ctx) return;
    const melody = [
      { f: 392, d: 0.15 },
      { f: 523.25, d: 0.15 },
      { f: 659.25, d: 0.15 },
      { f: 783.99, d: 0.35 },
      { f: 659.25, d: 0.15 },
      { f: 783.99, d: 0.5 },
    ];
    let time = ctx.currentTime;
    melody.forEach((note) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(note.f, time);
      gain.gain.setValueAtTime(0.14, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + note.d);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(time);
      osc.stop(time + note.d);
      time += note.d * 0.9;
    });
  },

  tick: () => {
    const ctx = getAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    gain.gain.setValueAtTime(0.03, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.03);
  },
};

// Specialized sound sampler for Stage 1 (Guess Song audio playback)
let currentPreviewOsc: OscillatorNode | null = null;
let currentPreviewGain: GainNode | null = null;
let previewInterval: ReturnType<typeof setInterval> | null = null;

export function stopSongPreview(): void {
  if (currentPreviewOsc) {
    try {
      currentPreviewOsc.stop();
      currentPreviewOsc.disconnect();
    } catch {
      // ignore
    }
    currentPreviewOsc = null;
  }
  if (previewInterval) {
    clearInterval(previewInterval);
    previewInterval = null;
  }
}

export function playSongSample(sampleType: 'reverse' | 'instrumental' | 'acapella' | 'slowmo' | 'speedup' | 'intermittent'): void {
  stopSongPreview();
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  currentPreviewOsc = osc;
  currentPreviewGain = gain;

  osc.connect(gain);
  gain.connect(ctx.destination);

  const startTime = ctx.currentTime;

  if (sampleType === 'reverse') {
    // Reverse envelope: swells from quiet to sharp cutoff
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(320, startTime);
    osc.frequency.exponentialRampToValueAtTime(580, startTime + 2.5);
    gain.gain.setValueAtTime(0.01, startTime);
    gain.gain.linearRampToValueAtTime(0.2, startTime + 2.4);
    gain.gain.setValueAtTime(0, startTime + 2.5);
    osc.start(startTime);
    osc.stop(startTime + 2.6);
  } else if (sampleType === 'instrumental') {
    // Sweet piano-like chord melody
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(440, startTime);
    gain.gain.setValueAtTime(0.15, startTime);
    gain.gain.exponentialRampToValueAtTime(0.01, startTime + 3.0);
    osc.start(startTime);
    osc.stop(startTime + 3.1);
  } else if (sampleType === 'acapella') {
    // Vocal-like sine wave with vibrato
    osc.type = 'sine';
    osc.frequency.setValueAtTime(330, startTime);
    gain.gain.setValueAtTime(0.14, startTime);
    gain.gain.linearRampToValueAtTime(0.05, startTime + 3.0);
    osc.start(startTime);
    osc.stop(startTime + 3.1);
  } else if (sampleType === 'slowmo') {
    // Deep pitched down sound
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, startTime);
    gain.gain.setValueAtTime(0.12, startTime);
    gain.gain.linearRampToValueAtTime(0.02, startTime + 3.5);
    osc.start(startTime);
    osc.stop(startTime + 3.6);
  } else if (sampleType === 'speedup') {
    // High pitch chipmunk speed
    osc.type = 'square';
    osc.frequency.setValueAtTime(880, startTime);
    osc.frequency.exponentialRampToValueAtTime(1100, startTime + 2.0);
    gain.gain.setValueAtTime(0.08, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 2.2);
    osc.start(startTime);
    osc.stop(startTime + 2.3);
  } else if (sampleType === 'intermittent') {
    // 3 sec on, 3 sec off pattern
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(392, startTime);
    gain.gain.setValueAtTime(0.12, startTime);
    osc.start(startTime);
    osc.stop(startTime + 8);

    let isMuted = false;
    let cycles = 0;
    previewInterval = setInterval(() => {
      cycles++;
      if (cycles > 4) {
        stopSongPreview();
        return;
      }
      isMuted = !isMuted;
      if (currentPreviewGain && ctx) {
        currentPreviewGain.gain.setValueAtTime(isMuted ? 0 : 0.12, ctx.currentTime);
      }
    }, 1500);
  }
}
