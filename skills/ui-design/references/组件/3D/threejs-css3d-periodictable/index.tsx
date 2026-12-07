// 来源：https://threejs.org/examples/css3d_periodictable.html（https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/css3d_periodictable.html），许可证：MIT（mrdoob/three.js）
// 移植说明：完整移植 Three.js 官方 CSS3DRenderer + TrackballControls + Tween 四阵型（Table / Sphere / Helix / Grid）118 元素周期表；适配卡片容器尺寸与 ResizeObserver、隔离 TWEEN.Group 与带前缀 CSS 类名，并在卸载时完整释放控制器与动画循环。

import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { CSS3DObject, CSS3DRenderer } from "three/addons/renderers/CSS3DRenderer.js";
import { TrackballControls } from "three/addons/controls/TrackballControls.js";
import { Easing, Group as TweenGroup, Tween } from "three/addons/libs/tween.module.js";
import "./periodictable.css";

type Formation = "table" | "sphere" | "helix" | "grid";

interface ElementInfo {
  number: number;
  symbol: string;
  name: string;
  mass: string;
}

const TABLE_DATA: readonly (string | number)[] = [
  "H", "Hydrogen", "1.00794", 1, 1,
  "He", "Helium", "4.002602", 18, 1,
  "Li", "Lithium", "6.941", 1, 2,
  "Be", "Beryllium", "9.012182", 2, 2,
  "B", "Boron", "10.811", 13, 2,
  "C", "Carbon", "12.0107", 14, 2,
  "N", "Nitrogen", "14.0067", 15, 2,
  "O", "Oxygen", "15.9994", 16, 2,
  "F", "Fluorine", "18.9984032", 17, 2,
  "Ne", "Neon", "20.1797", 18, 2,
  "Na", "Sodium", "22.98976...", 1, 3,
  "Mg", "Magnesium", "24.305", 2, 3,
  "Al", "Aluminium", "26.9815386", 13, 3,
  "Si", "Silicon", "28.0855", 14, 3,
  "P", "Phosphorus", "30.973762", 15, 3,
  "S", "Sulfur", "32.065", 16, 3,
  "Cl", "Chlorine", "35.453", 17, 3,
  "Ar", "Argon", "39.948", 18, 3,
  "K", "Potassium", "39.948", 1, 4,
  "Ca", "Calcium", "40.078", 2, 4,
  "Sc", "Scandium", "44.955912", 3, 4,
  "Ti", "Titanium", "47.867", 4, 4,
  "V", "Vanadium", "50.9415", 5, 4,
  "Cr", "Chromium", "51.9961", 6, 4,
  "Mn", "Manganese", "54.938045", 7, 4,
  "Fe", "Iron", "55.845", 8, 4,
  "Co", "Cobalt", "58.933195", 9, 4,
  "Ni", "Nickel", "58.6934", 10, 4,
  "Cu", "Copper", "63.546", 11, 4,
  "Zn", "Zinc", "65.38", 12, 4,
  "Ga", "Gallium", "69.723", 13, 4,
  "Ge", "Germanium", "72.63", 14, 4,
  "As", "Arsenic", "74.9216", 15, 4,
  "Se", "Selenium", "78.96", 16, 4,
  "Br", "Bromine", "79.904", 17, 4,
  "Kr", "Krypton", "83.798", 18, 4,
  "Rb", "Rubidium", "85.4678", 1, 5,
  "Sr", "Strontium", "87.62", 2, 5,
  "Y", "Yttrium", "88.90585", 3, 5,
  "Zr", "Zirconium", "91.224", 4, 5,
  "Nb", "Niobium", "92.90628", 5, 5,
  "Mo", "Molybdenum", "95.96", 6, 5,
  "Tc", "Technetium", "(98)", 7, 5,
  "Ru", "Ruthenium", "101.07", 8, 5,
  "Rh", "Rhodium", "102.9055", 9, 5,
  "Pd", "Palladium", "106.42", 10, 5,
  "Ag", "Silver", "107.8682", 11, 5,
  "Cd", "Cadmium", "112.411", 12, 5,
  "In", "Indium", "114.818", 13, 5,
  "Sn", "Tin", "118.71", 14, 5,
  "Sb", "Antimony", "121.76", 15, 5,
  "Te", "Tellurium", "127.6", 16, 5,
  "I", "Iodine", "126.90447", 17, 5,
  "Xe", "Xenon", "131.293", 18, 5,
  "Cs", "Caesium", "132.9054", 1, 6,
  "Ba", "Barium", "132.9054", 2, 6,
  "La", "Lanthanum", "138.90547", 4, 9,
  "Ce", "Cerium", "140.116", 5, 9,
  "Pr", "Praseodymium", "140.90765", 6, 9,
  "Nd", "Neodymium", "144.242", 7, 9,
  "Pm", "Promethium", "(145)", 8, 9,
  "Sm", "Samarium", "150.36", 9, 9,
  "Eu", "Europium", "151.964", 10, 9,
  "Gd", "Gadolinium", "157.25", 11, 9,
  "Tb", "Terbium", "158.92535", 12, 9,
  "Dy", "Dysprosium", "162.5", 13, 9,
  "Ho", "Holmium", "164.93032", 14, 9,
  "Er", "Erbium", "167.259", 15, 9,
  "Tm", "Thulium", "168.93421", 16, 9,
  "Yb", "Ytterbium", "173.054", 17, 9,
  "Lu", "Lutetium", "174.9668", 18, 9,
  "Hf", "Hafnium", "178.49", 4, 6,
  "Ta", "Tantalum", "180.94788", 5, 6,
  "W", "Tungsten", "183.84", 6, 6,
  "Re", "Rhenium", "186.207", 7, 6,
  "Os", "Osmium", "190.23", 8, 6,
  "Ir", "Iridium", "192.217", 9, 6,
  "Pt", "Platinum", "195.084", 10, 6,
  "Au", "Gold", "196.966569", 11, 6,
  "Hg", "Mercury", "200.59", 12, 6,
  "Tl", "Thallium", "204.3833", 13, 6,
  "Pb", "Lead", "207.2", 14, 6,
  "Bi", "Bismuth", "208.9804", 15, 6,
  "Po", "Polonium", "(209)", 16, 6,
  "At", "Astatine", "(210)", 17, 6,
  "Rn", "Radon", "(222)", 18, 6,
  "Fr", "Francium", "(223)", 1, 7,
  "Ra", "Radium", "(226)", 2, 7,
  "Ac", "Actinium", "(227)", 4, 10,
  "Th", "Thorium", "232.03806", 5, 10,
  "Pa", "Protactinium", "231.0588", 6, 10,
  "U", "Uranium", "238.02891", 7, 10,
  "Np", "Neptunium", "(237)", 8, 10,
  "Pu", "Plutonium", "(244)", 9, 10,
  "Am", "Americium", "(243)", 10, 10,
  "Cm", "Curium", "(247)", 11, 10,
  "Bk", "Berkelium", "(247)", 12, 10,
  "Cf", "Californium", "(251)", 13, 10,
  "Es", "Einstenium", "(252)", 14, 10,
  "Fm", "Fermium", "(257)", 15, 10,
  "Md", "Mendelevium", "(258)", 16, 10,
  "No", "Nobelium", "(259)", 17, 10,
  "Lr", "Lawrencium", "(262)", 18, 10,
  "Rf", "Rutherfordium", "(267)", 4, 7,
  "Db", "Dubnium", "(268)", 5, 7,
  "Sg", "Seaborgium", "(271)", 6, 7,
  "Bh", "Bohrium", "(272)", 7, 7,
  "Hs", "Hassium", "(270)", 8, 7,
  "Mt", "Meitnerium", "(276)", 9, 7,
  "Ds", "Darmstadium", "(281)", 10, 7,
  "Rg", "Roentgenium", "(280)", 11, 7,
  "Cn", "Copernicium", "(285)", 12, 7,
  "Nh", "Nihonium", "(286)", 13, 7,
  "Fl", "Flerovium", "(289)", 14, 7,
  "Mc", "Moscovium", "(290)", 15, 7,
  "Lv", "Livermorium", "(293)", 16, 7,
  "Ts", "Tennessine", "(294)", 17, 7,
  "Og", "Oganesson", "(294)", 18, 7,
];

const FORMATIONS: readonly { key: Formation; label: string }[] = [
  { key: "table", label: "TABLE" },
  { key: "sphere", label: "SPHERE" },
  { key: "helix", label: "HELIX" },
  { key: "grid", label: "GRID" },
];

export default function ThreejsCss3dPeriodicTableDemo() {
  const stageRef = useRef<HTMLDivElement>(null);
  const transformFnRef = useRef<((mode: Formation, duration?: number) => void) | null>(null);
  const handleResizeRef = useRef<(() => void) | null>(null);
  const [formation, setFormation] = useState<Formation>("table");
  const [selected, setSelected] = useState<ElementInfo | null>(null);

  useEffect(() => {
    const container = stageRef.current;
    if (!container) return;

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 460;
    const aspect = width / height;

    const camera = new THREE.PerspectiveCamera(40, aspect, 1, 10000);
    camera.position.z = Math.max(3000, Math.min(4400, Math.round(3700 / Math.max(0.8, aspect))));

    const scene = new THREE.Scene();
    const objects: CSS3DObject[] = [];
    const targets: Record<Formation, THREE.Object3D[]> = {
      table: [],
      sphere: [],
      helix: [],
      grid: [],
    };
    const tweenGroup = new TweenGroup();

    // Deterministic seeded opacity matching original visual variety
    let seed = 1337;
    const nextRand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };

    // Build table elements
    for (let i = 0; i < TABLE_DATA.length; i += 5) {
      const symbolText = String(TABLE_DATA[i]);
      const nameText = String(TABLE_DATA[i + 1]);
      const massText = String(TABLE_DATA[i + 2]);
      const col = Number(TABLE_DATA[i + 3]);
      const row = Number(TABLE_DATA[i + 4]);
      const atomicNumber = i / 5 + 1;

      const element = document.createElement("div");
      element.className = "threejs-css3d-periodictable-element";
      element.style.backgroundColor = `rgba(0,127,127,${(nextRand() * 0.5 + 0.25).toFixed(3)})`;

      const number = document.createElement("div");
      number.className = "threejs-css3d-periodictable-number";
      number.textContent = String(atomicNumber);
      element.appendChild(number);

      const symbol = document.createElement("div");
      symbol.className = "threejs-css3d-periodictable-symbol";
      symbol.textContent = symbolText;
      element.appendChild(symbol);

      const details = document.createElement("div");
      details.className = "threejs-css3d-periodictable-details";
      details.appendChild(document.createTextNode(nameText));
      details.appendChild(document.createElement("br"));
      details.appendChild(document.createTextNode(massText));
      element.appendChild(details);

      element.addEventListener("click", () => {
        setSelected({ number: atomicNumber, symbol: symbolText, name: nameText, mass: massText });
      });

      const objectCSS = new CSS3DObject(element);
      objectCSS.position.x = nextRand() * 4000 - 2000;
      objectCSS.position.y = nextRand() * 4000 - 2000;
      objectCSS.position.z = nextRand() * 4000 - 2000;
      scene.add(objectCSS);
      objects.push(objectCSS);

      const targetObj = new THREE.Object3D();
      targetObj.position.x = col * 140 - 1330;
      targetObj.position.y = -(row * 180) + 990;
      targets.table.push(targetObj);
    }

    // Sphere targets
    const vector = new THREE.Vector3();
    for (let i = 0, l = objects.length; i < l; i++) {
      const phi = Math.acos(-1 + (2 * i) / l);
      const theta = Math.sqrt(l * Math.PI) * phi;

      const object = new THREE.Object3D();
      object.position.setFromSphericalCoords(800, phi, theta);
      vector.copy(object.position).multiplyScalar(2);
      object.lookAt(vector);
      targets.sphere.push(object);
    }

    // Helix targets
    for (let i = 0, l = objects.length; i < l; i++) {
      const theta = i * 0.175 + Math.PI;
      const y = -(i * 8) + 450;

      const object = new THREE.Object3D();
      object.position.setFromCylindricalCoords(900, theta, y);
      vector.x = object.position.x * 2;
      vector.y = object.position.y;
      vector.z = object.position.z * 2;
      object.lookAt(vector);
      targets.helix.push(object);
    }

    // Grid targets
    for (let i = 0; i < objects.length; i++) {
      const object = new THREE.Object3D();
      object.position.x = (i % 5) * 400 - 800;
      object.position.y = -(Math.floor(i / 5) % 5) * 400 + 800;
      object.position.z = Math.floor(i / 25) * 1000 - 2000;
      targets.grid.push(object);
    }

    const renderer = new CSS3DRenderer();
    renderer.setSize(width, height);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const render = () => {
      renderer.render(scene, camera);
    };

    const controls = new TrackballControls(camera, renderer.domElement);
    controls.minDistance = 500;
    controls.maxDistance = 7000;
    controls.addEventListener("change", render);

    const transform = (mode: Formation, duration = 1800) => {
      tweenGroup.removeAll();
      const targetList = targets[mode];

      for (let i = 0; i < objects.length; i++) {
        const object = objects[i];
        const target = targetList[i];

        new Tween(object.position, tweenGroup)
          .to(
            { x: target.position.x, y: target.position.y, z: target.position.z },
            Math.random() * duration + duration
          )
          .easing(Easing.Exponential.InOut)
          .start();

        new Tween(object.rotation, tweenGroup)
          .to(
            { x: target.rotation.x, y: target.rotation.y, z: target.rotation.z },
            Math.random() * duration + duration
          )
          .easing(Easing.Exponential.InOut)
          .start();
      }

      new Tween({ t: 0 }, tweenGroup)
        .to({ t: 1 }, duration * 2)
        .onUpdate(render)
        .start();
    };

    transformFnRef.current = transform;
    handleResizeRef.current = () => controls.handleResize();

    const onResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      controls.handleResize();
      render();
    };

    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    // Initial fly-in into Table formation
    transform("table", 1400);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      tweenGroup.update();
      controls.update();
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      tweenGroup.removeAll();
      controls.removeEventListener("change", render);
      controls.dispose();
      transformFnRef.current = null;
      handleResizeRef.current = null;
      container.innerHTML = "";
    };
  }, []);

  const switchFormation = useCallback((mode: Formation) => {
    setFormation(mode);
    transformFnRef.current?.(mode, 1600);
  }, []);

  return (
    <div className="flex w-full flex-col gap-3">
      <div
        className="threejs-css3d-periodictable-root"
        onPointerDown={() => handleResizeRef.current?.()}
      >
        <div ref={stageRef} className="threejs-css3d-periodictable-stage" />

        {selected && (
          <div className="threejs-css3d-periodictable-hud">
            #{selected.number} {selected.symbol} · {selected.name} ({selected.mass})
          </div>
        )}

        <div className="threejs-css3d-periodictable-menu" role="group" aria-label="阵型切换">
          {FORMATIONS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => switchFormation(item.key)}
              className={`threejs-css3d-periodictable-btn${
                formation === item.key ? " threejs-css3d-periodictable-btn--active" : ""
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        点击底部按钮在 Table / Sphere / Helix / Grid 四种 3D DOM 阵型间平滑变形，拖拽可 360° 轨迹球旋转、滚轮缩放
      </p>
    </div>
  );
}
