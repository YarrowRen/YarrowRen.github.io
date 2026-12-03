// Approved V3.1 music-demo scores. The tokens, harmony and drum patterns are the original arrangements.
type ScoreVoice = ({ freq: number; steps: number } | null)[];
export interface Score {
  title: string;
  bpm: number;
  stepsPerBar: number;
  leadWave: "zunpet" | "pulse25" | "koto";
  leadDecay: number;
  loopsBeforeSwitch: number;
  lead: ScoreVoice;
  sub: ScoreVoice;
  arp: ScoreVoice;
  bass: ScoreVoice;
  drums: string[];
  fill?: string[];
}

const NOTE_MAP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function noteToFreq(note: string) {
  if (!note || note === "-" || note === ".") return 0;
  const m = /^([A-G])(#|b)?(\d)$/.exec(note);
  if (!m) return 0;
  const semi =
    NOTE_MAP[m[1] as keyof typeof NOTE_MAP] +
    (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
  const midi = (Number(m[3]) + 1) * 12 + semi;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function parseTrack(str: string): ScoreVoice {
  const tokens = str.trim().split(/\s+/);
  const events: ScoreVoice = new Array(tokens.length).fill(null);
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t === "." || t === "-") continue;
    let dur = 1;
    while (i + dur < tokens.length && tokens[i + dur] === "-") dur++;
    events[i] = { freq: noteToFreq(t), steps: dur };
  }
  return events;
}

function expand16(
  bars: [string, string, string[]][],
  arpIdx16: (number | null)[],
  bassMode: string
) {
  const arp: ScoreVoice = [],
    bass: ScoreVoice = [];
  for (let b = 0; b < bars.length; b++) {
    const [rootLow, rootHi, tones] = bars[b];
    for (let s = 0; s < 16; s++) {
      const idx = arpIdx16[s];
      arp.push(
        idx === null
          ? null
          : { freq: noteToFreq(tones[idx % tones.length]), steps: 1 }
      );
      const fifth = tones[2];
      let bn: string | null = null,
        dur = 2;
      if (bassMode === "touhou") {
        bn = [
          rootLow,
          null,
          rootHi,
          null,
          rootLow,
          null,
          rootHi,
          null,
          rootLow,
          null,
          rootHi,
          null,
          rootLow,
          null,
          rootHi,
          rootLow,
        ][s];
        dur = s >= 14 ? 1 : 2;
      } else if (bassMode === "op") {
        bn = [
          rootLow,
          null,
          rootLow,
          null,
          rootHi,
          null,
          rootLow,
          null,
          null,
          null,
          rootHi,
          null,
          rootLow,
          null,
          rootHi,
          null,
        ][s];
      } else if (bassMode === "baroque") {
        bn = [
          rootLow,
          null,
          null,
          rootHi,
          rootLow,
          null,
          null,
          rootHi,
          rootLow,
          null,
          rootHi,
          null,
          rootLow,
          null,
          fifth,
          null,
        ][s];
      } else {
        bn = [
          rootLow,
          null,
          null,
          null,
          rootHi,
          null,
          fifth,
          null,
          rootLow,
          null,
          null,
          null,
          rootHi,
          null,
          fifth,
          null,
        ][s];
      }
      bass.push(bn ? { freq: noteToFreq(bn), steps: dur } : null);
    }
  }
  return { arp, bass };
}

function expand8(
  bars: [string, string[]][],
  arpPattern: (number | null)[],
  bassStyle: string
) {
  const arp: ScoreVoice = [],
    bass: ScoreVoice = [];
  for (let b = 0; b < bars.length; b++) {
    const [root, tones] = bars[b];
    for (let s = 0; s < 8; s++) {
      const idx = arpPattern[s];
      arp.push(
        idx === null
          ? null
          : { freq: noteToFreq(tones[idx % tones.length]), steps: 1 }
      );
      if (bassStyle === "kyoto") {
        const pat = [root, null, null, null, tones[2], null, null, null];
        const note = pat[s];
        bass.push(note ? { freq: noteToFreq(note), steps: 3 } : null);
      } else {
        const pat = [
          root,
          null,
          tones[2],
          null,
          root,
          null,
          tones[1],
          tones[2],
        ];
        const note = pat[s];
        bass.push(note ? { freq: noteToFreq(note), steps: 1 } : null);
      }
    }
  }
  return { arp, bass };
}

export const TRACK_IDS = [
  "gensokyo_breeze",
  "sakura_signal",
  "scarlet_waltz",
  "starlight_harbor",
  "kamogawa_moon",
  "neon_matsuri",
] as const;
export type TrackId = (typeof TRACK_IDS)[number];

export const SONGS: Record<TrackId, Score> = {
  gensokyo_breeze: (() => {
    const leadStr = `
      A5 - F5 - G5 - A5 - D6 - - - C6 - A5 -
      Bb5 - - - A5 - G5 - F5 - G5 - A5 - G5 F5
      E5 - G5 - C6 - Bb5 - A5 - G5 - F5 - E5 -
      F5 - G5 - A5 - - - .  .  D5 E5 F5 G5 A5 C6
      D6 - - - C6 - A5 - Bb5 - A5 - G5 - F5 -
      G5 - A5 - Bb5 - D6 - C6 - - - A5 - G5 -
      F5 - G5 - A5 - G5 F5 E5 - F5 - G5 - A5 -
      A5 - - - .  .  G5 A5 Bb5 A5 G5 F5 E5 - C#5 -
      D6 - - - E6 - F6 - E6 - D6 - C6 - A5 -
      Bb5 - C6 - D6 - C6 Bb5 A5 - - - F5 - A5 -
      C6 - - - D6 - E6 - D6 - C6 - Bb5 - G5 -
      A5 - Bb5 - C6 - Bb5 A5 G5 - - - E5 - G5 -
      F5 - A5 - D6 - C6 - Bb5 - A5 - G5 - F5 -
      G5 - Bb5 - D6 - F6 - E6 - - - C6 - A5 -
      Bb5 - A5 - G5 - F5 - E5 - G5 - A5 - C#6 -
      D6 - - - - - - - .  .  A5 G5 F5 E5 D5 C#5
    `;
    const subStr = `
      . . . . . . . . . . . . . . . .
      . . . . . . . . . . . . . . . .
      . . . . . . . . . . . . . . . .
      . . . . . . . . . . . . . . . .
      F5 - - - E5 - F5 - D5 - - - Bb4 - - -
      D5 - - - F5 - - - E5 - - - C5 - - -
      D5 - - - F5 - - - C#5 - - - E5 - - -
      E5 - - - . . . . . . . . . . . .
      A5 - - - C6 - D6 - C6 - A5 - F5 - - -
      F5 - A5 - Bb5 - A5 G5 F5 - - - D5 - F5 -
      G5 - - - Bb5 - C6 - Bb5 - G5 - E5 - - -
      F5 - G5 - A5 - G5 F5 E5 - - - C#5 - E5 -
      D5 - F5 - A5 - A5 - G5 - F5 - D5 - - -
      D5 - G5 - Bb5 - D6 - C6 - - - G5 - E5 -
      F5 - - - D5 - - - C#5 - E5 - G5 - A5 -
      A5 - - - - - - - . . . . . . . .
    `;
    const chords: [string, string, string[]][] = [
      ["D2", "D3", ["D4", "F4", "A4", "D5"]],
      ["Bb1", "Bb2", ["Bb3", "D4", "F4", "Bb4"]],
      ["C2", "C3", ["C4", "E4", "G4", "C5"]],
      ["D2", "D3", ["D4", "F4", "A4", "D5"]],
      ["Bb1", "Bb2", ["Bb3", "D4", "F4", "Bb4"]],
      ["C2", "C3", ["C4", "E4", "G4", "C5"]],
      ["D2", "D3", ["D4", "F4", "A4", "D5"]],
      ["A1", "A2", ["A3", "C#4", "E4", "A4"]],
      ["D2", "D3", ["D4", "F4", "A4", "D5"]],
      ["Bb1", "Bb2", ["Bb3", "D4", "F4", "Bb4"]],
      ["C2", "C3", ["C4", "E4", "G4", "C5"]],
      ["A1", "A2", ["A3", "C#4", "E4", "A4"]],
      ["Bb1", "Bb2", ["Bb3", "D4", "F4", "Bb4"]],
      ["G1", "G2", ["G3", "Bb3", "D4", "G4"]],
      ["Bb1", "Bb2", ["Bb3", "D4", "F4", "A4"]],
      ["A1", "A2", ["A3", "C#4", "E4", "A4"]],
    ];
    const { arp, bass } = expand16(
      chords,
      [0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 2, 3, 2, 1],
      "touhou"
    );
    return {
      title: "晴空下的幻想行进曲",
      bpm: 142,
      stepsPerBar: 16,
      leadWave: "zunpet",
      leadDecay: 0.36,
      loopsBeforeSwitch: 2,
      lead: parseTrack(leadStr),
      sub: parseTrack(subStr),
      arp,
      bass,
      drums: [
        "K",
        "H",
        "H",
        "H",
        "S",
        "H",
        "K",
        "H",
        "K",
        "H",
        "K",
        "H",
        "S",
        "H",
        "H",
        "S",
      ],
      fill: [
        "K",
        "H",
        "S",
        "H",
        "S",
        "S",
        "K",
        "S",
        "S",
        "H",
        "S",
        "S",
        "S",
        "S",
        "K",
        "S",
      ],
    };
  })(),

  sakura_signal: (() => {
    const leadStr = `
      E5 - A5 - B5 - C#6 - - - B5 - A5 - E5 -
      F#5 - A5 - B5 - A5 F#5 E5 - - - . . C#5 E5
      F#5 - G#5 - A5 - B5 - C#6 - - - B5 - A5 -
      B5 - - - . . A5 B5 C#6 B5 A5 G#5 F#5 E5 D5 C#5
      D5 - F#5 - A5 - B5 - C#6 - B5 - A5 - F#5 -
      G#5 - B5 - E6 - D6 - C#6 - - - A5 - E5 -
      F#5 - A5 - D6 - C#6 - B5 - A5 - G#5 - B5 -
      A5 - - - . . . . . . E5 F#5 A5 B5 C#6 D6
      E6 - - - D6 - C#6 - B5 - - - A5 - G#5 -
      A5 - B5 - C#6 - E6 - B5 - - - . . A5 B5
      C#6 - - - B5 - A5 - F#5 - A5 - D6 - C#6 -
      B5 - - - A5 - G#5 - E5 - - - . . E5 F#5
      A5 - B5 - C#6 - D6 - E6 - C#6 - A5 - E5 -
      F#5 - A5 - D6 - C#6 - B5 - - - E5 - G#5 -
      A5 - B5 - C#6 - B5 A5 B5 - C#6 - D6 - E6 -
      A5 - - - - - - - . . . . . . . .
    `;
    const subStr = `
      . . . . . . . . . . . . . . . .
      . . . . . . . . . . . . . . . .
      . . . . . . . . . . . . . . . .
      . . . . . . . . . . . . . . . .
      . . . . . . . . . . . . . . . .
      . . . . . . . . . . . . . . . .
      . . . . . . . . . . . . . . . .
      . . . . . . . . . . . . . . . .
      C#6 - - - B5 - A5 - G#5 - - - F#5 - E5 -
      F#5 - G#5 - A5 - C#6 - G#5 - - - . . F#5 G#5
      A5 - - - G#5 - F#5 - D5 - F#5 - B5 - A5 -
      G#5 - - - F#5 - E5 - B4 - - - . . . .
      F#5 - G#5 - A5 - B5 - C#6 - A5 - E5 - C#5 -
      D5 - F#5 - B5 - A5 - G#5 - - - B4 - E5 -
      F#5 - G#5 - A5 - G#5 F#5 G#5 - A5 - B5 - C#6 -
      C#6 - - - - - - - . . . . . . . .
    `;
    const chords: [string, string, string[]][] = [
      ["A1", "A2", ["A3", "C#4", "E4", "A4"]],
      ["D2", "D3", ["D4", "F#4", "A4", "C#5"]],
      ["F#1", "F#2", ["F#3", "A3", "C#4", "E4"]],
      ["E1", "E2", ["E3", "G#3", "B3", "E4"]],
      ["D2", "D3", ["D4", "F#4", "A4", "C#5"]],
      ["E1", "E2", ["E3", "G#3", "B3", "D4"]],
      ["B1", "B2", ["B3", "D4", "F#4", "A4"]],
      ["A1", "A2", ["A3", "C#4", "E4", "A4"]],
      ["D2", "D3", ["D4", "F#4", "A4", "C#5"]],
      ["E1", "E2", ["E3", "G#3", "B3", "D4"]],
      ["C#2", "C#3", ["C#4", "E4", "G#4", "B4"]],
      ["F#1", "F#2", ["F#3", "A3", "C#4", "E4"]],
      ["D2", "D3", ["D4", "F#4", "A4", "C#5"]],
      ["E1", "E2", ["E3", "G#3", "B3", "D4"]],
      ["B1", "B2", ["B3", "D4", "F#4", "A4"]],
      ["A1", "A2", ["A3", "C#4", "E4", "A4"]],
    ];
    const { arp, bass } = expand16(
      chords,
      [0, 2, 1, 3, 2, 3, 1, 2, 0, 2, 1, 3, 2, 1, 3, 2],
      "op"
    );
    return {
      title: "樱色电波物语",
      bpm: 138,
      stepsPerBar: 16,
      leadWave: "pulse25",
      leadDecay: 0.34,
      loopsBeforeSwitch: 2,
      lead: parseTrack(leadStr),
      sub: parseTrack(subStr),
      arp,
      bass,
      drums: [
        "K",
        ".",
        "H",
        "H",
        "S",
        ".",
        "H",
        "K",
        "K",
        ".",
        "H",
        ".",
        "S",
        ".",
        "K",
        "H",
      ],
      fill: [
        "K",
        ".",
        "S",
        ".",
        "K",
        "S",
        "S",
        ".",
        "S",
        "S",
        "K",
        "S",
        "S",
        "S",
        "S",
        "S",
      ],
    };
  })(),

  scarlet_waltz: (() => {
    const leadStr = `
      E6 - C6 - A5 - E5 - F5 - A5 - C6 - B5 A5
      G#5 - B5 - E6 - D6 - C6 - B5 - A5 - G#5 -
      A5 - C6 - E6 - D6 C6 B5 - D6 - F6 - E6 D6
      E6 - - - . . D6 C6 B5 A5 G#5 F5 E5 D5 C5 B4
      A4 - C5 - E5 - A5 - F5 - A5 - D6 - C6 -
      B5 - G#5 - E5 - B5 - C6 - A5 - E5 - A5 -
      F5 - A5 - D6 - E6 - F6 - E6 - D6 - C6 -
      B5 - - - E6 - - - G#5 - B5 - E6 - . .
      A5 - E6 - D6 C6 B5 A5 F5 - C6 - B5 A5 G5 F5
      D5 - A5 - G5 F5 E5 D5 E5 - G#5 - B5 - E6 -
      C6 - E6 - A6 - G6 F6 E6 - D6 - C6 - B5 -
      A5 - B5 - C6 - D6 - E6 - - - G#5 - B5 -
      A5 - C6 - F6 - E6 - D6 - C6 - B5 - A5 -
      G#5 - B5 - E6 - D6 - C6 - - - A5 - E5 -
      F5 - D6 - C6 - B5 - A5 - G#5 - B5 - G#5 -
      A5 - - - - - - - . . . . . . . .
    `;
    const subStr = `
      C6 - A5 - E5 - . . D5 - F5 - A5 - . .
      E5 - G#5 - B5 - . . A5 - G#5 - E5 - . .
      E5 - A5 - C6 - . . F5 - A5 - D6 - . .
      B5 - - - . . . . . . . . . . . .
      . . . . . . . . . . . . . . . .
      . . . . . . . . . . . . . . . .
      . . . . . . . . . . . . . . . .
      G#5 - - - B5 - - - E5 - G#5 - B5 - . .
      E5 - C6 - B5 A5 G5 E5 C5 - A5 - G5 F5 E5 C5
      A4 - F5 - E5 D5 C5 A4 B4 - E5 - G#5 - B5 -
      A5 - C6 - E6 - D6 C6 B5 - A5 - G#5 - E5 -
      F5 - G5 - A5 - B5 - B5 - - - E5 - G#5 -
      F5 - A5 - D6 - C6 - B5 - A5 - G#5 - F5 -
      E5 - G#5 - B5 - B5 - A5 - - - E5 - C5 -
      D5 - F5 - E5 - D5 - C5 - B4 - E5 - D5 -
      C5 - - - - - - - . . . . . . . .
    `;
    const chords: [string, string, string[]][] = [
      ["A1", "A2", ["A3", "C4", "E4", "A4"]],
      ["F1", "F2", ["F3", "A3", "C4", "F4"]],
      ["E1", "E2", ["E3", "G#3", "B3", "E4"]],
      ["A1", "A2", ["A3", "C4", "E4", "A4"]],
      ["A1", "A2", ["A3", "C4", "E4", "A4"]],
      ["D2", "D3", ["D4", "F4", "A4", "D5"]],
      ["E1", "E2", ["E3", "G#3", "B3", "E4"]],
      ["E1", "E2", ["E3", "G#3", "B3", "D4"]],
      ["A1", "A2", ["A3", "C4", "E4", "A4"]],
      ["F1", "F2", ["F3", "A3", "C4", "F4"]],
      ["D2", "D3", ["D4", "F4", "A4", "D5"]],
      ["E1", "E2", ["E3", "G#3", "B3", "E4"]],
      ["F1", "F2", ["F3", "A3", "C4", "F4"]],
      ["D2", "D3", ["D4", "F4", "A4", "D5"]],
      ["D2", "D3", ["D4", "F4", "A4", "C5"]],
      ["E1", "E2", ["E3", "G#3", "B3", "E4"]],
    ];
    const { arp, bass } = expand16(
      chords,
      [0, 3, 2, 1, 0, 2, 3, 2, 0, 3, 2, 1, 3, 2, 1, 0],
      "baroque"
    );
    return {
      title: "星夜红魔圆舞曲",
      bpm: 146,
      stepsPerBar: 16,
      leadWave: "zunpet",
      leadDecay: 0.3,
      loopsBeforeSwitch: 2,
      lead: parseTrack(leadStr),
      sub: parseTrack(subStr),
      arp,
      bass,
      drums: [
        "K",
        "H",
        "H",
        "K",
        "S",
        "H",
        "K",
        "H",
        "K",
        "H",
        "H",
        "K",
        "S",
        "H",
        "S",
        "H",
      ],
      fill: [
        "K",
        "S",
        "K",
        "S",
        "S",
        "S",
        "K",
        "K",
        "S",
        "S",
        "K",
        "S",
        "S",
        "S",
        "S",
        "S",
      ],
    };
  })(),

  starlight_harbor: (() => {
    const leadStr = `
      B5 - - - A5 - G5 - D6 - - - B5 - G5 -
      A5 - B5 - C6 - B5 A5 G5 - - - . . D5 G5
      A5 - - - B5 - C6 - D6 - - - C6 - B5 -
      A5 - - - . . G5 A5 B5 A5 G5 F#5 E5 - D5 -
      E5 - G5 - C6 - B5 - A5 - G5 - F#5 - D5 -
      G5 - B5 - D6 - C6 - B5 - - - G5 - D5 -
      E5 - G5 - A5 - B5 - C6 - B5 - A5 - G5 -
      A5 - - - . . B5 C6 D6 - - - . . . .
      E6 - - - D6 - C6 - B5 - - - A5 - G5 -
      A5 - B5 - C6 - B5 A5 G5 - - - D5 - G5 -
      A5 - B5 - C6 - D6 - E6 - D6 - C6 - B5 -
      A5 - - - G5 - F#5 - D5 - - - . . D5 E5
      G5 - A5 - B5 - C6 - D6 - B5 - G5 - D5 -
      E5 - G5 - C6 - B5 - A5 - - - F#5 - D5 -
      G5 - A5 - B5 - D6 - C6 - B5 - A5 - F#5 -
      G5 - - - - - - - . . . . . . . .
    `;
    const subStr = `
      . . . . . . . . . . . . . . . .
      . . . . . . . . . . . . . . . .
      . . . . . . . . . . . . . . . .
      . . . . . . . . . . . . . . . .
      . . . . . . . . . . . . . . . .
      . . . . . . . . . . . . . . . .
      . . . . . . . . . . . . . . . .
      . . . . . . . . . . . . . . . .
      C6 - - - B5 - A5 - G5 - - - F#5 - E5 -
      F#5 - G5 - A5 - G5 F#5 D5 - - - B4 - D5 -
      F#5 - G5 - A5 - B5 - C6 - B5 - A5 - G5 -
      F#5 - - - E5 - D5 - A4 - - - . . . .
      D5 - F#5 - G5 - A5 - B5 - G5 - D5 - B4 -
      C5 - E5 - A5 - G5 - F#5 - - - D5 - A4 -
      D5 - F#5 - G5 - B5 - A5 - G5 - F#5 - D5 -
      D5 - - - - - - - . . . . . . . .
    `;
    const chords: [string, string, string[]][] = [
      ["G1", "G2", ["G3", "B3", "D4", "G4"]],
      ["D2", "D3", ["D4", "F#4", "A4", "D5"]],
      ["E1", "E2", ["E3", "G3", "B3", "E4"]],
      ["D2", "D3", ["D4", "F#4", "A4", "C5"]],
      ["C2", "C3", ["C4", "E4", "G4", "B4"]],
      ["G1", "G2", ["G3", "B3", "D4", "G4"]],
      ["C2", "C3", ["C4", "E4", "G4", "B4"]],
      ["D2", "D3", ["D4", "F#4", "A4", "C5"]],
      ["C2", "C3", ["C4", "E4", "G4", "B4"]],
      ["G1", "G2", ["G3", "B3", "D4", "G4"]],
      ["A1", "A2", ["A3", "C4", "E4", "G4"]],
      ["D2", "D3", ["D4", "F#4", "A4", "C5"]],
      ["E1", "E2", ["E3", "G3", "B3", "D4"]],
      ["C2", "C3", ["C4", "E4", "G4", "B4"]],
      ["D2", "D3", ["D4", "F#4", "A4", "C5"]],
      ["G1", "G2", ["G3", "B3", "D4", "G4"]],
    ];
    const { arp, bass } = expand16(
      chords,
      [0, 1, 2, 3, 1, 2, 3, 2, 0, 1, 2, 3, 2, 1, 2, 3],
      "jrpg"
    );
    return {
      title: "海风与星空的旅途",
      bpm: 132,
      stepsPerBar: 16,
      leadWave: "pulse25",
      leadDecay: 0.44,
      loopsBeforeSwitch: 2,
      lead: parseTrack(leadStr),
      sub: parseTrack(subStr),
      arp,
      bass,
      drums: [
        "K",
        ".",
        "H",
        ".",
        "S",
        ".",
        "K",
        "H",
        "K",
        ".",
        "H",
        ".",
        "S",
        ".",
        "H",
        "H",
      ],
      fill: [
        "K",
        ".",
        "S",
        ".",
        "S",
        ".",
        "K",
        "S",
        "S",
        "H",
        "S",
        "S",
        "S",
        "S",
        "K",
        "S",
      ],
    };
  })(),

  kamogawa_moon: (() => {
    const leadStr = `
      A5 - B5 A5 G5 - E5 -   D5 - E5 G5 A5 - - -
      B5 - D6 - B5 - A5 G5   E5 - - - .  .  G5 A5
      B5 - A5 G5 E5 - D5 E5  G5 - A5 B5 A5 - - -
      G5 - E5 D5 E5 - G5 E5  D5 - - - .  .  A5 B5
      D6 - E6 D6 B5 - A5 -   G5 - A5 B5 D6 - - -
      E6 - D6 B5 A5 - G5 E5  A5 - - - .  .  B5 A5
      G5 - A5 B5 D6 - B5 A5  G5 - E5 D5 E5 - G5 -
      A5 - B5 A5 G5 - E5 -   D5 - - - .  .  .  .
    `;
    const chords: [string, string[]][] = [
      ["D2", ["D3", "A3", "D4", "E4"]],
      ["G2", ["G3", "B3", "D4", "A4"]],
      ["A2", ["A3", "D4", "E4", "A4"]],
      ["D2", ["D3", "A3", "D4", "E4"]],
      ["B2", ["B3", "D4", "F#4", "A4"]],
      ["G2", ["G3", "B3", "D4", "G4"]],
      ["E2", ["E3", "G3", "B3", "D4"]],
      ["A2", ["A3", "D4", "E4", "G4"]],
      ["G2", ["G3", "B3", "D4", "A4"]],
      ["A2", ["A3", "E4", "A4", "B4"]],
      ["B2", ["B3", "D4", "F#4", "A4"]],
      ["F#2", ["F#3", "A3", "D4", "E4"]],
      ["G2", ["G3", "B3", "D4", "A4"]],
      ["A2", ["A3", "D4", "E4", "G4"]],
      ["D2", ["D3", "A3", "D4", "E4"]],
      ["D2", ["D3", "A3", "D4", "E4"]],
    ];
    const { arp, bass } = expand8(
      chords,
      [0, 1, 2, 3, null, 2, 1, null],
      "kyoto"
    );
    return {
      title: "鸭川月影 · 五声古调",
      bpm: 94,
      stepsPerBar: 8,
      leadWave: "koto",
      leadDecay: 0.34,
      loopsBeforeSwitch: 2,
      lead: parseTrack(leadStr),
      sub: new Array(128).fill(null),
      arp,
      bass,
      drums: ["T", ".", "W", ".", ".", "T", ".", "W"],
    };
  })(),

  neon_matsuri: (() => {
    const leadStr = `
      E5 G5 C6 - B5 A5 G5 E5  F5 A5 G5 - E5 - C5 -
      D5 E5 F5 G5 A5 - G5 F5  E5 - - - .  .  G5 A5
      C6 - B5 A5 G5 - E5 C5   D5 F5 A5 - G5 - E5 -
      F5 G5 A5 B5 C6 - G5 E5  C5 - - - .  .  E5 G5
      A5 - C6 A5 G5 - E5 G5   F5 - A5 F5 E5 - C5 -
      D5 F5 A5 G5 F5 E5 D5 C5 G5 - - - .  .  A5 B5
      C6 - G5 E5 A5 - G5 E5   F5 E5 D5 E5 G5 - F5 D5
      E5 G5 C6 B5 A5 G5 E5 D5 C5 - - - .  .  .  .
    `;
    const chords: [string, string[]][] = [
      ["C3", ["C4", "E4", "G4", "B4"]],
      ["B2", ["B3", "D4", "G4", "B4"]],
      ["A2", ["A3", "C4", "E4", "G4"]],
      ["E2", ["E3", "G3", "B3", "D4"]],
      ["F2", ["F3", "A3", "C4", "E4"]],
      ["E2", ["E3", "G3", "C4", "E4"]],
      ["D2", ["D3", "F3", "A3", "C4"]],
      ["G2", ["G3", "B3", "D4", "F4"]],
      ["F2", ["F3", "A3", "C4", "E4"]],
      ["G2", ["G3", "B3", "D4", "F4"]],
      ["E2", ["E3", "G3", "B3", "D4"]],
      ["A2", ["A3", "C4", "E4", "G4"]],
      ["D2", ["D3", "F3", "A3", "C4"]],
      ["G2", ["G3", "B3", "D4", "F4"]],
      ["C3", ["C4", "E4", "G4", "C5"]],
      ["G2", ["G3", "B3", "D4", "F4"]],
    ];
    const { arp, bass } = expand8(
      chords,
      [null, 0, null, 2, null, 1, null, 3],
      "osaka"
    );
    return {
      title: "新世界夜祭节拍",
      bpm: 126,
      stepsPerBar: 8,
      leadWave: "pulse25",
      leadDecay: 0.28,
      loopsBeforeSwitch: 2,
      lead: parseTrack(leadStr),
      sub: new Array(128).fill(null),
      arp,
      bass,
      drums: ["K", "H", "S", "H", "K", "H", "S", "K"],
    };
  })(),
};
