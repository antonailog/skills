export type VoiceTestimonialItem = {
  id: string;
  name: string;
  role: string;
  quote: string;
  avatar: string;
  /** Duration in seconds for simulated audio playback */
  duration: number;
  /** Base harmonic pitch (Hz) for subtle synthesized voice cadence */
  baseFreq: number;
  /** Normalized bar heights (0.18 - 1.0) for 34 waveform bars */
  waveform: number[];
};

function makeWaveform(seed: number, count = 34): number[] {
  const bars: number[] = [];
  for (let i = 0; i < count; i++) {
    const x = Math.sin(seed * 13.7 + i * 1.91) * 43758.5453;
    const frac = x - Math.floor(x);
    const envelope = Math.sin(((i + 0.5) / count) * Math.PI);
    const v = 0.22 + frac * (0.45 + 0.35 * envelope);
    bars.push(Number(Math.min(1, Math.max(0.2, v)).toFixed(2)));
  }
  return bars;
}

type AvatarCfg = {
  bg1: string;
  bg2: string;
  skin: string;
  hair: string;
  shirt: string;
  longHair?: boolean;
  glasses?: boolean;
  beard?: boolean;
};

function makeAvatar(cfg: AvatarCfg): string {
  const { bg1, bg2, skin, hair, shirt, longHair, glasses, beard } = cfg;
  const backHair = longHair
    ? `<path d="M23 48 C23 22 77 22 77 48 L80 96 L20 96 Z" fill="${hair}"/>`
    : "";
  const topHair = longHair
    ? `<path d="M27 45 C30 22 70 22 73 45 C64 31 38 31 27 45 Z" fill="${hair}"/>`
    : `<path d="M29 44 C30 23 70 23 71 44 C64 33 52 30 39 34 C33 36 30 40 29 44 Z" fill="${hair}"/>`;
  const beardEl = beard
    ? `<path d="M35 55 C36 68 43 72 50 72 C57 72 64 68 65 55 C61 61 56 64 50 64 C44 64 39 61 35 55 Z" fill="${hair}" opacity="0.85"/>`
    : "";
  const glassesEl = glasses
    ? `<g fill="none" stroke="#18181b" stroke-width="1.8" opacity="0.82"><circle cx="42" cy="49" r="5"/><circle cx="58" cy="49" r="5"/><path d="M47 49 H53"/></g>`
    : "";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="100" height="100" fill="url(#g)"/>
    ${backHair}
    <path d="M18 102 C20 79 34 72 50 72 C66 72 80 79 82 102 Z" fill="${shirt}"/>
    <rect x="44" y="62" width="12" height="14" rx="5" fill="${skin}"/>
    <ellipse cx="50" cy="49" rx="18" ry="20.5" fill="${skin}"/>
    ${topHair}
    <circle cx="42" cy="49" r="1.9" fill="#18181b"/>
    <circle cx="58" cy="49" r="1.9" fill="#18181b"/>
    <path d="M44 58 Q50 62 56 58" fill="none" stroke="#3f2b22" stroke-width="1.5" stroke-linecap="round" opacity="0.65"/>
    ${beardEl}
    ${glassesEl}
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const VOICE_TESTIMONIALS: VoiceTestimonialItem[] = [
  {
    id: "ethan",
    name: "Ethan Smith",
    role: "Software Engineer",
    quote:
      "This component library is incredibly versatile. It saved me hours of development time. The voice testimonials are a brilliant addition!",
    avatar: makeAvatar({
      bg1: "#d4d4d8",
      bg2: "#a1a1aa",
      skin: "#ecc7ad",
      hair: "#27272a",
      shirt: "#18181b",
    }),
    duration: 9.2,
    baseFreq: 196,
    waveform: makeWaveform(1),
  },
  {
    id: "olivia",
    name: "Olivia Chen",
    role: "Product Manager",
    quote:
      "The seamless integration and intuitive design of these components are truly impressive. Our users love the new audio testimonials!",
    avatar: makeAvatar({
      bg1: "#cbd5e1",
      bg2: "#64748b",
      skin: "#f0cbb2",
      hair: "#1e1b18",
      shirt: "#0f172a",
      longHair: true,
    }),
    duration: 10.4,
    baseFreq: 247,
    waveform: makeWaveform(2),
  },
  {
    id: "liam",
    name: "Liam Johnson",
    role: "UX Designer",
    quote:
      "As a UX designer, I appreciate the attention to detail. The audio feature adds a new dimension to testimonials, making them more engaging.",
    avatar: makeAvatar({
      bg1: "#e4e4e7",
      bg2: "#a1a1aa",
      skin: "#f2cfb8",
      hair: "#3f2e21",
      shirt: "#18181b",
      glasses: true,
    }),
    duration: 11.0,
    baseFreq: 185,
    waveform: makeWaveform(3),
  },
  {
    id: "ava",
    name: "Ava Martinez",
    role: "Marketing Specialist",
    quote:
      "This library is a game-changer for our marketing efforts. The voice testimonials have significantly boosted our conversion rates!",
    avatar: makeAvatar({
      bg1: "#78716c",
      bg2: "#292524",
      skin: "#e3b695",
      hair: "#573924",
      shirt: "#1c1917",
      longHair: true,
    }),
    duration: 8.6,
    baseFreq: 262,
    waveform: makeWaveform(4),
  },
  {
    id: "noah",
    name: "Noah Williams",
    role: "Full Stack Developer",
    quote:
      "Developing with these components is a breeze. The documentation is clear, and the audio testimonials offer a unique user experience.",
    avatar: makeAvatar({
      bg1: "#94a3b8",
      bg2: "#475569",
      skin: "#c7936e",
      hair: "#1f1d1b",
      shirt: "#e2e8f0",
      beard: true,
    }),
    duration: 9.8,
    baseFreq: 174,
    waveform: makeWaveform(5),
  },
  {
    id: "sophia",
    name: "Sophia Brown",
    role: "Content Creator",
    quote:
      "The voice testimonial component is fantastic! It makes our content more dynamic and engaging. Highly recommend it to others.",
    avatar: makeAvatar({
      bg1: "#71717a",
      bg2: "#3f3f46",
      skin: "#efc7ac",
      hair: "#6b4c35",
      shirt: "#1e293b",
      longHair: true,
    }),
    duration: 8.4,
    baseFreq: 277,
    waveform: makeWaveform(6),
  },
  {
    id: "james",
    name: "James Davis",
    role: "Startup Founder",
    quote:
      "As a startup, efficiency is key. This component library provides high-quality, ready-to-use solutions. The audio testimonials are a standout.",
    avatar: makeAvatar({
      bg1: "#a1a1aa",
      bg2: "#52525b",
      skin: "#e8bfa3",
      hair: "#523a28",
      shirt: "#27272a",
    }),
    duration: 10.2,
    baseFreq: 190,
    waveform: makeWaveform(7),
  },
  {
    id: "benjamin",
    name: "Benjamin Miller",
    role: "Backend Engineer",
    quote:
      "Solid components and excellent performance. The voice testimonials integrate smoothly and provide a rich user experience.",
    avatar: makeAvatar({
      bg1: "#64748b",
      bg2: "#334155",
      skin: "#e5bea4",
      hair: "#2b2520",
      shirt: "#0f172a",
      beard: true,
    }),
    duration: 9.0,
    baseFreq: 165,
    waveform: makeWaveform(8),
  },
  {
    id: "chloe",
    name: "Chloe Park",
    role: "Design Systems Lead",
    quote:
      "Hearing real customer intonation alongside a concise quote builds trust faster than any static wall of text we have shipped.",
    avatar: makeAvatar({
      bg1: "#cbd5e1",
      bg2: "#94a3b8",
      skin: "#f1ccb4",
      hair: "#18181b",
      shirt: "#27272a",
      longHair: true,
      glasses: true,
    }),
    duration: 9.5,
    baseFreq: 254,
    waveform: makeWaveform(9),
  },
  {
    id: "lucas",
    name: "Lucas Meyer",
    role: "Indie Maker",
    quote:
      "Dropped this straight into our launch page. Visitors actually stick around to listen to two or three stories before signing up.",
    avatar: makeAvatar({
      bg1: "#d6d3d1",
      bg2: "#78716c",
      skin: "#ecc4a7",
      hair: "#6b5038",
      shirt: "#1c1917",
      beard: true,
    }),
    duration: 8.8,
    baseFreq: 182,
    waveform: makeWaveform(10),
  },
  {
    id: "priya",
    name: "Priya Patel",
    role: "Growth Lead",
    quote:
      "Interactive audio quotes doubled time-on-section in our A/B test. The dark card contrast makes every waveform bar pop.",
    avatar: makeAvatar({
      bg1: "#a8a29e",
      bg2: "#57534e",
      skin: "#b87f5a",
      hair: "#1c1917",
      shirt: "#18181b",
      longHair: true,
    }),
    duration: 9.6,
    baseFreq: 238,
    waveform: makeWaveform(11),
  },
  {
    id: "daniel",
    name: "Daniel Brooks",
    role: "Frontend Architect",
    quote:
      "Clean, responsive, and effortless to wire up with our own audio clips. Single-active playback keeps the experience super tidy.",
    avatar: makeAvatar({
      bg1: "#9ca3af",
      bg2: "#4b5563",
      skin: "#e9c1a6",
      hair: "#382c23",
      shirt: "#111827",
      glasses: true,
    }),
    duration: 10.1,
    baseFreq: 170,
    waveform: makeWaveform(12),
  },
];

/**
 * Lightweight subtle Web Audio cadence synth so clicking play gives soft tactile audio
 * without requiring external .mp3 files (falls back silently if AudioContext is blocked).
 */
export class VoicePreviewSynth {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;

  start(baseFreq: number) {
    this.stop();
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.ctx) this.ctx = new AudioCtx();
      if (this.ctx.state === "suspended") {
        void this.ctx.resume();
      }
      const notes = [1, 1.12, 1.25, 1.06, 1.33, 1.18, 0.94, 1.12];
      let step = 0;

      const pulse = () => {
        if (!this.ctx || this.ctx.state !== "running") return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(
          baseFreq * notes[step % notes.length],
          now,
        );
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(680, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.03, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.24);
        step += 1;
      };

      pulse();
      this.timer = window.setInterval(pulse, 280);
    } catch {
      // Ignore audio errors in headless or restricted environments
    }
  }

  stop() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }

  dispose() {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
