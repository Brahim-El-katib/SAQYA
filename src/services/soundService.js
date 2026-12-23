// ==========================================================================
// SAQYA — Natural Acoustic Water Droplet Sound Synthesis Engine
// Pure Web Audio API physical modeling of 2 serene, gentle, organic water drops
// No harsh frequencies, no electronic beeps — warm, quiet, relaxing oasis drops.
// ==========================================================================

let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Synthesizes a single organic, gentle water droplet.
 * Uses a warm sinusoidal fundamental with a soft upward Minnaert bubble sweep
 * filtered through a warm low-pass acoustic resonance.
 */
function createSingleDrop(ctx, masterGain, startTime, { pitch = 360, peakPitch = 520, volume = 0.18, duration = 0.20 } = {}) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = 'sine';

  // Smooth Minnaert bubble cavity pitch contour (warm, soft sweep)
  osc.frequency.setValueAtTime(pitch, startTime);
  osc.frequency.exponentialRampToValueAtTime(peakPitch, startTime + 0.042);
  osc.frequency.exponentialRampToValueAtTime(pitch * 1.15, startTime + 0.11);

  // Warm low-pass acoustic filter to eliminate any sharp or piercing frequencies
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(950, startTime);
  filter.Q.setValueAtTime(1.8, startTime);

  // Soft envelope: linear attack (prevents clicks) -> natural exponential decay
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.05);
}

/**
 * Plays two peaceful, gentle water droplets ("2 9otrat delma hadyin")
 * Soft, organic, relaxing sound for the SAQYA logo appearance.
 */
export function playDoubleWaterDropSound(options = {}) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const overallVolume = options.volume !== undefined ? options.volume : 0.22;

    // Master gain for controlled soft listening experience
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(overallVolume, now);
    masterGain.connect(ctx.destination);

    // Drop 1: Deep, warm gentle drop (t = 0)
    createSingleDrop(ctx, masterGain, now, {
      pitch: options.drop1Pitch || 340,
      peakPitch: options.drop1Peak || 490,
      volume: 0.20,
      duration: 0.18,
    });

    // Drop 2: Delicate, tranquil second drop (t = +145ms)
    createSingleDrop(ctx, masterGain, now + 0.145, {
      pitch: options.drop2Pitch || 430,
      peakPitch: options.drop2Peak || 610,
      volume: 0.15,
      duration: 0.22,
    });

    // Subtle, quiet ambient oasis reverb tail
    const delay = ctx.createDelay();
    delay.delayTime.setValueAtTime(0.06, now);

    const delayGain = ctx.createGain();
    delayGain.gain.setValueAtTime(0.16, now);

    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.setValueAtTime(750, now);

    masterGain.connect(delay);
    delay.connect(delayFilter);
    delayFilter.connect(delayGain);
    delayGain.connect(ctx.destination);

    // Clean up master after sound finishes
    setTimeout(() => {
      try {
        masterGain.disconnect();
        delay.disconnect();
        delayGain.disconnect();
      } catch (e) {}
    }, 800);
  } catch (err) {
    console.debug('SAQYA audio cue skipped:', err);
  }
}

// Keep alias so existing references work smoothly
export const playWaterDropSound = playDoubleWaterDropSound;

export default playDoubleWaterDropSound;
