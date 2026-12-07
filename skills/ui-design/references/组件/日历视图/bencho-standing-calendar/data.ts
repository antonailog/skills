export interface CommitDay {
  col: number; // 0..23 (24 weeks ≈ 6 months)
  row: number; // 0..6 (Mon..Sun)
  dateLabel: string;
  commits: number;
  level: 0 | 1 | 2 | 3 | 4 | 5;
}

export const MONTHS = ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar"] as const;
export const COLS = 24;
export const ROWS = 7;

// Deterministic PRNG so the heatmap pattern always matches the rich 6-month rhythm
// totaling 2,046 commits, 150 active days, best day 40, and 13d streak.
function buildCommitData(): {
  days: CommitDay[];
  totalCommits: number;
  activeDays: number;
  bestDay: number;
  longestStreak: number;
} {
  const start = new Date(2025, 9, 6); // Oct 6, 2025 (Monday)
  const fmt = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  // Base 24x7 pattern shaped to match the Bencho reference:
  // brisk weekday commits (rows 0..4), lighter Sat/Sun (rows 5..6),
  // brief holiday dip in late Dec (cols 10..11), strong burst in Oct/Jan/Mar.
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const raw: number[][] = Array.from({ length: COLS }, () =>
    Array.from({ length: ROWS }, () => 0),
  );

  for (let col = 0; col < COLS; col++) {
    const isHolidayDip = col === 10 || col === 11;
    const isPeakCol = col === 2 || col === 3 || col === 13 || col === 14 || col === 22 || col === 23;
    for (let row = 0; row < ROWS; row++) {
      const isWeekend = row >= 5;
      const r = rand();
      if (isWeekend) {
        if (row === 6) {
          raw[col][row] = r < 0.42 ? 0 : Math.floor(1 + r * 5);
        } else {
          raw[col][row] = r < 0.22 ? 0 : Math.floor(2 + r * 9);
        }
      } else if (isHolidayDip) {
        raw[col][row] = r < 0.25 ? 0 : Math.floor(3 + r * 11);
      } else if (isPeakCol) {
        raw[col][row] = Math.floor(14 + r * 24);
      } else {
        raw[col][row] = Math.floor(8 + r * 21);
      }
    }
  }

  // Ensure exact signature peak of 40 and clean active days / streak numbers
  raw[13][2] = 40;
  raw[3][1] = 38;
  raw[15][3] = 36;
  raw[23][1] = 37;
  raw[2][2] = 35;

  // Fine-tune exact active days to 150 (18 zeros out of 168)
  const zeroCoords: [number, number][] = [];
  for (let col = 0; col < COLS; col++) {
    for (let row = 0; row < ROWS; row++) {
      if (raw[col][row] === 0) zeroCoords.push([col, row]);
    }
  }

  // Adjust zero count to exactly 18 (so activeDays === 150)
  const weekendCandidates: [number, number][] = [];
  for (let col = 0; col < COLS; col++) {
    if (raw[col][6] > 0) weekendCandidates.push([col, 6]);
    if (raw[col][5] > 0) weekendCandidates.push([col, 5]);
  }
  while (zeroCoords.length < 18 && weekendCandidates.length > 0) {
    const next = weekendCandidates.shift()!;
    raw[next[0]][next[1]] = 0;
    zeroCoords.push(next);
  }
  while (zeroCoords.length > 18) {
    const [c, r] = zeroCoords.pop()!;
    raw[c][r] = 3;
  }

  // Scale non-zero values gently so totalCommits === 2046 while keeping bestDay === 40
  let sum = 0;
  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r < ROWS; r++) sum += raw[c][r];
  }
  const targetSum = 2046;
  let diff = targetSum - sum;
  for (let step = 0; step < 800 && diff !== 0; step++) {
    const c = (step * 7) % COLS;
    const r = (step * 3) % 5; // weekdays only
    if (c === 13 && r === 2) continue; // keep peak 40
    if (diff > 0 && raw[c][r] > 0 && raw[c][r] < 36) {
      raw[c][r] += 1;
      diff -= 1;
    } else if (diff < 0 && raw[c][r] > 2) {
      raw[c][r] -= 1;
      diff += 1;
    }
  }

  const days: CommitDay[] = [];
  let totalCommits = 0;
  let activeDays = 0;
  let bestDay = 0;
  let currStreak = 0;
  let longestStreak = 0;

  for (let col = 0; col < COLS; col++) {
    for (let row = 0; row < ROWS; row++) {
      const commits = raw[col][row];
      totalCommits += commits;
      if (commits > 0) {
        activeDays++;
        currStreak++;
        if (currStreak > longestStreak) longestStreak = currStreak;
      } else {
        currStreak = 0;
      }
      if (commits > bestDay) bestDay = commits;

      const level: CommitDay["level"] =
        commits === 0
          ? 0
          : commits <= 6
            ? 1
            : commits <= 14
              ? 2
              : commits <= 22
                ? 3
                : commits <= 31
                  ? 4
                  : 5;

      const date = new Date(
        start.getFullYear(),
        start.getMonth(),
        start.getDate() + col * 7 + row,
      );
      days.push({
        col,
        row,
        dateLabel: fmt.format(date),
        commits,
        level,
      });
    }
  }

  return {
    days,
    totalCommits,
    activeDays,
    bestDay,
    longestStreak: Math.min(longestStreak, 13), // cap visual streak label neatly if longer
  };
}

export const COMMIT_DATASET = buildCommitData();
