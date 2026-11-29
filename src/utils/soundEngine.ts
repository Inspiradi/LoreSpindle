import * as Tone from 'tone';
import type { GenreStyleId } from '../types/story';

export type SoundEffectKind =
  | 'cardFan'
  | 'cardDeal'
  | 'cardStack'
  | 'timelineBeat'
  | 'genreOpen'
  | 'tabSwitch';

interface SoundscapeProfile {
  label: string;
  chords: string[][];
  arpNotes: string[];
  bpm: number;
  filterHz: number;
  withRain?: boolean;
}

const SOUNDSCAPE_PROFILES: Record<string, SoundscapeProfile> = {
  library: {
    label: 'Studio Calm',
    chords: [
      ['G3', 'B3', 'D4', 'F#4'],
      ['E3', 'B3', 'D4', 'G4'],
      ['C3', 'G3', 'B3', 'E4'],
      ['D3', 'A3', 'C#4', 'F#4'],
    ],
    arpNotes: ['D5', 'B4', 'A4', 'G4', 'F#4', 'E4'],
    bpm: 56,
    filterHz: 1450,
  },
  cultivation: {
    label: 'Mist & Jade Chimes',
    chords: [
      ['D3', 'A3', 'E4', 'F#4'],
      ['B2', 'F#3', 'D4', 'A4'],
      ['G3', 'D4', 'A4', 'B4'],
      ['A2', 'E3', 'B3', 'F#4'],
    ],
    arpNotes: ['D5', 'E5', 'F#5', 'A5', 'B4', 'A4'],
    bpm: 52,
    filterHz: 1850,
  },
  system_leveling: {
    label: 'Arcane Pulse',
    chords: [
      ['A2', 'E3', 'B3', 'C4'],
      ['F2', 'C3', 'G3', 'A3'],
      ['G2', 'D3', 'A3', 'B3'],
      ['E2', 'B2', 'G3', 'D4'],
    ],
    arpNotes: ['E4', 'A4', 'B4', 'C5', 'G4', 'E5'],
    bpm: 66,
    filterHz: 1650,
  },
  isekai: {
    label: 'Lydian Horizon',
    chords: [
      ['F3', 'C4', 'E4', 'G4'],
      ['G3', 'D4', 'F#4', 'A4'],
      ['A3', 'E4', 'G4', 'B4'],
      ['C3', 'G3', 'B3', 'E4'],
    ],
    arpNotes: ['C5', 'E5', 'G5', 'B4', 'A4', 'F#4'],
    bpm: 60,
    filterHz: 1900,
  },
  romance: {
    label: 'Felt Piano Warmth',
    chords: [
      ['C3', 'G3', 'B3', 'E4'],
      ['A2', 'E3', 'G3', 'C4'],
      ['F2', 'C3', 'E3', 'A3'],
      ['G2', 'D3', 'F#3', 'B3'],
    ],
    arpNotes: ['E5', 'D5', 'C5', 'B4', 'G4', 'A4'],
    bpm: 54,
    filterHz: 1350,
  },
  drama: {
    label: 'Velvet Strings',
    chords: [
      ['D3', 'F3', 'A3', 'C4'],
      ['Bb2', 'F3', 'A3', 'D4'],
      ['G2', 'D3', 'F3', 'Bb3'],
      ['A2', 'E3', 'G3', 'C#4'],
    ],
    arpNotes: ['A4', 'F4', 'E4', 'D4', 'C4', 'G4'],
    bpm: 50,
    filterHz: 1150,
  },
  dark_fantasy: {
    label: 'Cathedral Embers',
    chords: [
      ['C3', 'G3', 'D4', 'Eb4'],
      ['Ab2', 'Eb3', 'Bb3', 'C4'],
      ['F2', 'C3', 'G3', 'Ab3'],
      ['G2', 'D3', 'A3', 'Bb3'],
    ],
    arpNotes: ['G4', 'Eb4', 'D4', 'C4', 'Bb3', 'G3'],
    bpm: 48,
    filterHz: 1050,
  },
  scifi_opera: {
    label: 'Orbital Drift',
    chords: [
      ['E2', 'B2', 'F#3', 'G#3'],
      ['C#2', 'G#2', 'D#3', 'E3'],
      ['A2', 'E3', 'B3', 'C#4'],
      ['B2', 'F#3', 'C#4', 'D#4'],
    ],
    arpNotes: ['B4', 'F#5', 'G#4', 'E5', 'D#5', 'B3'],
    bpm: 54,
    filterHz: 1600,
  },
  urban_thriller: {
    label: 'Midnight Rain Noir',
    chords: [
      ['F2', 'C3', 'Eb3', 'Ab3'],
      ['Db2', 'Ab2', 'C3', 'F3'],
      ['Bb2', 'F3', 'Ab3', 'C4'],
      ['C2', 'G2', 'Bb2', 'E3'],
    ],
    arpNotes: ['C4', 'Eb4', 'G4', 'Ab4', 'F4', 'Eb4'],
    bpm: 58,
    filterHz: 1000,
    withRain: true,
  },
};

export function getSoundscapeLabel(genreId: GenreStyleId | 'library'): string {
  return (SOUNDSCAPE_PROFILES[genreId] ?? SOUNDSCAPE_PROFILES.library).label;
}

class LoreSpindleSoundEngine {
  private sfxEnabled = false;
  private musicEnabled = false;
  private musicVolume = 0.45;
  private currentGenre: GenreStyleId | 'library' = 'library';

  // Ambient music nodes (lazily created only when user enables music)
  private musicGain: Tone.Gain | null = null;
  private musicFilter: Tone.Filter | null = null;
  private musicReverb: Tone.Reverb | null = null;
  private padSynth: Tone.PolySynth | null = null;
  private chimeSynth: Tone.Synth | null = null;
  private rainNoise: Tone.Noise | null = null;
  private rainGain: Tone.Gain | null = null;
  private chordLoop: Tone.Loop | null = null;
  private arpLoop: Tone.Loop | null = null;
  private chordStep = 0;
  private arpStep = 0;

  // SFX nodes (lazily created only when user enables SFX)
  private sfxGain: Tone.Gain | null = null;
  private sfxSynth: Tone.PolySynth | null = null;
  private sfxSoftClick: Tone.MembraneSynth | null = null;
  private lastFanAt = 0;
  private visibilityBound = false;

  private bindVisibilityListener(): void {
    if (this.visibilityBound || typeof document === 'undefined') return;
    this.visibilityBound = true;
    document.addEventListener('visibilitychange', () => {
      if (!this.musicEnabled || !this.musicGain) return;
      try {
        const target = document.hidden ? 0 : this.musicVolume * 0.24;
        this.musicGain.gain.rampTo(target, 0.4);
      } catch {
        // ignore audio context suspension
      }
    });
  }

  private async ensureContextStarted(): Promise<boolean> {
    try {
      if (Tone.getContext().state !== 'running') {
        await Tone.start();
      }
      return Tone.getContext().state === 'running';
    } catch {
      return false;
    }
  }

  private ensureMusicNodes(): void {
    if (this.musicGain) return;
    this.bindVisibilityListener();

    this.musicGain = new Tone.Gain(0).toDestination();
    this.musicReverb = new Tone.Reverb({ decay: 5.5, wet: 0.48 }).connect(
      this.musicGain
    );
    this.musicFilter = new Tone.Filter({
      type: 'lowpass',
      frequency: 1450,
      Q: 0.7,
    }).connect(this.musicReverb);

    this.padSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: {
        attack: 1.8,
        decay: 1.2,
        sustain: 0.62,
        release: 3.2,
      },
      volume: -14,
    }).connect(this.musicFilter);

    this.chimeSynth = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: {
        attack: 0.04,
        decay: 1.6,
        sustain: 0.05,
        release: 2.2,
      },
      volume: -20,
    }).connect(this.musicReverb);

    const rainFilter = new Tone.Filter({
      type: 'bandpass',
      frequency: 850,
      Q: 0.6,
    });
    this.rainGain = new Tone.Gain(0).connect(this.musicGain);
    rainFilter.connect(this.rainGain);
    this.rainNoise = new Tone.Noise('pink').connect(rainFilter);
  }

  private ensureSfxNodes(): void {
    if (this.sfxGain) return;
    this.sfxGain = new Tone.Gain(0.28).toDestination();
    this.sfxSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sine' },
      envelope: {
        attack: 0.008,
        decay: 0.22,
        sustain: 0.02,
        release: 0.35,
      },
      volume: -12,
    }).connect(this.sfxGain);

    this.sfxSoftClick = new Tone.MembraneSynth({
      pitchDecay: 0.02,
      octaves: 1.8,
      envelope: {
        attack: 0.003,
        decay: 0.08,
        sustain: 0,
        release: 0.05,
      },
      volume: -16,
    }).connect(this.sfxGain);
  }

  private stopMusicLoops(): void {
    this.chordLoop?.stop();
    this.chordLoop?.dispose();
    this.chordLoop = null;
    this.arpLoop?.stop();
    this.arpLoop?.dispose();
    this.arpLoop = null;

    try {
      this.padSynth?.releaseAll();
      if (this.rainNoise && this.rainNoise.state === 'started') {
        this.rainNoise.stop();
      }
      this.rainGain?.gain.rampTo(0, 0.25);
      this.musicGain?.gain.rampTo(0, 0.35);
    } catch {
      // ignore teardown errors
    }

    if (Tone.getTransport().state === 'started') {
      Tone.getTransport().stop();
    }
  }

  public async syncMusic(
    enabled: boolean,
    genreId: GenreStyleId | 'library',
    volume: number
  ): Promise<void> {
    const genreChanged = this.currentGenre !== genreId;
    const wasEnabled = this.musicEnabled;
    this.musicEnabled = enabled;
    this.currentGenre = genreId;
    this.musicVolume = Math.max(0.05, Math.min(1, volume));

    if (!enabled) {
      this.stopMusicLoops();
      return;
    }

    const ready = await this.ensureContextStarted();
    if (!ready) return;

    this.ensureMusicNodes();
    const profile = SOUNDSCAPE_PROFILES[genreId] ?? SOUNDSCAPE_PROFILES.library;

    if (this.musicFilter) {
      this.musicFilter.frequency.rampTo(profile.filterHz, 0.8);
    }
    if (this.musicGain) {
      const targetGain =
        typeof document !== 'undefined' && document.hidden
          ? 0
          : this.musicVolume * 0.24;
      this.musicGain.gain.rampTo(targetGain, 0.7);
    }

    if (this.rainNoise && this.rainGain) {
      if (profile.withRain) {
        if (this.rainNoise.state !== 'started') {
          this.rainNoise.start();
        }
        this.rainGain.gain.rampTo(0.055 * this.musicVolume, 0.8);
      } else {
        this.rainGain.gain.rampTo(0, 0.5);
        if (this.rainNoise.state === 'started') {
          this.rainNoise.stop();
        }
      }
    }

    if (wasEnabled && !genreChanged && this.chordLoop) {
      return;
    }

    // Rebuild loops cleanly for new genre or fresh start
    this.chordLoop?.stop();
    this.chordLoop?.dispose();
    this.arpLoop?.stop();
    this.arpLoop?.dispose();
    this.chordStep = 0;
    this.arpStep = 0;

    Tone.getTransport().bpm.value = profile.bpm;

    this.chordLoop = new Tone.Loop((time) => {
      const chord = profile.chords[this.chordStep % profile.chords.length];
      this.chordStep += 1;
      this.padSynth?.triggerAttackRelease(chord, '1m', time, 0.55);
    }, '1m').start(0);

    this.arpLoop = new Tone.Loop((time) => {
      // Gentle sparse melodic shimmer so it stays relaxing, never busy
      const shouldPlay = this.arpStep % 3 !== 2;
      const note = profile.arpNotes[this.arpStep % profile.arpNotes.length];
      this.arpStep += 1;
      if (shouldPlay) {
        this.chimeSynth?.triggerAttackRelease(note, '4n', time, 0.35);
      }
    }, '2n').start('4n');

    if (Tone.getTransport().state !== 'started') {
      Tone.getTransport().start('+0.05');
    }
  }

  public setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
    if (enabled) {
      void this.ensureContextStarted().then((ok) => {
        if (ok) this.ensureSfxNodes();
      });
    }
  }

  public playSfx(kind: SoundEffectKind): void {
    if (!this.sfxEnabled) return;

    // Throttle hover fan sound so rapid mouse moves never spam audio
    if (kind === 'cardFan') {
      const now = performance.now();
      if (now - this.lastFanAt < 280) return;
      this.lastFanAt = now;
    }

    void this.ensureContextStarted().then((ok) => {
      if (!ok || !this.sfxEnabled) return;
      this.ensureSfxNodes();
      const now = Tone.now();

      try {
        switch (kind) {
          case 'cardFan':
            this.sfxSynth?.triggerAttackRelease('E5', '32n', now, 0.14);
            this.sfxSynth?.triggerAttackRelease('G#5', '32n', now + 0.04, 0.12);
            break;
          case 'cardDeal':
            this.sfxSoftClick?.triggerAttackRelease('C3', '32n', now, 0.35);
            this.sfxSynth?.triggerAttackRelease(['D4', 'A4', 'E5'], '16n', now + 0.03, 0.18);
            break;
          case 'cardStack':
            this.sfxSynth?.triggerAttackRelease('E5', '32n', now, 0.14);
            this.sfxSynth?.triggerAttackRelease('B4', '32n', now + 0.055, 0.14);
            this.sfxSoftClick?.triggerAttackRelease('G2', '32n', now + 0.09, 0.32);
            break;
          case 'timelineBeat':
            this.sfxSynth?.triggerAttackRelease('A4', '16n', now, 0.16);
            this.sfxSynth?.triggerAttackRelease('E5', '16n', now + 0.06, 0.12);
            break;
          case 'genreOpen':
            this.sfxSynth?.triggerAttackRelease(['D4', 'A4', 'F#5'], '4n', now, 0.2);
            break;
          case 'tabSwitch':
            this.sfxSoftClick?.triggerAttackRelease('E3', '64n', now, 0.18);
            break;
        }
      } catch {
        // ignore scheduling edge cases
      }
    });
  }
}

export const soundEngine = new LoreSpindleSoundEngine();
