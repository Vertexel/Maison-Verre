import * as Tone from 'tone';

/**
 * Restaurant-grade procedural kitchen audio engine built with Tone.js.
 * Synthesizes crisp knife chops, sizzling sauté pans, bubbling fryers,
 * convection oven timer dings, classic brass service pass bells, ceramic
 * plating clinks, footsteps, and warm ambient dining room presence.
 */
export class KitchenAudioEngine {
  private initialized = false;
  private muted = false;
  private masterGain: Tone.Gain | null = null;
  private sizzleNoise: Tone.Noise | null = null;
  private sizzleGain: Tone.Gain | null = null;
  private fryerNoise: Tone.Noise | null = null;
  private fryerGain: Tone.Gain | null = null;
  private roomNoise: Tone.Noise | null = null;
  private roomGain: Tone.Gain | null = null;
  private bellSynth: Tone.MetalSynth | null = null;
  private chimeSynth: Tone.PolySynth | null = null;
  private chopSynth: Tone.MembraneSynth | null = null;
  private plateSynth: Tone.Synth | null = null;
  private stepSynth: Tone.MembraneSynth | null = null;
  private lastStepTime = 0;

  public async unlock(): Promise<void> {
    if (this.initialized) {
      if (Tone.getContext().state !== 'running') {
        await Tone.start().catch(() => {});
      }
      return;
    }

    try {
      await Tone.start();
      this.masterGain = new Tone.Gain(this.muted ? 0 : 0.72).toDestination();

      // Subtle warm dining room + kitchen ventilation hum
      this.roomNoise = new Tone.Noise('brown');
      const roomFilter = new Tone.Filter(240, 'lowpass');
      this.roomGain = new Tone.Gain(0.035);
      this.roomNoise.connect(roomFilter);
      roomFilter.connect(this.roomGain);
      this.roomGain.connect(this.masterGain);
      this.roomNoise.start();

      // Hot sauté pan sizzling loop
      this.sizzleNoise = new Tone.Noise('pink');
      const sizzleFilter = new Tone.Filter(3600, 'bandpass');
      sizzleFilter.Q.value = 0.85;
      const sizzleLfo = new Tone.LFO(6.5, 2400, 4800).start();
      sizzleLfo.connect(sizzleFilter.frequency);
      this.sizzleGain = new Tone.Gain(0.0);
      this.sizzleNoise.connect(sizzleFilter);
      sizzleFilter.connect(this.sizzleGain);
      this.sizzleGain.connect(this.masterGain);
      this.sizzleNoise.start();

      // Deep fryer bubbling oil loop
      this.fryerNoise = new Tone.Noise('white');
      const fryerFilter = new Tone.Filter(950, 'bandpass');
      fryerFilter.Q.value = 1.8;
      const fryerLfo = new Tone.LFO(9.5, 580, 1500).start();
      fryerLfo.connect(fryerFilter.frequency);
      this.fryerGain = new Tone.Gain(0.0);
      this.fryerNoise.connect(fryerFilter);
      fryerFilter.connect(this.fryerGain);
      this.fryerGain.connect(this.masterGain);
      this.fryerNoise.start();

      // Brass service pass bell ("Order up!")
      this.bellSynth = new Tone.MetalSynth({
        envelope: { attack: 0.002, decay: 0.9, release: 0.5 },
        harmonicity: 5.1,
        modulationIndex: 18,
        resonance: 3400,
        octaves: 1.5,
      });
      this.bellSynth.volume.value = -10;
      this.bellSynth.connect(this.masterGain);

      // Oven timer & positive feedback chime
      this.chimeSynth = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'sine' },
        envelope: { attack: 0.008, decay: 0.45, sustain: 0.05, release: 0.8 },
      });
      this.chimeSynth.volume.value = -12;
      this.chimeSynth.connect(this.masterGain);

      // Crisp chef knife chopping on walnut butcher block
      this.chopSynth = new Tone.MembraneSynth({
        pitchDecay: 0.025,
        octaves: 2.2,
        envelope: { attack: 0.002, decay: 0.065, sustain: 0, release: 0.02 },
      });
      this.chopSynth.volume.value = -10;
      this.chopSynth.connect(this.masterGain);

      // Ceramic plate clink
      this.plateSynth = new Tone.Synth({
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.001, decay: 0.14, sustain: 0, release: 0.12 },
      });
      this.plateSynth.volume.value = -16;
      this.plateSynth.connect(this.masterGain);

      // Subtle kitchen tile footsteps
      this.stepSynth = new Tone.MembraneSynth({
        pitchDecay: 0.018,
        octaves: 1.4,
        envelope: { attack: 0.001, decay: 0.04, sustain: 0, release: 0.02 },
      });
      this.stepSynth.volume.value = -24;
      this.stepSynth.connect(this.masterGain);

      this.initialized = true;
    } catch {
      // Gracefully ignore audio errors on restricted headless browsers
    }
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.masterGain) {
      this.masterGain.gain.rampTo(mute ? 0 : 0.72, 0.08);
    }
  }

  public setCookingLoops(sizzleIntensity: number, fryerIntensity: number): void {
    if (!this.initialized || this.muted) return;
    this.sizzleGain?.gain.rampTo(Math.max(0, Math.min(0.14, sizzleIntensity * 0.14)), 0.15);
    this.fryerGain?.gain.rampTo(Math.max(0, Math.min(0.13, fryerIntensity * 0.13)), 0.15);
  }

  public playChop(): void {
    if (!this.initialized || this.muted) return;
    const notes = ['C3', 'D3', 'B2', 'C#3'];
    const n = notes[Math.floor(Math.random() * notes.length)];
    this.chopSynth?.triggerAttackRelease(n, '32n');
  }

  public playPickup(): void {
    if (!this.initialized || this.muted) return;
    this.plateSynth?.triggerAttackRelease('E5', '16n');
  }

  public playPlate(): void {
    if (!this.initialized || this.muted) return;
    const now = Tone.now();
    this.plateSynth?.triggerAttackRelease('A5', '16n', now);
    this.plateSynth?.triggerAttackRelease('C#6', '16n', now + 0.06);
  }

  public playServiceBell(): void {
    if (!this.initialized || this.muted) return;
    this.bellSynth?.triggerAttackRelease('G6', '4n');
  }

  public playOvenDing(): void {
    if (!this.initialized || this.muted) return;
    const now = Tone.now();
    this.chimeSynth?.triggerAttackRelease(['E6', 'B6'], '8n', now);
  }

  public playNewOrder(): void {
    if (!this.initialized || this.muted) return;
    const now = Tone.now();
    this.chimeSynth?.triggerAttackRelease('G5', '32n', now);
    this.chimeSynth?.triggerAttackRelease('D6', '16n', now + 0.08);
  }

  public playPerfect(): void {
    if (!this.initialized || this.muted) return;
    const now = Tone.now();
    this.chimeSynth?.triggerAttackRelease(['C5', 'E5', 'G5', 'B5'], '4n', now);
  }

  public playBurnWarning(): void {
    if (!this.initialized || this.muted) return;
    const now = Tone.now();
    this.chimeSynth?.triggerAttackRelease(['F3', 'Gb3'], '8n', now);
  }

  public playFootstep(): void {
    if (!this.initialized || this.muted) return;
    const now = performance.now();
    if (now - this.lastStepTime < 340) return;
    this.lastStepTime = now;
    this.stepSynth?.triggerAttackRelease(Math.random() > 0.5 ? 'F1' : 'G1', '32n');
  }

  public dispose(): void {
    try {
      this.roomNoise?.stop();
      this.roomNoise?.dispose();
      this.sizzleNoise?.stop();
      this.sizzleNoise?.dispose();
      this.fryerNoise?.stop();
      this.fryerNoise?.dispose();
      this.bellSynth?.dispose();
      this.chimeSynth?.dispose();
      this.chopSynth?.dispose();
      this.plateSynth?.dispose();
      this.stepSynth?.dispose();
      this.masterGain?.dispose();
      this.sizzleGain?.dispose();
      this.fryerGain?.dispose();
      this.roomGain?.dispose();
    } catch {
      // ignore disposal race
    }
    this.initialized = false;
  }
}
