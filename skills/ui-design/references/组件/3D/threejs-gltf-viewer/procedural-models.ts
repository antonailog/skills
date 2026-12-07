import * as THREE from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";

export type ViewerModelKey = "helmet" | "chrono" | "knot";

export const VIEWER_MODELS: readonly { key: ViewerModelKey; label: string; subtitle: string }[] = [
  { key: "helmet", label: "Cyber Helmet", subtitle: "金属拉丝 + 琥珀清漆面罩 PBR" },
  { key: "chrono", label: "Chrono Core", subtitle: "三轴陀螺仪 · 内置 GLTF 骨骼/轨道动画" },
  { key: "knot", label: "Ceramic Knot", subtitle: "陶瓷清漆雕塑 · 环境反射测试" },
];

function buildBrushedNormalMap(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "rgb(128,128,255)";
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y++) {
    const shade = 118 + Math.round(((Math.sin(y * 1.7) + Math.cos(y * 0.43)) * 0.5 + 0.5) * 20);
    ctx.fillStyle = `rgb(${shade}, 128, 255)`;
    ctx.fillRect(0, y, size, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/** 生成离线 Equirectangular 环境贴图，支持 backgroundBlurriness 与金属 PBR 反射 */
export function buildEquirectEnvTexture(theme: "esplanade" | "sunset"): THREE.CanvasTexture {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, height);
  if (theme === "esplanade") {
    grad.addColorStop(0, "#1d293f");
    grad.addColorStop(0.28, "#4b6182");
    grad.addColorStop(0.49, "#d6cbb8");
    grad.addColorStop(0.52, "#6d675f");
    grad.addColorStop(0.75, "#363331");
    grad.addColorStop(1, "#181718");
  } else {
    grad.addColorStop(0, "#141628");
    grad.addColorStop(0.32, "#392b4f");
    grad.addColorStop(0.48, "#e38c52");
    grad.addColorStop(0.54, "#4b3838");
    grad.addColorStop(0.8, "#1f1d24");
    grad.addColorStop(1, "#101014");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Soft studio/skybox light panels for crisp clearcoat highlights
  const drawSoftLight = (x: number, y: number, rx: number, ry: number, color: string) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    rg.addColorStop(0, color);
    rg.addColorStop(0.45, color.replace(/[\d.]+\)$/, "0.45)"));
    rg.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  if (theme === "esplanade") {
    drawSoftLight(220, 145, 130, 80, "rgba(255, 248, 232, 0.95)");
    drawSoftLight(760, 170, 150, 70, "rgba(186, 218, 255, 0.8)");
    drawSoftLight(512, 85, 220, 50, "rgba(255, 255, 255, 0.65)");
    // Architectural horizon strip
    ctx.fillStyle = "rgba(255, 240, 214, 0.25)";
    ctx.fillRect(0, height * 0.46, width, 16);
  } else {
    drawSoftLight(280, 215, 160, 90, "rgba(255, 196, 128, 0.95)");
    drawSoftLight(740, 150, 140, 65, "rgba(148, 178, 255, 0.7)");
    drawSoftLight(512, 70, 200, 45, "rgba(255, 232, 210, 0.55)");
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function buildHelmetScene(): { scene: THREE.Group; animations: THREE.AnimationClip[] } {
  const root = new THREE.Group();
  root.name = "CyberHelmet";

  const brushed = buildBrushedNormalMap();

  const shellMat = new THREE.MeshStandardMaterial({
    color: 0xd8dce3,
    metalness: 0.78,
    roughness: 0.28,
    normalMap: brushed,
    normalScale: new THREE.Vector2(0.18, 0.18),
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x262930,
    metalness: 0.85,
    roughness: 0.35,
  });
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: 0xe69528,
    metalness: 0.95,
    roughness: 0.08,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.6,
    roughness: 0.2,
    metalness: 0.1,
  });

  // Main cranium shell
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.95, 48, 36), shellMat);
  cranium.scale.set(0.94, 1.02, 1.08);
  cranium.position.set(0, 0.1, -0.04);
  root.add(cranium);

  // Chin guard & jaw armor
  const chin = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.54, 0.62, 32, 1, false, -Math.PI * 0.6, Math.PI * 1.2), trimMat);
  chin.position.set(0, -0.45, 0.2);
  chin.rotation.x = 0.18;
  root.add(chin);

  const jawPlate = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.34, 0.48), shellMat);
  jawPlate.position.set(0, -0.52, 0.64);
  jawPlate.rotation.x = 0.22;
  root.add(jawPlate);

  // Reflective amber visor (slightly proud of shell so zero z-fighting)
  const visor = new THREE.Mesh(
    new THREE.SphereGeometry(0.985, 48, 32, -Math.PI * 0.34, Math.PI * 0.68, Math.PI * 0.31, Math.PI * 0.31),
    visorMat,
  );
  visor.scale.set(0.94, 1.0, 1.08);
  visor.position.set(0, 0.08, 0.02);
  root.add(visor);

  // Visor brow ridge
  const brow = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.055, 16, 48, Math.PI * 0.72), trimMat);
  brow.position.set(0, 0.38, 0.06);
  brow.rotation.set(Math.PI * 0.44, 0, Math.PI * 0.14);
  root.add(brow);

  // Top crest fin (curved arch)
  const crest = new THREE.Mesh(new THREE.TorusGeometry(0.99, 0.075, 14, 40, Math.PI * 0.68), trimMat);
  crest.rotation.y = Math.PI / 2;
  crest.rotation.z = Math.PI * 0.16;
  crest.position.set(0, 0.08, -0.04);
  root.add(crest);

  // Side ear pods + glowing rings
  for (const side of [-1, 1]) {
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.22, 28), trimMat);
    pod.rotation.z = Math.PI / 2;
    pod.position.set(side * 0.88, -0.06, -0.02);
    root.add(pod);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.024, 12, 32), glowMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(side * 1.0, -0.06, -0.02);
    root.add(ring);

    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.42), trimMat);
    vent.position.set(side * 0.52, -0.5, 0.48);
    vent.rotation.y = side * 0.45;
    root.add(vent);
  }

  // Front respirator grille
  for (let i = -1; i <= 1; i++) {
    const slit = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.045, 0.08), glowMat);
    slit.position.set(0, -0.52 + i * 0.085, 0.89);
    root.add(slit);
  }

  return { scene: root, animations: [] };
}

function buildChronoScene(): { scene: THREE.Group; animations: THREE.AnimationClip[] } {
  const root = new THREE.Group();
  root.name = "ChronoCore";

  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a44a, metalness: 0.92, roughness: 0.18 });
  const titaniumMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.88, roughness: 0.24 });
  const carbonMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.42 });
  const coreMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.9,
    metalness: 0.2,
    roughness: 0.1,
    clearcoat: 1,
  });

  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.075, 24, 72), titaniumMat);
  outerRing.name = "OuterRing";
  root.add(outerRing);

  const midRing = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.065, 24, 64), brassMat);
  midRing.name = "MidRing";
  root.add(midRing);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.055, 20, 48), carbonMat);
  innerRing.name = "InnerRing";
  root.add(innerRing);

  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 2), coreMat);
  core.name = "EnergyCore";
  root.add(core);

  // Add subtle marker pins on outer ring
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.14, 12), brassMat);
    pin.position.set(Math.cos(a) * 1.15, Math.sin(a) * 1.15, 0);
    pin.rotation.z = a - Math.PI / 2;
    outerRing.add(pin);
  }

  // Smooth multi-axis GLTF keyframe animations (6s seamless loop)
  const times = [0, 1.5, 3.0, 4.5, 6.0];
  const quatValues = (axis: THREE.Vector3, turns: number) => {
    const out: number[] = [];
    const q = new THREE.Quaternion();
    for (const t of times) {
      q.setFromAxisAngle(axis, (t / 6.0) * Math.PI * 2 * turns);
      out.push(q.x, q.y, q.z, q.w);
    }
    return out;
  };

  const clip = new THREE.AnimationClip("GyroOrbit", 6.0, [
    new THREE.QuaternionKeyframeTrack("OuterRing.quaternion", times, quatValues(new THREE.Vector3(0, 1, 0), 1)),
    new THREE.QuaternionKeyframeTrack("MidRing.quaternion", times, quatValues(new THREE.Vector3(1, 0.35, 0).normalize(), 2)),
    new THREE.QuaternionKeyframeTrack("InnerRing.quaternion", times, quatValues(new THREE.Vector3(0.3, 0, 1).normalize(), 3)),
  ]);

  return { scene: root, animations: [clip] };
}

function buildKnotScene(): { scene: THREE.Group; animations: THREE.AnimationClip[] } {
  const root = new THREE.Group();
  root.name = "CeramicKnot";

  const ceramicMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4f4f6,
    metalness: 0.08,
    roughness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0xd4a44a,
    metalness: 0.95,
    roughness: 0.16,
  });

  const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.68, 0.21, 160, 28, 2, 3), ceramicMat);
  knot.position.y = 0.2;
  root.add(knot);

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 0.16, 48), accentMat);
  plinth.position.y = -0.82;
  root.add(plinth);

  return { scene: root, animations: [] };
}

const glbCache = new Map<ViewerModelKey, Promise<ArrayBuffer>>();

export function getViewerModelGlb(key: ViewerModelKey): Promise<ArrayBuffer> {
  const cached = glbCache.get(key);
  if (cached) return cached;

  const promise = new Promise<ArrayBuffer>((resolve, reject) => {
    const built =
      key === "helmet"
        ? buildHelmetScene()
        : key === "chrono"
          ? buildChronoScene()
          : buildKnotScene();

    const exporter = new GLTFExporter();
    exporter.parse(
      built.scene,
      (result) => {
        if (result instanceof ArrayBuffer) {
          resolve(result);
        } else {
          reject(new Error("Expected binary GLB output"));
        }
      },
      (err) => reject(err),
      { binary: true, animations: built.animations },
    );
  });

  glbCache.set(key, promise);
  return promise;
}

/** 构建流线型跑车 3D 模型（供 webgl_materials_car 实时换色配置器使用） */
export function buildSportsCarModel(materials: {
  bodyMaterial: THREE.MeshPhysicalMaterial;
  detailsMaterial: THREE.MeshStandardMaterial;
  glassMaterial: THREE.MeshPhysicalMaterial;
}): { carModel: THREE.Group; wheels: THREE.Object3D[] } {
  const carModel = new THREE.Group();
  carModel.name = "SportsCar";

  const tireMat = new THREE.MeshStandardMaterial({ color: 0x161618, roughness: 0.78, metalness: 0.1 });
  const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45, metalness: 0.65 });
  const tailLightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });
  const headLightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xe0f2fe,
    emissiveIntensity: 2.0,
    roughness: 0.15,
  });

  // Sculpted extruded sports car silhouette (profile along Z, extruded along X)
  const profile = new THREE.Shape();
  profile.moveTo(-2.15, 0.3);
  profile.lineTo(2.15, 0.3);
  profile.quadraticCurveTo(2.3, 0.34, 2.22, 0.56); // front bumper
  profile.quadraticCurveTo(1.75, 0.76, 0.92, 0.82); // low hood
  profile.quadraticCurveTo(0.4, 1.18, -0.35, 1.2); // sleek cabin roof
  profile.quadraticCurveTo(-1.2, 1.14, -1.95, 0.88); // fastback rear deck
  profile.lineTo(-2.22, 0.76);
  profile.quadraticCurveTo(-2.3, 0.52, -2.15, 0.3);

  const bodyGeo = new THREE.ExtrudeGeometry(profile, {
    depth: 1.62,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.11,
    bevelSegments: 5,
    curveSegments: 24,
  });
  bodyGeo.translate(0, 0, -0.81);
  // Rotate so car faces +Z
  bodyGeo.rotateY(-Math.PI / 2);

  const bodyMesh = new THREE.Mesh(bodyGeo, materials.bodyMaterial);
  bodyMesh.name = "body";
  carModel.add(bodyMesh);

  // Side aero vents & lower skirts
  const undertray = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.12, 4.2), darkTrimMat);
  undertray.position.set(0, 0.27, 0);
  carModel.add(undertray);

  const rearDiffuser = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.24, 0.34), materials.detailsMaterial);
  rearDiffuser.position.set(0, 0.34, -2.15);
  carModel.add(rearDiffuser);

  // Rear wing
  const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.045, 0.28), materials.detailsMaterial);
  wingBlade.position.set(0, 1.04, -2.02);
  wingBlade.rotation.x = 0.08;
  carModel.add(wingBlade);

  for (const sx of [-0.55, 0.55]) {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.16), darkTrimMat);
    strut.position.set(sx, 0.92, -1.98);
    carModel.add(strut);
  }

  // Cabin glass canopy
  const canopyGeo = new THREE.SphereGeometry(0.95, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.52);
  const canopy = new THREE.Mesh(canopyGeo, materials.glassMaterial);
  canopy.name = "glass";
  canopy.scale.set(0.84, 0.52, 1.48);
  canopy.position.set(0, 0.78, -0.12);
  carModel.add(canopy);

  // Front grille & LED light bars
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.16, 0.08), materials.detailsMaterial);
  grille.position.set(0, 0.42, 2.25);
  carModel.add(grille);

  for (const sx of [-0.62, 0.62]) {
    const headLight = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.1), headLightMat);
    headLight.position.set(sx, 0.62, 2.15);
    headLight.rotation.y = sx * 0.25;
    carModel.add(headLight);

    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.14), materials.detailsMaterial);
    mirror.position.set(sx * 1.56, 0.88, 0.56);
    carModel.add(mirror);
  }

  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.065, 0.08), tailLightMat);
  tailBar.position.set(0, 0.72, -2.23);
  carModel.add(tailBar);

  // 4 wheels with spinning multi-spoke rims
  const wheels: THREE.Object3D[] = [];
  const wheelCoords: [string, number, number][] = [
    ["wheel_fl", 0.94, 1.32],
    ["wheel_fr", -0.94, 1.32],
    ["wheel_rl", 0.94, -1.3],
    ["wheel_rr", -0.94, -1.3],
  ];

  for (const [name, wx, wz] of wheelCoords) {
    const wheelGroup = new THREE.Group();
    wheelGroup.name = name;
    wheelGroup.position.set(wx, 0.36, wz);

    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 32), tireMat);
    tire.rotation.z = Math.PI / 2;
    wheelGroup.add(tire);

    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.27, 24), materials.detailsMaterial);
    rim.rotation.z = Math.PI / 2;
    wheelGroup.add(rim);

    // 5 spokes so wheel spin is unmistakably visible
    for (let s = 0; s < 5; s++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, 0.045), darkTrimMat);
      spoke.rotation.x = (s / 5) * Math.PI;
      wheelGroup.add(spoke);
    }

    carModel.add(wheelGroup);
    wheels.push(wheelGroup);
  }

  // Soft contact shadow plane under car
  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = 256;
  shadowCanvas.height = 512;
  const sctx = shadowCanvas.getContext("2d")!;
  const sgrad = sctx.createRadialGradient(128, 256, 20, 128, 256, 210);
  sgrad.addColorStop(0, "rgba(0,0,0,0.72)");
  sgrad.addColorStop(0.55, "rgba(0,0,0,0.35)");
  sgrad.addColorStop(1, "rgba(0,0,0,0)");
  sctx.fillStyle = sgrad;
  sctx.fillRect(0, 0, 256, 512);
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);

  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 5.1),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.01;
  carModel.add(shadowPlane);

  return { carModel, wheels };
}
