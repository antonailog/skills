export const semanticMotion = {
  duration: {
    fast: 0.12,
    standard: 0.2,
    considered: 0.34,
    feedback: 0.16,
    flash: 0.45,
    in: 0.18,
    out: 0.14,
    exit: 0.14,
  },
  ease: {
    default: [0.22, 1, 0.36, 1] as const,
    standard: [0.2, 0, 0, 1] as const,
    enter: [0.16, 1, 0.3, 1] as const,
    exit: [0.4, 0, 1, 1] as const,
    inOut: [0.4, 0, 0.2, 1] as const,
    outStrong: [0.16, 1, 0.3, 1] as const,
    drawer: [0.32, 0.72, 0, 1] as const,
  },
  spring: {
    snappy: { visualDuration: 0.24, bounce: 0.12 },
    morph: { visualDuration: 0.28, bounce: 0.08 },
    gentle: { visualDuration: 0.38, bounce: 0.04 },
  },
  stagger: {
    item: 0.03,
    line: 0.045,
    word: 0.025,
  },
  blur: {
    subtle: 3,
  },
  pressScale: 0.97,
} as const;
