// Ported from robin-dela/hover-effect (MIT License)
// Original authorship: Robin Delaporte (https://github.com/robin-dela/hover-effect)

import * as THREE from "three";
import gsap from "gsap";

export interface HoverEffectOptions {
  parent: HTMLElement;
  displacementImage: string;
  image1: string;
  image2: string;
  imagesRatio?: number;
  intensity?: number;
  intensity1?: number;
  intensity2?: number;
  angle?: number;
  angle1?: number;
  angle2?: number;
  speed?: number;
  speedIn?: number;
  speedOut?: number;
  hover?: boolean;
  easing?: string;
  onStateChange?: (isSecond: boolean) => void;
}

export interface HoverEffectInstance {
  next: () => void;
  previous: () => void;
  dispose: () => void;
}

const VERTEX_SHADER = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}
`;

const FRAGMENT_SHADER = `
varying vec2 vUv;

uniform float dispFactor;
uniform float dpr;
uniform sampler2D disp;

uniform sampler2D texture1;
uniform sampler2D texture2;
uniform float angle1;
uniform float angle2;
uniform float intensity1;
uniform float intensity2;
uniform vec4 res;
uniform vec2 parent;

mat2 getRotM(float angle) {
  float s = sin(angle);
  float c = cos(angle);
  return mat2(c, -s, s, c);
}

void main() {
  vec4 disp = texture2D(disp, vUv);
  vec2 dispVec = vec2(disp.r, disp.g);

  vec2 uv = 0.5 * gl_FragCoord.xy / (res.xy) ;
  vec2 myUV = (uv - vec2(0.5))*res.zw + vec2(0.5);

  vec2 distortedPosition1 = myUV + getRotM(angle1) * dispVec * intensity1 * dispFactor;
  vec2 distortedPosition2 = myUV + getRotM(angle2) * dispVec * intensity2 * (1.0 - dispFactor);
  vec4 _texture1 = texture2D(texture1, distortedPosition1);
  vec4 _texture2 = texture2D(texture2, distortedPosition2);
  gl_FragColor = mix(_texture1, _texture2, dispFactor);
}
`;

export function createHoverEffect(opts: HoverEffectOptions): HoverEffectInstance {
  const { parent, displacementImage, image1, image2, onStateChange } = opts;
  const imagesRatio = opts.imagesRatio ?? 1.0;
  const intensity1 = opts.intensity1 ?? opts.intensity ?? 1;
  const intensity2 = opts.intensity2 ?? opts.intensity ?? 1;
  const commonAngle = opts.angle ?? Math.PI / 4;
  const angle1 = opts.angle1 ?? commonAngle;
  const angle2 = opts.angle2 ?? -commonAngle * 3;
  const speedIn = opts.speedIn ?? opts.speed ?? 1.6;
  const speedOut = opts.speedOut ?? opts.speed ?? 1.2;
  const userHover = opts.hover ?? true;
  const easing = opts.easing ?? "expo.out";

  let disposed = false;

  const initW = Math.max(1, parent.offsetWidth);
  const initH = Math.max(1, parent.offsetHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(
    initW / -2,
    initW / 2,
    initH / 2,
    initH / -2,
    1,
    1000,
  );
  camera.position.z = 1;

  const renderer = new THREE.WebGLRenderer({
    antialias: false,
    alpha: true,
  });
  renderer.setPixelRatio(2.0);
  renderer.setClearColor(0xffffff, 0.0);
  renderer.setSize(initW, initH);
  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  parent.appendChild(renderer.domElement);

  const render = () => {
    if (disposed) return;
    renderer.render(scene, camera);
  };

  const loader = new THREE.TextureLoader();
  loader.crossOrigin = "";

  const disp = loader.load(displacementImage, render);
  disp.magFilter = disp.minFilter = THREE.LinearFilter;

  const texture1 = loader.load(image1, render);
  const texture2 = loader.load(image2, render);
  texture1.magFilter = texture2.magFilter = THREE.LinearFilter;
  texture1.minFilter = texture2.minFilter = THREE.LinearFilter;

  const computeAspect = (w: number, h: number): [number, number] => {
    if (h / w < imagesRatio) {
      return [1, h / w / imagesRatio];
    }
    return [(w / h) * imagesRatio, 1];
  };

  const [a1, a2] = computeAspect(initW, initH);

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      intensity1: { value: intensity1 },
      intensity2: { value: intensity2 },
      dispFactor: { value: 0.0 },
      angle1: { value: angle1 },
      angle2: { value: angle2 },
      texture1: { value: texture1 },
      texture2: { value: texture2 },
      disp: { value: disp },
      res: { value: new THREE.Vector4(initW, initH, a1, a2) },
      dpr: { value: window.devicePixelRatio },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    transparent: true,
    opacity: 1.0,
  });

  const geometry = new THREE.PlaneGeometry(initW, initH, 1);
  const object = new THREE.Mesh(geometry, mat);
  scene.add(object);

  const transitionIn = () => {
    if (disposed) return;
    onStateChange?.(true);
    gsap.to(mat.uniforms.dispFactor, {
      duration: speedIn,
      value: 1,
      ease: easing,
      overwrite: true,
      onUpdate: render,
      onComplete: render,
    });
  };

  const transitionOut = () => {
    if (disposed) return;
    onStateChange?.(false);
    gsap.to(mat.uniforms.dispFactor, {
      duration: speedOut,
      value: 0,
      ease: easing,
      overwrite: true,
      onUpdate: render,
      onComplete: render,
    });
  };

  if (userHover) {
    parent.addEventListener("mouseenter", transitionIn);
    parent.addEventListener("touchstart", transitionIn, { passive: true });
    parent.addEventListener("mouseleave", transitionOut);
    parent.addEventListener("touchend", transitionOut, { passive: true });
  }

  const handleResize = () => {
    if (disposed) return;
    const w = Math.max(1, parent.offsetWidth);
    const h = Math.max(1, parent.offsetHeight);
    const [na1, na2] = computeAspect(w, h);
    camera.left = w / -2;
    camera.right = w / 2;
    camera.top = h / 2;
    camera.bottom = h / -2;
    camera.updateProjectionMatrix();
    object.scale.set(w / initW, h / initH, 1);
    mat.uniforms.res.value = new THREE.Vector4(w, h, na1, na2);
    renderer.setSize(w, h);
    render();
  };

  const ro = new ResizeObserver(handleResize);
  ro.observe(parent);
  window.addEventListener("resize", handleResize);

  render();

  return {
    next: transitionIn,
    previous: transitionOut,
    dispose: () => {
      disposed = true;
      gsap.killTweensOf(mat.uniforms.dispFactor);
      ro.disconnect();
      window.removeEventListener("resize", handleResize);
      if (userHover) {
        parent.removeEventListener("mouseenter", transitionIn);
        parent.removeEventListener("touchstart", transitionIn);
        parent.removeEventListener("mouseleave", transitionOut);
        parent.removeEventListener("touchend", transitionOut);
      }
      geometry.dispose();
      mat.dispose();
      texture1.dispose();
      texture2.dispose();
      disp.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === parent) {
        parent.removeChild(renderer.domElement);
      }
    },
  };
}
