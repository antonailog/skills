// 来源：https://threejs.org/examples/webgl_loader_gltf.html（附 webgl_materials_car.html），许可证：MIT（mrdoob/three.js）
// 移植说明：完整移植 Three.js 官方 GLTFLoader + ACESFilmicToneMapping + OrbitControls 阻尼交互 + fitCameraToSelection + AnimationMixer 与汽车材质实时换色配置器；使用离线程序化 Equirectangular 环境贴图与内存 GLTFExporter->GLTFLoader 管线替代外链资产，卸载时完整 dispose 避免 WebGL 泄漏。

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  VIEWER_MODELS,
  buildEquirectEnvTexture,
  buildSportsCarModel,
  getViewerModelGlb,
  type ViewerModelKey,
} from "./procedural-models";

type ViewerMode = "gltf" | "car";

const MODES: readonly { key: ViewerMode; label: string }[] = [
  { key: "gltf", label: "GLTF PBR 查看器" },
  { key: "car", label: "汽车实时换色配置器" },
];

function fitCameraToSelection(
  camera: THREE.PerspectiveCamera,
  controls: OrbitControls,
  selection: THREE.Object3D,
  fitOffset = 1.45,
) {
  const box = new THREE.Box3().setFromObject(selection);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());

  const maxSize = Math.max(size.x, size.y, size.z, 0.001);
  const fitHeightDistance = maxSize / (2 * Math.tan((Math.PI * camera.fov) / 360));
  const distance = fitOffset * fitHeightDistance;

  const direction = controls.target.clone().sub(camera.position).normalize().multiplyScalar(distance);

  controls.maxDistance = distance * 6;
  controls.minDistance = distance * 0.45;
  controls.target.copy(center);

  camera.near = distance / 100;
  camera.far = distance * 100;
  camera.updateProjectionMatrix();

  camera.position.copy(controls.target).sub(direction);
  controls.update();
}

function disposeObject(obj: THREE.Object3D) {
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.geometry?.dispose();
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const m of mats) {
        if (!m) continue;
        for (const v of Object.values(m)) {
          if (v instanceof THREE.Texture) v.dispose();
        }
        m.dispose();
      }
    }
  });
}

function GltfPbrViewport({
  modelKey,
  bgBlur,
}: {
  modelKey: ViewerModelKey;
  bgBlur: number;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const loadModelRef = useRef<((k: ViewerModelKey) => void) | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const width = container.clientWidth || 540;
    const height = container.clientHeight || 380;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(-1.9, 0.7, 2.8);

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const envTexture = buildEquirectEnvTexture("esplanade");
    scene.background = envTexture;
    scene.environment = envTexture;
    scene.backgroundBlurriness = bgBlur;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(0, 0, 0);
    controls.update();

    const clock = new THREE.Clock();
    let currentModel: THREE.Object3D | null = null;
    let mixer: THREE.AnimationMixer | null = null;
    let loadId = 0;
    let disposed = false;

    const loader = new GLTFLoader();

    const loadModel = async (key: ViewerModelKey) => {
      const id = ++loadId;
      setLoading(true);
      try {
        const buffer = await getViewerModelGlb(key);
        if (disposed || id !== loadId) return;

        loader.parse(
          buffer,
          "",
          (gltf) => {
            if (disposed || id !== loadId) return;
            if (currentModel) {
              scene.remove(currentModel);
              disposeObject(currentModel);
              currentModel = null;
            }
            if (mixer) {
              mixer.stopAllAction();
              mixer = null;
            }

            currentModel = gltf.scene;
            scene.add(currentModel);
            camera.position.set(-1.9, 0.7, 2.8);
            controls.target.set(0, 0, 0);
            fitCameraToSelection(camera, controls, currentModel, 1.55);

            if (gltf.animations.length > 0) {
              mixer = new THREE.AnimationMixer(currentModel);
              for (const anim of gltf.animations) {
                mixer.clipAction(anim).play();
              }
            }
            setLoading(false);
          },
          () => {
            if (!disposed) setLoading(false);
          },
        );
      } catch {
        if (!disposed) setLoading(false);
      }
    };

    loadModelRef.current = loadModel;
    loadModel(modelKey);

    renderer.setAnimationLoop(() => {
      const dt = Math.min(clock.getDelta(), 0.05);
      controls.update();
      if (mixer) {
        mixer.update(dt);
      } else if (currentModel) {
        currentModel.rotation.y += dt * 0.25;
      }
      renderer.render(scene, camera);
    });

    const ro = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    return () => {
      disposed = true;
      loadModelRef.current = null;
      sceneRef.current = null;
      renderer.setAnimationLoop(null);
      ro.disconnect();
      controls.dispose();
      if (mixer) mixer.stopAllAction();
      if (currentModel) disposeObject(currentModel);
      envTexture.dispose();
      renderer.dispose();
      container.innerHTML = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    loadModelRef.current?.(modelKey);
  }, [modelKey]);

  useEffect(() => {
    if (sceneRef.current) {
      sceneRef.current.backgroundBlurriness = bgBlur;
    }
  }, [bgBlur]);

  return (
    <div className="relative h-[380px] w-full overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950">
      <div ref={hostRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
      {loading && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/35 text-xs text-white/80 backdrop-blur-xs">
          正在通过 GLTFLoader 解析模型…
        </div>
      )}
    </div>
  );
}

function CarConfiguratorViewport({
  bodyColor,
  detailsColor,
  glassColor,
}: {
  bodyColor: string;
  detailsColor: string;
  glassColor: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const matsRef = useRef<{
    body: THREE.MeshPhysicalMaterial;
    details: THREE.MeshStandardMaterial;
    glass: THREE.MeshPhysicalMaterial;
  } | null>(null);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const width = container.clientWidth || 540;
    const height = container.clientHeight || 380;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(4.1, 1.55, 4.3);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 3.2;
    controls.maxDistance = 9;
    controls.maxPolarAngle = THREE.MathUtils.degToRad(86);
    controls.target.set(0, 0.55, 0);
    controls.update();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x28292e);
    scene.fog = new THREE.Fog(0x28292e, 10, 17);

    const envTexture = buildEquirectEnvTexture("sunset");
    scene.environment = envTexture;

    const grid = new THREE.GridHelper(20, 40, 0xffffff, 0xffffff);
    const gridMat = grid.material as THREE.Material;
    gridMat.opacity = 0.2;
    gridMat.depthWrite = false;
    gridMat.transparent = true;
    scene.add(grid);

    const bodyMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(bodyColor),
      metalness: 0.9,
      roughness: 0.35,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    });
    const detailsMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(detailsColor),
      metalness: 0.95,
      roughness: 0.3,
    });
    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(glassColor),
      metalness: 0.15,
      roughness: 0.05,
      transmission: 0.72,
      transparent: true,
      opacity: 0.85,
      clearcoat: 1.0,
    });
    matsRef.current = { body: bodyMaterial, details: detailsMaterial, glass: glassMaterial };

    const { carModel, wheels } = buildSportsCarModel({ bodyMaterial, detailsMaterial, glassMaterial });
    scene.add(carModel);

    renderer.setAnimationLoop(() => {
      controls.update();
      const time = performance.now() / 1000;
      for (let i = 0; i < wheels.length; i++) {
        wheels[i].rotation.x = time * Math.PI * 2;
      }
      grid.position.z = -(time * 2.2) % 1;
      renderer.render(scene, camera);
    });

    const ro = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    return () => {
      matsRef.current = null;
      renderer.setAnimationLoop(null);
      ro.disconnect();
      controls.dispose();
      disposeObject(carModel);
      grid.geometry.dispose();
      gridMat.dispose();
      envTexture.dispose();
      renderer.dispose();
      container.innerHTML = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    matsRef.current?.body.color.set(bodyColor);
  }, [bodyColor]);

  useEffect(() => {
    matsRef.current?.details.color.set(detailsColor);
  }, [detailsColor]);

  useEffect(() => {
    matsRef.current?.glass.color.set(glassColor);
  }, [glassColor]);

  return (
    <div className="relative h-[380px] w-full overflow-hidden rounded-xl border border-neutral-800 bg-[#28292e]">
      <div ref={hostRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
    </div>
  );
}

export default function ThreejsGltfViewerDemo() {
  const [mode, setMode] = useState<ViewerMode>("gltf");
  const [modelKey, setModelKey] = useState<ViewerModelKey>("helmet");
  const [bgBlur, setBgBlur] = useState(0.25);

  const [bodyColor, setBodyColor] = useState("#dc2626");
  const [detailsColor, setDetailsColor] = useState("#e5e7eb");
  const [glassColor, setGlassColor] = useState("#bae6fd");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={MODES} value={mode} onChange={setMode} />
        <span className="text-xs text-muted-foreground">左键旋转 · 滚轮缩放 · 右键平移</span>
      </div>

      {mode === "gltf" ? (
        <>
          <GltfPbrViewport modelKey={modelKey} bgBlur={bgBlur} />
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card px-3 py-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              {VIEWER_MODELS.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setModelKey(m.key)}
                  className={`cursor-pointer rounded-md border px-2.5 py-1 font-medium transition-colors ${
                    modelKey === m.key
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-muted-foreground">
              <span>背景模糊</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={bgBlur}
                onChange={(e) => setBgBlur(Number(e.target.value))}
                className="w-24 accent-foreground"
              />
              <span className="w-7 font-mono text-foreground">{bgBlur.toFixed(2)}</span>
            </label>
          </div>
        </>
      ) : (
        <>
          <CarConfiguratorViewport
            bodyColor={bodyColor}
            detailsColor={detailsColor}
            glassColor={glassColor}
          />
          <div className="flex flex-wrap items-center justify-center gap-5 rounded-lg border bg-card px-4 py-2.5 text-xs">
            <label className="flex cursor-pointer items-center gap-2 font-medium">
              <input
                type="color"
                value={bodyColor}
                onChange={(e) => setBodyColor(e.target.value)}
                className="h-6 w-8 cursor-pointer rounded border border-border bg-transparent"
              />
              <span>Body 车身漆</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2 font-medium">
              <input
                type="color"
                value={detailsColor}
                onChange={(e) => setDetailsColor(e.target.value)}
                className="h-6 w-8 cursor-pointer rounded border border-border bg-transparent"
              />
              <span>Details 金属饰件</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2 font-medium">
              <input
                type="color"
                value={glassColor}
                onChange={(e) => setGlassColor(e.target.value)}
                className="h-6 w-8 cursor-pointer rounded border border-border bg-transparent"
              />
              <span>Glass 座舱玻璃</span>
            </label>
          </div>
        </>
      )}
    </div>
  );
}
