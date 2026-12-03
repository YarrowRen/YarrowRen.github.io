import { SONGS, TRACK_IDS, type Score, type TrackId } from "./music-score";

export type Sound =
  | "bubble"
  | "jump"
  | "dbljump"
  | "omikuji"
  | "cat"
  | "vending"
  | "chime"
  | "bus"
  | "click"
  | "open"
  | "close";
export type PlayMode = "shuffle" | "sequence" | "single";

export class JourneyAudio {
  nightMode = false;
  modalMuffle = false;
  rainOn = false;
  volume = 0.65;
  playing = false;
  trackId: TrackId = TRACK_IDS[0];
  playMode: PlayMode = "shuffle";
  private step = 0;
  private loops = 0;
  private nextTime = 0;
  private timer = 0;
  private rainTimer = 0;
  private fadeTimer = 0;
  private stopping = false;
  private fading = false;
  private filter: BiquadFilterNode;
  private musicGain: GainNode;
  private comp: DynamicsCompressorNode;
  private master: GainNode;
  private rainGain: GainNode;
  private rainSource: AudioBufferSourceNode;
  private waves: Record<
    "pulse25" | "pulse125" | "zunpet" | "musicbox",
    PeriodicWave
  >;
  private noiseBuf: AudioBuffer;
  readonly analyser: AnalyserNode;

  constructor(
    readonly ctx: AudioContext,
    private changed: () => void
  ) {
    this.musicGain = ctx.createGain();
    this.musicGain.gain.value = 0.0001;

    this.filter = ctx.createBiquadFilter();
    this.filter.type = "lowpass";
    this.filter.frequency.value = 5800;
    this.filter.Q.value = 0.7;

    this.comp = ctx.createDynamicsCompressor();
    this.comp.threshold.value = -16;
    this.comp.ratio.value = 4.5;

    this.master = ctx.createGain();
    this.master.gain.value = this.volume * 0.44;

    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 256;

    this.filter.connect(this.musicGain);
    this.musicGain.connect(this.comp);
    this.comp.connect(this.master);
    this.master.connect(this.analyser);
    this.analyser.connect(ctx.destination);

    this.waves = {
      pulse25: this.makePulseWave(0.25),
      pulse125: this.makePulseWave(0.125),
      zunpet: this.makeZunPetWave(),
      musicbox: this.makeMusicBoxWave(),
    };

    // White noise for crisp drums
    const len = ctx.sampleRate * 2;
    this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const white = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) white[i] = Math.random() * 2 - 1;

    // Gentle Pink Noise (-3dB/oct Paul Kellet filter) for soft drizzle ambience!
    const rainLen = ctx.sampleRate * 3;
    const pinkBuf = ctx.createBuffer(1, rainLen, ctx.sampleRate);
    const pink = pinkBuf.getChannelData(0);
    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0;
    for (let i = 0; i < rainLen; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856;
      b4 = 0.55 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.016898;
      pink[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.08;
      b6 = w * 0.115926;
    }

    // Soft drizzle bus: Lowpass 720Hz + Gentle Highpass 180Hz (zero harsh hiss!)
    this.rainGain = ctx.createGain();
    this.rainGain.gain.value = 0;
    const rainLP = ctx.createBiquadFilter();
    rainLP.type = "lowpass";
    rainLP.frequency.value = 720;
    const rainHP = ctx.createBiquadFilter();
    rainHP.type = "highpass";
    rainHP.frequency.value = 180;
    this.rainSource = ctx.createBufferSource();
    this.rainSource.buffer = pinkBuf;
    this.rainSource.loop = true;
    this.rainSource.connect(rainHP);
    rainHP.connect(rainLP);
    rainLP.connect(this.rainGain);
    this.rainGain.connect(this.analyser);
    this.rainSource.start();

    this.updateFilter();
  }

  private rainDroplet() {
    if (
      !this.rainOn ||
      !this.playing ||
      this.stopping ||
      this.ctx.state === "closed"
    )
      return;
    const now = this.ctx.currentTime + 0.02;
    const frequency = 780 + Math.random() * 720;
    const oscillator = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(
      frequency * 1.38,
      now + 0.032
    );
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(
      (0.014 + Math.random() * 0.018) * this.volume,
      now + 0.006
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);
    oscillator.connect(gain);
    gain.connect(this.analyser);
    oscillator.start(now);
    oscillator.stop(now + 0.06);
    this.rainTimer = window.setTimeout(
      () => this.rainDroplet(),
      160 + Math.random() * 340
    );
  }

  updateFilter() {
    const now = this.ctx.currentTime;
    const cutoff = this.modalMuffle ? 760 : this.nightMode ? 2400 : 5800;
    this.filter.frequency.setTargetAtTime(cutoff, now, 0.09);
    this.master.gain.setTargetAtTime(
      this.volume * 0.44 * (this.modalMuffle ? 0.55 : 1),
      now,
      0.08
    );
    this.rainGain.gain.setTargetAtTime(
      this.rainOn && this.playing && !this.stopping ? this.volume * 0.13 : 0,
      now,
      0.25
    );
  }

  setRain(enabled: boolean) {
    if (enabled === this.rainOn) return;
    this.rainOn = enabled;
    clearTimeout(this.rainTimer);
    if (enabled) this.rainDroplet();
    this.updateFilter();
  }

  private fade(value: number, duration: number) {
    const now = this.ctx.currentTime;
    const gain = this.musicGain.gain;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(Math.max(0.0001, gain.value), now);
    gain.linearRampToValueAtTime(value, now + duration);
  }

  start() {
    clearTimeout(this.fadeTimer);
    this.fading = this.stopping = false;
    if (!this.playing) {
      this.nextTime = this.ctx.currentTime + 0.06;
      this.playing = true;
      this.timer = window.setInterval(() => this.schedule(), 20);
    }
    clearTimeout(this.rainTimer);
    this.rainDroplet();
    this.updateFilter();
    this.fade(1, 1.2);
    this.changed();
  }

  stop() {
    if (!this.playing || this.stopping) return;
    clearTimeout(this.fadeTimer);
    clearTimeout(this.rainTimer);
    this.fading = this.stopping = true;
    this.fade(0.0001, 1.1);
    this.updateFilter();
    this.changed();
    this.fadeTimer = window.setTimeout(() => {
      this.playing = this.fading = this.stopping = false;
      clearInterval(this.timer);
      this.changed();
    }, 1160);
  }

  get active() {
    return this.playing && !this.stopping;
  }

  next() {
    const pool = TRACK_IDS.filter(id => id !== this.trackId);
    return this.playMode === "shuffle"
      ? pool[Math.floor(Math.random() * pool.length)]
      : TRACK_IDS[(TRACK_IDS.indexOf(this.trackId) + 1) % TRACK_IDS.length];
  }

  transitionTo(id: TrackId, duration = 1.1) {
    clearTimeout(this.fadeTimer);
    const switchTrack = () => {
      this.trackId = id;
      this.step = this.loops = 0;
      this.nextTime = this.ctx.currentTime + 0.07;
      this.start();
    };
    if (!this.active) {
      switchTrack();
      return;
    }
    this.fading = true;
    this.fade(0.0001, duration);
    this.fadeTimer = window.setTimeout(switchTrack, duration * 1000 + 60);
  }

  private stepDuration() {
    const song = SONGS[this.trackId];
    const bpm = this.nightMode ? song.bpm * 0.85 : song.bpm;
    return 60 / bpm / (song.stepsPerBar === 16 ? 4 : 2);
  }

  private schedule() {
    const now = this.ctx.currentTime;
    if (this.nextTime < now - 0.11) this.nextTime = now + 0.02;
    while (this.nextTime < now + 0.11) {
      const song = SONGS[this.trackId];
      const duration = this.stepDuration();
      this.scheduleStep(song, this.step, this.nextTime, duration);
      this.nextTime += duration;
      this.step++;
      if (this.step >= song.lead.length) {
        this.step = 0;
        this.loops++;
        if (
          this.playMode !== "single" &&
          !this.fading &&
          this.loops >= song.loopsBeforeSwitch
        )
          this.transitionTo(this.next(), 1.2);
      }
    }
  }

  private scheduleStep(
    song: Score,
    step: number,
    time: number,
    duration: number
  ) {
    for (const [voice, harmony] of [
      [song.lead, false],
      [song.sub, true],
    ] as const) {
      const event = voice[step];
      if (event)
        this.playLead(event.freq, time, event.steps * duration, song, harmony);
    }
    const arp = song.arp[step];
    if (arp)
      this.playArp(arp.freq, time, duration * 0.92, song.stepsPerBar === 16);
    const bass = song.bass[step];
    if (bass) this.playBass(bass.freq, time, bass.steps * duration * 0.88);
    const bar = Math.floor(step / song.stepsPerBar) + 1;
    const pattern =
      song.fill && (bar === 8 || bar === 16) ? song.fill : song.drums;
    const drum = pattern[step % pattern.length];
    if (
      drum &&
      drum !== "." &&
      (!this.nightMode || drum === "W" || drum === "T")
    )
      this.playDrum(drum, time, this.nightMode ? 0.3 : 1);
  }

  destroy() {
    clearInterval(this.timer);
    clearTimeout(this.fadeTimer);
    clearTimeout(this.rainTimer);
    this.rainSource.stop();
    if (this.ctx.state !== "closed") void this.ctx.close().catch(() => {});
  }

  makePulseWave(duty: number) {
    const h = 24,
      real = new Float32Array(h),
      imag = new Float32Array(h);
    for (let n = 1; n < h; n++)
      real[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * duty);
    return this.ctx.createPeriodicWave(real, imag);
  }
  makeZunPetWave() {
    const c = [
      0, 1.0, 0.72, 0.58, 0.44, 0.36, 0.24, 0.18, 0.14, 0.09, 0.06, 0.04,
    ];
    return this.ctx.createPeriodicWave(
      new Float32Array(c),
      new Float32Array(c.length)
    );
  }
  makeMusicBoxWave() {
    const c = [0, 1.0, 0.32, 0.14, 0.05, 0.02];
    return this.ctx.createPeriodicWave(
      new Float32Array(c),
      new Float32Array(c.length)
    );
  }

  playLead(
    freq: number,
    time: number,
    dur: number,
    song: Score,
    isHarmony: boolean
  ) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const waveKey = this.nightMode
      ? "musicbox"
      : isHarmony
        ? "pulse125"
        : song.leadWave === "koto"
          ? "pulse125"
          : song.leadWave;
    osc.setPeriodicWave(this.waves[waveKey]);
    if (
      !this.nightMode &&
      !isHarmony &&
      song.leadWave === "zunpet" &&
      dur >= 0.16
    ) {
      osc.frequency.setValueAtTime(freq * 0.975, time);
      osc.frequency.exponentialRampToValueAtTime(freq, time + 0.025);
    } else osc.frequency.setValueAtTime(freq, time);
    if (dur > 0.28) {
      const lfo = this.ctx.createOscillator(),
        lg = this.ctx.createGain();
      lfo.frequency.value = song.leadWave === "zunpet" ? 6.2 : 5.4;
      lg.gain.setValueAtTime(0, time);
      lg.gain.linearRampToValueAtTime(
        freq * (isHarmony ? 0.005 : 0.009),
        time + 0.14
      );
      lfo.connect(lg);
      lg.connect(osc.frequency);
      lfo.start(time);
      lfo.stop(time + dur + 0.05);
    }
    const peak = (isHarmony ? 0.12 : 0.21) * (this.nightMode ? 1.05 : 1.0);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.012);
    const decayTo =
      this.nightMode || song.leadWave === "koto" ? 0.014 : peak * 0.62;
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.001, decayTo),
      time + Math.min(dur, song.leadDecay)
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.04);
    osc.connect(gain);
    gain.connect(this.filter);
    osc.start(time);
    osc.stop(time + dur + 0.06);
    if (!isHarmony) {
      const eTime =
        time + this.stepDuration() * (song.stepsPerBar === 16 ? 3 : 1.5);
      const eo = this.ctx.createOscillator(),
        eg = this.ctx.createGain();
      eo.setPeriodicWave(
        this.nightMode ? this.waves.musicbox : this.waves.pulse125
      );
      eo.frequency.setValueAtTime(freq, eTime);
      eg.gain.setValueAtTime(0.0001, eTime);
      eg.gain.linearRampToValueAtTime(peak * 0.22, eTime + 0.01);
      eg.gain.exponentialRampToValueAtTime(0.0001, eTime + Math.min(dur, 0.22));
      eo.connect(eg);
      eg.connect(this.filter);
      eo.start(eTime);
      eo.stop(eTime + 0.26);
    }
  }

  playArp(freq: number, time: number, dur: number, isFast16: boolean) {
    const osc = this.ctx.createOscillator(),
      gain = this.ctx.createGain();
    osc.setPeriodicWave(
      this.nightMode ? this.waves.musicbox : this.waves.pulse125
    );
    osc.frequency.setValueAtTime(freq, time);
    const peak = isFast16 ? (this.nightMode ? 0.08 : 0.075) : 0.085;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    osc.connect(gain);
    gain.connect(this.filter);
    osc.start(time);
    osc.stop(time + dur + 0.025);
  }

  playBass(freq: number, time: number, dur: number) {
    const osc = this.ctx.createOscillator(),
      gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, time);
    const peak = this.nightMode ? 0.26 : 0.34;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.01);
    gain.gain.setValueAtTime(peak * 0.82, time + dur * 0.65);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.03);
    osc.connect(gain);
    gain.connect(this.filter);
    osc.start(time);
    osc.stop(time + dur + 0.045);
  }

  playDrum(type: string, time: number, scale: number) {
    if (type === "K" || type === "T") {
      const osc = this.ctx.createOscillator(),
        gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(type === "T" ? 135 : 165, time);
      osc.frequency.exponentialRampToValueAtTime(
        type === "T" ? 58 : 42,
        time + 0.095
      );
      gain.gain.setValueAtTime(0.32 * scale, time);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        time + (type === "T" ? 0.18 : 0.12)
      );
      osc.connect(gain);
      gain.connect(this.filter);
      osc.start(time);
      osc.stop(time + 0.19);
    } else if (type === "S" || type === "H") {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = type === "H" ? "highpass" : "bandpass";
      bp.frequency.value = type === "H" ? 6800 : 2100;
      const gain = this.ctx.createGain();
      const peak = (type === "H" ? 0.05 : 0.13) * scale;
      const len = type === "H" ? 0.03 : 0.085;
      gain.gain.setValueAtTime(peak, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + len);
      src.connect(bp);
      bp.connect(gain);
      gain.connect(this.filter);
      src.start(time);
      src.stop(time + len + 0.01);
    } else if (type === "W") {
      const osc = this.ctx.createOscillator(),
        gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(980, time);
      osc.frequency.exponentialRampToValueAtTime(620, time + 0.03);
      gain.gain.setValueAtTime(0.11 * scale, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.045);
      osc.connect(gain);
      gain.connect(this.filter);
      osc.start(time);
      osc.stop(time + 0.05);
    }
  }

  playSfx(kind: Sound) {
    if (this.ctx.state !== "running") return;
    const now = this.ctx.currentTime + 0.01;
    const tone = (
      freq: number,
      start: number,
      dur: number,
      wave: keyof JourneyAudio["waves"] | OscillatorType = "pulse25",
      vol = 0.2,
      slideTo?: number
    ) => {
      const oscillator = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      if (wave in this.waves)
        oscillator.setPeriodicWave(
          this.waves[wave as keyof JourneyAudio["waves"]]
        );
      else oscillator.type = wave as OscillatorType;
      oscillator.frequency.setValueAtTime(freq, start);
      if (slideTo)
        oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(vol, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      oscillator.connect(gain);
      gain.connect(this.master);
      oscillator.start(start);
      oscillator.stop(start + dur + 0.02);
    };
    if (kind === "bubble") {
      tone(520, now, 0.07, "sine", 0.25, 1180);
      tone(880, now + 0.06, 0.09, "pulse25", 0.16);
      tone(1320, now + 0.13, 0.16, "musicbox", 0.22);
    } else if (kind === "jump") {
      tone(280, now, 0.13, "pulse25", 0.18, 660);
    } else if (kind === "dbljump") {
      tone(420, now, 0.08, "pulse25", 0.16, 780);
      tone(660, now + 0.06, 0.12, "pulse125", 0.18, 1180);
    } else if (kind === "omikuji") {
      [587.3, 659.3, 880, 1174.7].forEach((f, i) =>
        tone(f, now + i * 0.08, 0.22, "musicbox", 0.22)
      );
    } else if (kind === "cat") {
      tone(740, now, 0.11, "triangle", 0.26, 980);
      tone(980, now + 0.1, 0.16, "triangle", 0.22, 680);
    } else if (kind === "vending") {
      tone(220, now, 0.06, "triangle", 0.26, 90);
      tone(170, now + 0.09, 0.08, "triangle", 0.24, 75);
      tone(784, now + 0.2, 0.14, "pulse25", 0.16);
      tone(1046.5, now + 0.3, 0.2, "musicbox", 0.2);
    } else if (kind === "chime") {
      tone(1040, now, 0.13, "sine", 0.14, 2360);
      tone(1760, now + 0.06, 0.12, "pulse25", 0.07);
      tone(2640, now + 0.13, 0.2, "musicbox", 0.14);
    } else if (kind === "bus") {
      tone(784, now, 0.16, "musicbox", 0.16);
      tone(523, now + 0.13, 0.23, "musicbox", 0.14);
      tone(180, now + 0.46, 0.28, "triangle", 0.09, 290);
    } else {
      const notes =
        kind === "click" ? [496] : kind === "open" ? [392, 523] : [523, 392];
      notes.forEach((frequency, index) =>
        tone(
          frequency,
          now + index * 0.054,
          0.077,
          kind === "click" ? "square" : "triangle",
          0.077
        )
      );
    }
  }
}
