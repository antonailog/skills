export interface Point {
  x: number;
  y: number;
}

export interface RectBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export interface SafeConeTriangle {
  /** 鼠标指针顶点（略微向远离目标边方向外扩几个像素，避免边界抖动） */
  apex: Point;
  /** 目标子菜单面向主菜单那条边的上端点 */
  topCorner: Point;
  /** 目标子菜单面向主菜单那条边的下端点 */
  bottomCorner: Point;
  /** 子菜单位于主菜单的哪一侧 */
  side: "right" | "left";
}

function crossSign(p1: Point, p2: Point, p3: Point): number {
  return (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
}

/**
 * 判断点 pt 是否位于三角形 (a, b, c) 内（含边界）
 */
export function isPointInTriangle(pt: Point, a: Point, b: Point, c: Point): boolean {
  const d1 = crossSign(pt, a, b);
  const d2 = crossSign(pt, b, c);
  const d3 = crossSign(pt, c, a);

  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(hasNeg && hasPos);
}

/**
 * 判断点 pt 是否位于矩形内（支持 padding 扩张）
 */
export function isPointInRect(pt: Point, rect: RectBox, pad = 0): boolean {
  return (
    pt.x >= rect.left - pad &&
    pt.x <= rect.right + pad &&
    pt.y >= rect.top - pad &&
    pt.y <= rect.bottom + pad
  );
}

/**
 * 根据指针位置与子菜单矩形，构建对角线防误触安全锥三角形
 */
export function buildSafeCone(
  anchor: Point,
  submenuRect: RectBox,
  side: "right" | "left",
  edgePadding = 8,
  apexBackOffset = 6,
): SafeConeTriangle {
  const edgeX = side === "right" ? submenuRect.left : submenuRect.right;
  const apexX = side === "right" ? anchor.x - apexBackOffset : anchor.x + apexBackOffset;

  return {
    apex: { x: apexX, y: anchor.y },
    topCorner: { x: edgeX, y: submenuRect.top - edgePadding },
    bottomCorner: { x: edgeX, y: submenuRect.bottom + edgePadding },
    side,
  };
}

/**
 * 判断新指针位置是否在向子菜单推进（或保持靠近）
 */
export function isMovingTowardSubmenu(
  prev: Point,
  next: Point,
  side: "right" | "left",
  tolerance = 2,
): boolean {
  if (side === "right") {
    return next.x >= prev.x - tolerance;
  }
  return next.x <= prev.x + tolerance;
}
