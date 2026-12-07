// 体育场数字孪生扇区数据与超椭圆碗状几何辅助函数

export type TierCategory = "premium" | "standard" | "value" | "soldout";
export type StandName = "Main Stand" | "North End" | "East Stand" | "South End";
export type LevelName = "Lower Tier" | "Middle Tier" | "Upper Tier";

export interface StadiumSector {
  id: string;
  code: number;
  stand: StandName;
  level: LevelName;
  levelIndex: 0 | 1 | 2;
  category: TierCategory;
  price: number;
  seatsLeft: number;
  capacity: number;
  thetaStart: number;
  thetaEnd: number;
  thetaMid: number;
}

export const CATEGORY_META: Record<
  TierCategory,
  { label: string; color: string; hoverColor: string; dotClass: string }
> = {
  premium: {
    label: "Premium",
    color: "#eab308",
    hoverColor: "#facc15",
    dotClass: "bg-amber-400",
  },
  standard: {
    label: "Standard",
    color: "#cf1359",
    hoverColor: "#f43f7d",
    dotClass: "bg-pink-600",
  },
  value: {
    label: "Value",
    color: "#2253d4",
    hoverColor: "#3b82f6",
    dotClass: "bg-blue-600",
  },
  soldout: {
    label: "Sold Out",
    color: "#4b515e",
    hoverColor: "#646c7c",
    dotClass: "bg-neutral-500",
  },
};

export const STANDS: StandName[] = ["Main Stand", "North End", "East Stand", "South End"];

export const TIER_RADII: {
  innerScale: number;
  outerScale: number;
  yInner: number;
  yOuter: number;
}[] = [
  { innerScale: 1.06, outerScale: 1.31, yInner: 0.14, yOuter: 0.56 },
  { innerScale: 1.34, outerScale: 1.59, yInner: 0.65, yOuter: 1.18 },
  { innerScale: 1.62, outerScale: 1.92, yInner: 1.28, yOuter: 1.98 },
];

// 超椭圆点计算：|x/a|^n + |z/b|^n = 1（还原欧式足球场圆角矩形碗状外形）
export function superellipsePoint(theta: number, scale: number, a = 2.65, b = 1.92, exp = 3.2): [number, number] {
  const ct = Math.cos(theta);
  const st = Math.sin(theta);
  const p = 2 / exp;
  const x = Math.sign(ct) * Math.pow(Math.abs(ct), p) * a * scale;
  const z = Math.sign(st) * Math.pow(Math.abs(st), p) * b * scale;
  return [x, z];
}

// 角度分区映射到 4 大看台
function standForTheta(theta: number): StandName {
  // 标准化到 [0, 2π)
  const t = ((theta % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  if (t >= Math.PI * 0.22 && t < Math.PI * 0.78) return "Main Stand";
  if (t >= Math.PI * 0.78 && t < Math.PI * 1.22) return "North End";
  if (t >= Math.PI * 1.22 && t < Math.PI * 1.78) return "East Stand";
  return "South End";
}

function buildSectors(): StadiumSector[] {
  const sectors: StadiumSector[] = [];
  const counts: [number, number, number] = [14, 16, 18]; // 共 48 个扇区
  const levelNames: LevelName[] = ["Lower Tier", "Middle Tier", "Upper Tier"];

  // 固定 8 个 Sold Out 扇区索引（对齐参考图 "8 sectors full"）
  const soldOutSet = new Set([
    "0-3",
    "0-10",
    "1-1",
    "1-8",
    "1-13",
    "2-2",
    "2-11",
    "2-16",
  ]);

  for (let li = 0; li < 3; li++) {
    const count = counts[li];
    const step = (Math.PI * 2) / count;
    const gap = 0.036; // 扇区间混凝土楼梯通道缝隙
    for (let si = 0; si < count; si++) {
      const thetaStart = si * step + gap * 0.5;
      const thetaEnd = (si + 1) * step - gap * 0.5;
      const thetaMid = (thetaStart + thetaEnd) * 0.5;
      const stand = standForTheta(thetaMid);
      const key = `${li}-${si}`;
      const code = (li + 1) * 100 + si + 1;

      let category: TierCategory;
      let price: number;

      // 让 Sector 314（li=2, si=13）成为 Best Value (€77 · Upper Tier · East Stand)
      if (li === 2 && si === 13) {
        category = "value";
        price = 77;
      } else if (soldOutSet.has(key)) {
        category = "soldout";
        price = li === 0 ? 148 : li === 1 ? 105 : 64;
      } else if (li === 0 && (stand === "Main Stand" || stand === "East Stand") && (si === 2 || si === 4 || si === 9 || si === 11)) {
        category = "premium";
        price = 178 + ((si * 17) % 58); // 最高 ~236
      } else if (li === 0 || li === 1) {
        category = "standard";
        price = li === 0 ? 112 + ((si * 13) % 44) : 82 + ((si * 11) % 38);
      } else {
        category = "value";
        price = 38 + ((si * 9) % 44);
      }

      const isSector314 = code === 314;
      const capacity = li === 0 ? 1450 : li === 1 ? 1620 : 1840;
      const seatsLeft =
        category === "soldout"
          ? 0
          : isSector314
            ? 246
            : Math.max(36, Math.round(capacity * (0.06 + ((si * 7 + li * 3) % 9) * 0.015)));

      sectors.push({
        id: `sec-${code}`,
        code,
        stand: isSector314 ? "East Stand" : stand,
        level: levelNames[li],
        levelIndex: li as 0 | 1 | 2,
        category,
        price,
        seatsLeft,
        capacity,
        thetaStart,
        thetaEnd,
        thetaMid,
      });
    }
  }

  return sectors;
}

export const STADIUM_SECTORS: StadiumSector[] = buildSectors();

export const DAILY_SALES_BARS = [
  24, 32, 28, 36, 48, 62, 56, 40, 38, 44, 52, 68, 76, 60, 50, 42, 54, 62, 70, 96, 58,
];
