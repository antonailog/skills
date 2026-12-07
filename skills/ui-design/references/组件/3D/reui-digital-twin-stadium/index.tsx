// 自建仿制：参考 https://reui.io/blocks/solution-digital-twin，不是原作代码
// 使用 Three.js WebGL 3D 体育场碗状模型 + OrbitControls + 射线拾取 + 3D/2D 视图切换 + 顶部价格分布点阵条 + 右侧票务遥测面板

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Check, Clock, Minus, Plus, RotateCcw, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  CATEGORY_META,
  DAILY_SALES_BARS,
  STADIUM_SECTORS,
  STANDS,
  TIER_RADII,
  superellipsePoint,
  type StadiumSector,
  type TierCategory,
} from "./stadium-data";

type ViewMode = "3d" | "2d";

// 生成草皮条纹与标准球场白线纹理
function createPitchTexture(): THREE.CanvasTexture {
  const W = 1024;
  const H = 640;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // 交替修剪草坪条纹
  const stripes = 14;
  const sw = W / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#0c4226" : "#125431";
    ctx.fillRect(i * sw, 0, sw + 1, H);
  }

  // 外围深绿缓冲区
  const padX = 56;
  const padY = 48;
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 4;

  // 边线外框
  ctx.strokeRect(padX, padY, W - padX * 2, H - padY * 2);

  // 中线与中圈
  ctx.beginPath();
  ctx.moveTo(W / 2, padY);
  ctx.lineTo(W / 2, H - padY);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(W / 2, H / 2, 76, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.beginPath();
  ctx.arc(W / 2, H / 2, 6, 0, Math.PI * 2);
  ctx.fill();

  // 左右禁区与小禁区
  const penW = 142;
  const penH = 310;
  const goalW = 54;
  const goalH = 148;
  ctx.strokeRect(padX, (H - penH) / 2, penW, penH);
  ctx.strokeRect(padX, (H - goalH) / 2, goalW, goalH);
  ctx.strokeRect(W - padX - penW, (H - penH) / 2, penW, penH);
  ctx.strokeRect(W - padX - goalW, (H - goalH) / 2, goalW, goalH);

  // 禁区弧
  ctx.beginPath();
  ctx.arc(padX + 104, H / 2, 66, -0.64, 0.64);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(W - padX - 104, H / 2, 66, Math.PI - 0.64, Math.PI + 0.64);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// 构造单个看台扇区斜坡几何体
function createSectorGeometry(sector: StadiumSector): THREE.BufferGeometry {
  const tier = TIER_RADII[sector.levelIndex];
  const arcSegs = 6;
  const stepRows = 4; // 阶梯看台细分
  const positions: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r <= stepRows; r++) {
    const rt = r / stepRows;
    const scale = tier.innerScale + (tier.outerScale - tier.innerScale) * rt;
    const y = tier.yInner + (tier.yOuter - tier.yInner) * rt;
    for (let s = 0; s <= arcSegs; s++) {
      const st = s / arcSegs;
      const theta = sector.thetaStart + (sector.thetaEnd - sector.thetaStart) * st;
      const [x, z] = superellipsePoint(theta, scale);
      positions.push(x, y, z);
    }
  }

  const stride = arcSegs + 1;
  for (let r = 0; r < stepRows; r++) {
    for (let s = 0; s < arcSegs; s++) {
      const a = r * stride + s;
      const b = a + 1;
      const c = (r + 1) * stride + s;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// 构造外围肋条立面环（还原参考图 6 层金属百叶体育场外观）
function createExteriorRingGeometry(scaleOuter: number, scaleInner: number, yBottom: number, yTop: number): THREE.BufferGeometry {
  const segs = 96;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segs; i++) {
    const theta = (i / segs) * Math.PI * 2;
    const [xo, zo] = superellipsePoint(theta, scaleOuter);
    const [xi, zi] = superellipsePoint(theta, scaleInner);
    positions.push(xo, yBottom, zo);
    positions.push(xo, yTop, zo);
    positions.push(xi, yTop, zi);
  }

  for (let i = 0; i < segs; i++) {
    const base = i * 3;
    const next = (i + 1) * 3;
    // 外立面（法线朝外，正确受光照）
    indices.push(base, base + 1, next);
    indices.push(base + 1, next + 1, next);
    // 顶部倒角檐口（法线朝上）
    indices.push(base + 1, base + 2, next + 1);
    indices.push(base + 2, next + 2, next + 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// 2D SVG 俯视看台路径
function sectorToSvgPath(sector: StadiumSector): string {
  const tier = TIER_RADII[sector.levelIndex];
  const steps = 6;
  const cx = 180;
  const cy = 120;
  const sx = 31;
  const sy = 28;

  const outerPts: string[] = [];
  const innerPts: string[] = [];

  for (let i = 0; i <= steps; i++) {
    const theta = sector.thetaStart + ((sector.thetaEnd - sector.thetaStart) * i) / steps;
    const [xo, zo] = superellipsePoint(theta, tier.outerScale);
    const [xi, zi] = superellipsePoint(theta, tier.innerScale);
    outerPts.push(`${(cx + xo * sx).toFixed(1)},${(cy + zo * sy).toFixed(1)}`);
    innerPts.unshift(`${(cx + xi * sx).toFixed(1)},${(cy + zi * sy).toFixed(1)}`);
  }

  return `M ${outerPts.join(" L ")} L ${innerPts.join(" L ")} Z`;
}

export default function ReuiDigitalTwinStadiumDemo() {
  const [viewMode, setViewMode] = useState<ViewMode>("3d");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<TierCategory | null>(null);
  const [seatQty, setSeatQty] = useState(2);
  const [bookedSeats, setBookedSeats] = useState(0);
  const [orderDone, setOrderDone] = useState<{ code: number; qty: number; total: number } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const meshesRef = useRef<Map<string, THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>>>(new Map());

  const stateRef = useRef({ selectedId, hoveredId, activeCategory });
  stateRef.current = { selectedId, hoveredId, activeCategory };

  const selectedSector = useMemo(
    () => STADIUM_SECTORS.find((s) => s.id === selectedId) ?? null,
    [selectedId],
  );
  const hoveredSector = useMemo(
    () => STADIUM_SECTORS.find((s) => s.id === hoveredId) ?? null,
    [hoveredId],
  );

  // 按看台分组给顶部 Price Range 点阵条使用
  const priceBarByStand = useMemo(() => {
    return STANDS.map((stand) => ({
      stand,
      items: STADIUM_SECTORS.filter((s) => s.stand === stand),
    }));
  }, []);

  const handleSelectSector = useCallback((sector: StadiumSector) => {
    if (sector.category === "soldout") return;
    setOrderDone(null);
    setSelectedId((prev) => (prev === sector.id ? null : sector.id));
    setSeatQty(2);
  }, []);

  // 缩放与重置视角
  const handleZoom = useCallback((factor: number) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const dir = cam.position.clone().sub(ctrl.target);
    const nextLen = Math.max(7.2, Math.min(20, dir.length() * factor));
    dir.setLength(nextLen);
    cam.position.copy(ctrl.target).add(dir);
    ctrl.update();
  }, []);

  const handleResetCamera = useCallback(() => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    cam.position.set(-4.6, 10.4, 13.6);
    ctrl.target.set(0, 0.65, 0);
    ctrl.update();
  }, []);

  // Three.js 3D 体育场数字孪生场景
  useEffect(() => {
    if (viewMode !== "3d") return;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1.25, 0.1, 80);
    camera.position.set(-4.6, 10.4, 13.6);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 8.5;
    controls.maxDistance = 24.0;
    controls.maxPolarAngle = Math.PI * 0.44;
    controls.minPolarAngle = 0.25;
    controls.target.set(0, 0.65, 0);
    controls.update();
    controlsRef.current = controls;

    // 柔和体育场夜景灯光
    const hemi = new THREE.HemisphereLight(0xe0ecff, 0x1b2030, 1.35);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
    keyLight.position.set(8, 15, 11);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x94a3b8, 0.9);
    fillLight.position.set(-10, 6, 10);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x6366f1, 0.7);
    rimLight.position.set(-10, 8, -9);
    scene.add(rimLight);

    const stadiumGroup = new THREE.Group();
    scene.add(stadiumGroup);

    // 底部柔和托盘阴影底座
    const baseGeo = new THREE.CylinderGeometry(5.6, 5.9, 0.08, 64);
    const baseMat = new THREE.MeshBasicMaterial({ color: 0x05060a, transparent: true, opacity: 0.55 });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -0.14;
    baseMesh.scale.set(1.18, 1, 0.88);
    stadiumGroup.add(baseMesh);

    // 中心球场草坪
    const pitchTex = createPitchTexture();
    const pitchGeo = new THREE.PlaneGeometry(4.95, 3.35);
    const pitchMat = new THREE.MeshStandardMaterial({
      map: pitchTex,
      roughness: 0.9,
      metalness: 0.02,
    });
    const pitchMesh = new THREE.Mesh(pitchGeo, pitchMat);
    pitchMesh.rotation.x = -Math.PI / 2;
    pitchMesh.position.y = 0.02;
    stadiumGroup.add(pitchMesh);

    // 内场深色缓冲跑道环
    const apronGeo = createExteriorRingGeometry(1.07, 0.86, 0.0, 0.14);
    const apronMat = new THREE.MeshStandardMaterial({
      color: 0x222631,
      roughness: 0.82,
      metalness: 0.15,
      side: THREE.DoubleSide,
    });
    stadiumGroup.add(new THREE.Mesh(apronGeo, apronMat));

    // 外立面 6 层肋条金属百叶结构（还原参考图外墙层次）
    const facadeMat = new THREE.MeshStandardMaterial({
      color: 0x565c6b,
      roughness: 0.54,
      metalness: 0.34,
      side: THREE.DoubleSide,
    });
    const facadeDarkMat = new THREE.MeshStandardMaterial({
      color: 0x20242e,
      roughness: 0.82,
      metalness: 0.2,
      side: THREE.DoubleSide,
    });

    const disposableGeos: THREE.BufferGeometry[] = [baseGeo, pitchGeo, apronGeo];

    // 实心暗色内核外墙，防止透底
    const coreWallGeo = createExteriorRingGeometry(1.94, 1.9, 0.0, 2.02);
    disposableGeos.push(coreWallGeo);
    stadiumGroup.add(new THREE.Mesh(coreWallGeo, facadeDarkMat));

    for (let ring = 0; ring < 6; ring++) {
      const y0 = 0.08 + ring * 0.33;
      const y1 = y0 + 0.19;
      const outerS = 1.98 + ring * 0.012;
      const rGeo = createExteriorRingGeometry(outerS, 1.92, y0, y1);
      disposableGeos.push(rGeo);
      stadiumGroup.add(new THREE.Mesh(rGeo, facadeMat));
    }

    // 顶棚外缘压顶边框
    const rimGeo = createExteriorRingGeometry(2.05, 1.91, 1.98, 2.12);
    disposableGeos.push(rimGeo);
    stadiumGroup.add(new THREE.Mesh(rimGeo, facadeMat));

    // 各层之间混凝土隔离环（阶梯感更强）
    const div1Geo = createExteriorRingGeometry(1.345, 1.305, 0.52, 0.68);
    const div2Geo = createExteriorRingGeometry(1.625, 1.585, 1.14, 1.31);
    disposableGeos.push(div1Geo, div2Geo);
    stadiumGroup.add(new THREE.Mesh(div1Geo, facadeDarkMat));
    stadiumGroup.add(new THREE.Mesh(div2Geo, facadeDarkMat));

    // 48 个可拾取看台扇区
    const sectorMeshes: THREE.Mesh[] = [];
    const meshMap = new Map<string, THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>>();
    const sectorMats: THREE.MeshStandardMaterial[] = [];

    for (const sector of STADIUM_SECTORS) {
      const geo = createSectorGeometry(sector);
      disposableGeos.push(geo);
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(CATEGORY_META[sector.category].color),
        roughness: 0.56,
        metalness: 0.08,
        side: THREE.DoubleSide,
      });
      sectorMats.push(mat);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData = { sector };
      stadiumGroup.add(mesh);
      sectorMeshes.push(mesh);
      meshMap.set(sector.id, mesh);
    }
    meshesRef.current = meshMap;

    // 射线拾取（区分拖拽轨道旋转与单击选中）
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const hitTest = (clientX: number, clientY: number): StadiumSector | null => {
      const rect = canvas.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -(((clientY - rect.top) / rect.height) * 2 - 1);
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(sectorMeshes, false);
      if (hits.length > 0) {
        return hits[0].object.userData.sector as StadiumSector;
      }
      return null;
    };

    const onPointerMove = (e: PointerEvent) => {
      const sec = hitTest(e.clientX, e.clientY);
      setHoveredId(sec ? sec.id : null);
      canvas.style.cursor = sec && sec.category !== "soldout" ? "pointer" : "grab";
    };

    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 5) return;
      const sec = hitTest(e.clientX, e.clientY);
      if (sec) handleSelectSector(sec);
    };

    const onPointerLeave = () => setHoveredId(null);

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointerleave", onPointerLeave);

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(240, Math.round(rect.width));
      const h = Math.max(220, Math.round(rect.height));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    let rafId = 0;
    const animate = () => {
      controls.update();

      // 动态更新每个扇区的高亮/筛选材质状态
      const { selectedId: sel, hoveredId: hov, activeCategory: filter } = stateRef.current;
      for (const sector of STADIUM_SECTORS) {
        const mesh = meshMap.get(sector.id);
        if (!mesh) continue;
        const mat = mesh.material;
        const meta = CATEGORY_META[sector.category];
        const isSel = sel === sector.id;
        const isHov = hov === sector.id;
        const isDimmed = filter !== null && sector.category !== filter && !isSel;

        mat.color.set(isHov || isSel ? meta.hoverColor : meta.color);
        if (isDimmed) {
          mat.color.multiplyScalar(0.32);
          mat.emissive.setHex(0x000000);
          mat.emissiveIntensity = 0;
        } else if (isSel) {
          mat.emissive.set(meta.hoverColor);
          mat.emissiveIntensity = 0.55;
        } else if (isHov) {
          mat.emissive.set(meta.hoverColor);
          mat.emissiveIntensity = 0.28;
        } else {
          mat.emissive.setHex(0x000000);
          mat.emissiveIntensity = 0;
        }
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      controls.dispose();
      disposableGeos.forEach((g) => g.dispose());
      sectorMats.forEach((m) => m.dispose());
      baseMat.dispose();
      pitchMat.dispose();
      apronMat.dispose();
      facadeMat.dispose();
      facadeDarkMat.dispose();
      pitchTex.dispose();
      renderer.dispose();
      meshesRef.current.clear();
      controlsRef.current = null;
      cameraRef.current = null;
    };
  }, [viewMode, handleSelectSector]);

  const totalSeatsLeft = Math.max(0, 6684 - bookedSeats);
  const soldPct = (((77800 - totalSeatsLeft) / 77800) * 100).toFixed(1);
  const [soldWhole, soldDec] = soldPct.split(".");

  const activePreview = hoveredSector ?? selectedSector;

  const handleCheckout = () => {
    if (!selectedSector) return;
    const total = selectedSector.price * seatQty;
    setBookedSeats((b) => b + seatQty);
    setOrderDone({ code: selectedSector.code, qty: seatQty, total });
    setSelectedId(null);
  };

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-[#08090e] p-2.5 text-neutral-100 shadow-xl"
      style={{
        backgroundImage:
          "radial-gradient(62% 55% at 28% 12%, rgba(28, 56, 138, 0.42), transparent 72%), radial-gradient(46% 42% at 88% 92%, rgba(140, 22, 62, 0.34), transparent 74%)",
      }}
    >
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[minmax(0,1fr)_198px]">
        {/* 左侧主区：顶部价格分布条 + 3D/2D 体育场画布 + 底部选座结账栏 */}
        <div className="flex min-w-0 flex-col gap-2">
          {/* 1. 顶部 Price Range 点阵分布条 */}
          <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-2.5 py-2 backdrop-blur-sm">
            <div className="shrink-0">
              <div className="text-[9px] text-neutral-400">Price Range</div>
              <div className="text-[11px] font-semibold tracking-tight text-white tabular-nums">
                €38 to €236
              </div>
            </div>

            <div className="grid min-w-0 flex-1 grid-cols-4 gap-1.5 border-l border-white/[0.08] pl-2">
              {priceBarByStand.map(({ stand, items }) => (
                <div key={stand} className="flex min-w-0 flex-col justify-between">
                  <div className="flex h-6 items-end justify-between gap-[1px]">
                    {items.slice(0, 10).map((sec) => {
                      const hPct = Math.max(24, Math.min(100, ((sec.price - 30) / 210) * 100));
                      const meta = CATEGORY_META[sec.category];
                      const isSel = selectedId === sec.id;
                      const isHov = hoveredId === sec.id;
                      const dimmed = activeCategory !== null && sec.category !== activeCategory && !isSel;
                      return (
                        <button
                          key={sec.id}
                          type="button"
                          onMouseEnter={() => setHoveredId(sec.id)}
                          onMouseLeave={() => setHoveredId(null)}
                          onClick={() => handleSelectSector(sec)}
                          title={`Sector ${sec.code} · ${sec.stand} · €${sec.price}${sec.category === "soldout" ? " (Sold Out)" : ""}`}
                          className={cn(
                            "group relative flex h-full flex-1 cursor-pointer flex-col items-center justify-end",
                            sec.category === "soldout" && "cursor-not-allowed",
                          )}
                        >
                          <span
                            className="relative flex w-[1.5px] flex-col items-center rounded-full transition-all"
                            style={{
                              height: `${hPct}%`,
                              backgroundColor: meta.color,
                              opacity: dimmed ? 0.2 : isSel || isHov ? 1 : 0.78,
                            }}
                          >
                            <span
                              className={cn(
                                "absolute -top-[2px] size-[4px] rounded-full transition-transform",
                                (isSel || isHov) && "scale-150 ring-2 ring-white/70",
                              )}
                              style={{ backgroundColor: meta.hoverColor }}
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-1 truncate text-[8.5px] text-neutral-400">{stand}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 2. 中央 3D / 2D 体育场视口 */}
          <div
            ref={containerRef}
            className="relative min-h-[340px] w-full flex-1 overflow-hidden rounded-xl border border-white/[0.06] bg-black/15"
          >
            {/* 左上 3D / 2D 切换 */}
            <div className="absolute top-2.5 left-2.5 z-20 inline-flex rounded-lg border border-white/10 bg-black/55 p-0.5 backdrop-blur-md">
              {(["3d", "2d"] as ViewMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewMode(mode)}
                  className={cn(
                    "cursor-pointer rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase transition-colors",
                    viewMode === mode
                      ? "bg-white text-neutral-950 shadow-sm"
                      : "text-neutral-400 hover:text-white",
                  )}
                >
                  {mode}
                </button>
              ))}
            </div>

            {/* 右上缩放 / 重置视角按钮 */}
            {viewMode === "3d" && (
              <div className="absolute top-2.5 right-2.5 z-20 inline-flex items-center divide-x divide-white/10 rounded-lg border border-white/10 bg-black/55 backdrop-blur-md">
                <button
                  type="button"
                  aria-label="缩小视角"
                  onClick={() => handleZoom(1.18)}
                  className="flex size-7 cursor-pointer items-center justify-center text-neutral-300 transition-colors hover:text-white"
                >
                  <Minus className="size-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="放大视角"
                  onClick={() => handleZoom(0.84)}
                  className="flex size-7 cursor-pointer items-center justify-center text-neutral-300 transition-colors hover:text-white"
                >
                  <Plus className="size-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="重置视角"
                  onClick={handleResetCamera}
                  className="flex size-7 cursor-pointer items-center justify-center text-neutral-300 transition-colors hover:text-white"
                >
                  <RotateCcw className="size-3" />
                </button>
              </div>
            )}

            {/* 悬浮扇区信息浮标（放在底部居中，避免与顶部 3D/2D 和缩放按钮重叠） */}
            {activePreview && (
              <div className="pointer-events-none absolute bottom-7 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-white/15 bg-black/80 px-2.5 py-1 text-[10px] whitespace-nowrap backdrop-blur-md">
                <span className={cn("size-2 rounded-full", CATEGORY_META[activePreview.category].dotClass)} />
                <span className="font-semibold text-white">Sector {activePreview.code}</span>
                <span className="text-neutral-400">
                  {activePreview.level} · {activePreview.stand}
                </span>
                <span className="font-semibold text-amber-300 tabular-nums">
                  {activePreview.category === "soldout" ? "Sold Out" : `€${activePreview.price}`}
                </span>
              </div>
            )}

            {/* 3D WebGL 画布 或 2D SVG 平面图 */}
            {viewMode === "3d" ? (
              <canvas
                ref={canvasRef}
                aria-label="3D Interactive Stadium Bowl"
                className="block size-full touch-none"
              />
            ) : (
              <div className="flex size-full items-center justify-center p-2">
                <svg viewBox="0 0 360 240" className="h-full w-full max-w-[360px]" aria-label="2D Stadium Bowl Map">
                  {/* 外圈底座 */}
                  <rect
                    x="14"
                    y="12"
                    width="332"
                    height="216"
                    rx="72"
                    fill="#141720"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="1.5"
                  />
                  {/* 扇区多边形 */}
                  {STADIUM_SECTORS.map((sec) => {
                    const meta = CATEGORY_META[sec.category];
                    const isSel = selectedId === sec.id;
                    const isHov = hoveredId === sec.id;
                    const dimmed = activeCategory !== null && sec.category !== activeCategory && !isSel;
                    return (
                      <path
                        key={sec.id}
                        d={sectorToSvgPath(sec)}
                        fill={isSel || isHov ? meta.hoverColor : meta.color}
                        fillOpacity={dimmed ? 0.22 : isSel ? 1 : isHov ? 0.95 : 0.84}
                        stroke={isSel ? "#ffffff" : "#0b0d14"}
                        strokeWidth={isSel ? 1.5 : 0.7}
                        onMouseEnter={() => setHoveredId(sec.id)}
                        onMouseLeave={() => setHoveredId(null)}
                        onClick={() => handleSelectSector(sec)}
                        className={sec.category === "soldout" ? "cursor-not-allowed" : "cursor-pointer"}
                      />
                    );
                  })}
                  {/* 2D 足球场草坪 */}
                  <rect x="116" y="76" width="128" height="88" rx="4" fill="#104f2e" stroke="rgba(255,255,255,0.45)" strokeWidth="1" />
                  <line x1="180" y1="76" x2="180" y2="164" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
                  <circle cx="180" cy="120" r="14" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
                  <rect x="116" y="98" width="20" height="44" fill="none" stroke="rgba(255,255,255,0.38)" strokeWidth="0.9" />
                  <rect x="224" y="98" width="20" height="44" fill="none" stroke="rgba(255,255,255,0.38)" strokeWidth="0.9" />
                </svg>
              </div>
            )}

            {/* 左下操作提示 */}
            <div className="pointer-events-none absolute bottom-2 left-2.5 text-[9.5px] text-neutral-400/90">
              {viewMode === "3d"
                ? "Drag to orbit · Right drag to pan · Scroll to zoom"
                : "2D Top-Down Bowl · Click any open sector to select seats"}
            </div>
          </div>

          {/* 3. 底部选座与结账栏 */}
          <div className="flex flex-col gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5">
            <div className="flex items-center justify-between gap-2">
              {/* 左半：选座状态 / 下单确认 */}
              <div className="min-w-0 flex-1">
                {orderDone ? (
                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-400">
                    <Check className="size-3.5 shrink-0" />
                    <span className="truncate font-medium">
                      Reserved {orderDone.qty}× Sector {orderDone.code} (€{orderDone.total})
                    </span>
                  </div>
                ) : selectedSector ? (
                  <div className="flex items-center gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-[11.5px] font-semibold text-white">
                        Sector {selectedSector.code} · €{selectedSector.price * seatQty}
                      </div>
                      <div className="truncate text-[9.5px] text-neutral-400">
                        {selectedSector.level} · {selectedSector.seatsLeft} left
                      </div>
                    </div>
                    <div className="inline-flex shrink-0 items-center rounded-md border border-white/10 bg-black/40">
                      <button
                        type="button"
                        aria-label="减少座位数"
                        onClick={() => setSeatQty((q) => Math.max(1, q - 1))}
                        className="flex size-5 cursor-pointer items-center justify-center text-neutral-300 hover:text-white"
                      >
                        <Minus className="size-2.5" />
                      </button>
                      <span className="px-1.5 text-[10.5px] font-semibold tabular-nums">{seatQty}</span>
                      <button
                        type="button"
                        aria-label="增加座位数"
                        onClick={() => setSeatQty((q) => Math.min(8, q + 1))}
                        className="flex size-5 cursor-pointer items-center justify-center text-neutral-300 hover:text-white"
                      >
                        <Plus className="size-2.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      aria-label="清除选择"
                      onClick={() => setSelectedId(null)}
                      className="cursor-pointer text-neutral-500 hover:text-neutral-200"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                ) : (
                  <div>
                    <div className="text-[11.5px] font-medium text-neutral-100">No seats selected</div>
                    <div className="text-[9.5px] text-neutral-500">
                      Pick a sector on the bowl or the price bar.
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={!selectedSector}
                onClick={handleCheckout}
                className={cn(
                  "shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-[11px] font-semibold transition-colors",
                  selectedSector
                    ? "bg-white text-neutral-950 hover:bg-neutral-200"
                    : "cursor-not-allowed bg-white/25 text-neutral-900/70",
                )}
              >
                Checkout
              </button>
            </div>

            {/* 票档筛选图例条 */}
            <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-1.5">
              {(Object.keys(CATEGORY_META) as TierCategory[]).map((cat) => {
                const meta = CATEGORY_META[cat];
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory((c) => (c === cat ? null : cat))}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[9.5px] transition-colors",
                      active ? "bg-white/15 text-white" : "text-neutral-400 hover:text-neutral-200",
                    )}
                  >
                    <span className={cn("size-1.5 rounded-full", meta.dotClass)} />
                    {meta.label}
                  </button>
                );
              })}
              {activeCategory && (
                <button
                  type="button"
                  onClick={() => setActiveCategory(null)}
                  className="ml-auto cursor-pointer text-[9px] text-neutral-400 hover:text-white"
                >
                  Show all
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 右侧业务遥测面板（对齐参考图全部 6 个数据卡片） */}
        <div className="flex min-w-0 flex-col gap-2">
          {/* 赛事头卡 */}
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[9.5px] text-neutral-400">Matchday 9</span>
              <span className="rounded border border-white/10 bg-white/[0.05] px-1.5 py-0.5 text-[9px] font-medium text-neutral-200">
                On Sale
              </span>
            </div>
            <div className="mt-1 text-[12px] font-semibold tracking-tight text-white">
              Mirador <span className="font-normal text-neutral-400">vs</span> Delta Atletic
            </div>
            <div className="mt-0.5 text-[9.5px] text-neutral-400">Sun 25 Oct · 21:00 · Estadi Mirador</div>
            <div className="mt-1.5 flex items-center gap-1 text-[9.5px] text-neutral-400">
              <Clock className="size-2.5 text-neutral-500" />
              Gates open 19:30
            </div>
          </div>

          {/* 余票 & 售出率 */}
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
              <div className="text-[9.5px] text-neutral-400">Seats Left</div>
              <div className="mt-1 text-[17px] leading-none font-semibold tracking-tight text-white tabular-nums">
                {totalSeatsLeft.toLocaleString("en-US")}
              </div>
              <div className="mt-1 text-[9px] text-neutral-500">of 77,800</div>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
              <div className="text-[9.5px] text-neutral-400">Sold</div>
              <div className="mt-1 text-[17px] leading-none font-semibold tracking-tight text-white tabular-nums">
                {soldWhole}
                <span className="text-[11px] font-normal text-neutral-400">.{soldDec}%</span>
              </div>
              <div className="mt-1 text-[9px] text-neutral-500">8 sectors full</div>
            </div>
          </div>

          {/* 7 日销量柱状微图 */}
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
            <div className="flex items-center justify-between text-[9.5px]">
              <span className="text-neutral-400">Daily Sales</span>
              <span className="font-medium text-amber-400">+23% this week</span>
            </div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-[16px] leading-none font-semibold tracking-tight text-white tabular-nums">
                28,090
              </span>
              <span className="text-[9px] text-neutral-500">last 7 days</span>
            </div>
            <div className="mt-2.5 flex h-8 items-end justify-between gap-[2px]">
              {DAILY_SALES_BARS.map((val, idx) => (
                <span
                  key={idx}
                  className={cn(
                    "w-[2px] rounded-full",
                    idx === 19 ? "bg-amber-400" : "bg-neutral-500/70",
                  )}
                  style={{ height: `${Math.max(18, val)}%` }}
                />
              ))}
            </div>
            <div className="mt-1 flex items-center justify-between text-[8.5px] text-neutral-500">
              <span>1 Oct</span>
              <span>21 Oct</span>
            </div>
          </div>

          {/* 最低价 & 均价 */}
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2">
              <div className="text-[9px] text-neutral-400">From</div>
              <div className="mt-0.5 text-[15px] leading-none font-semibold text-white tabular-nums">€43</div>
              <div className="mt-0.5 text-[8.5px] text-neutral-500">per seat</div>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2">
              <div className="text-[9px] text-neutral-400">Average</div>
              <div className="mt-0.5 text-[15px] leading-none font-semibold text-white tabular-nums">€89</div>
              <div className="mt-0.5 text-[8.5px] text-neutral-500">open seats</div>
            </div>
          </div>

          {/* Best Value 快捷选中卡（点击直接定位 Sector 314） */}
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[9.5px] text-neutral-400">Best Value</span>
              <button
                type="button"
                onClick={() => {
                  const target = STADIUM_SECTORS.find((s) => s.code === 314);
                  if (target) {
                    setOrderDone(null);
                    setSelectedId(target.id);
                    setSeatQty(2);
                  }
                }}
                className="cursor-pointer rounded border border-white/15 bg-white/[0.06] px-1.5 py-0.5 text-[9px] font-medium text-neutral-100 transition-colors hover:bg-white/15"
              >
                Select
              </button>
            </div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-[11.5px] font-semibold text-white">Sector 314</span>
              <span className="text-[11.5px] font-semibold text-white tabular-nums">€77</span>
            </div>
            <div className="mt-0.5 flex items-center justify-between text-[9px] text-neutral-400">
              <span>Upper Tier · East Stand</span>
              <span className="inline-flex items-center gap-1 text-neutral-300">
                <span className="size-1.5 rounded-full bg-blue-500" />
                Value
              </span>
            </div>
          </div>

          {/* Tier Mix 分层售罄进度 */}
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
            <div className="text-[9.5px] text-neutral-400">Tier Mix</div>
            <div className="mt-1.5 space-y-1.5">
              {[
                { name: "Lower Tier", pct: 92, left: "1,998 left" },
                { name: "Middle Tier", pct: 93, left: "1,465 left" },
                { name: "Upper Tier", pct: 89, left: "3,221 left" },
              ].map((t) => (
                <div key={t.name}>
                  <div className="flex items-center justify-between text-[9px]">
                    <span className="font-medium text-neutral-200">{t.name}</span>
                    <span className="text-neutral-400 tabular-nums">
                      {t.pct}% sold · {t.left}
                    </span>
                  </div>
                  <div className="mt-1 h-[3px] w-full overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-neutral-200" style={{ width: `${t.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
