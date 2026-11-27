// Synthesised sound: no audio files. A gobble, a corn pop, a thud, a level
// fanfare and the escape jingle, all from one WebAudio oscillator chain.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  return {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    unlock() {
      ensure();
    },
    jump() {
      tone(320, 0.16, 'sine', 0.16, 0, 620);
    },
    doubleJump() {
      tone(420, 0.14, 'sine', 0.14, 0, 760);
    },
    corn() {
      tone(880, 0.07, 'triangle', 0.14);
      tone(1320, 0.09, 'triangle', 0.12, 0.05);
    },
    golden() {
      tone(880, 0.08, 'triangle', 0.16);
      tone(1108, 0.08, 'triangle', 0.16, 0.06);
      tone(1318, 0.14, 'triangle', 0.16, 0.12);
    },
    hit() {
      tone(140, 0.25, 'sawtooth', 0.2, 0, 60);
      tone(90, 0.3, 'square', 0.12, 0.02, 50);
    },
    pie() {
      tone(523, 0.12, 'sine', 0.15);
      tone(659, 0.12, 'sine', 0.15, 0.1);
      tone(784, 0.2, 'sine', 0.15, 0.2);
    },
    shieldPickup() {
      tone(1046, 0.1, 'triangle', 0.16);
      tone(1568, 0.16, 'triangle', 0.16, 0.07);
    },
    shield() {
      // The feather shatters: a bright chime, no thud.
      tone(1568, 0.12, 'triangle', 0.16, 0, 900);
      tone(2093, 0.18, 'triangle', 0.14, 0.06);
    },
    level() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.14, 'triangle', 0.16, i * 0.09));
    },
    gobble() {
      // Three quick low blips: the farmer's "gotcha" laugh.
      [220, 180, 150].forEach((f, i) => tone(f, 0.12, 'square', 0.12, i * 0.13, f * 0.7));
    },
    escape() {
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.22, 'triangle', 0.18, i * 0.11));
    },
  };
}
