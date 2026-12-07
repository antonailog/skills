/**
 * @license MIT (Morgan Villedieu / Rysana, Inc. / LiveKit, Inc.)
 */

import React, { useEffect, useRef, type ComponentPropsWithoutRef } from 'react';

const PRECISIONS = ['lowp', 'mediump', 'highp'];
const FS_MAIN_SHADER = `\nvoid main(void){
    vec4 color = vec4(0.0,0.0,0.0,1.0);
    mainImage( color, gl_FragCoord.xy );
    gl_FragColor = color;
}`;
const BASIC_FS = `void mainImage( out vec4 fragColor, in vec2 fragCoord ) {
    vec2 uv = fragCoord/iResolution.xy;
    vec3 col = 0.5 + 0.5*cos(iTime+uv.xyx+vec3(0,2,4));
    fragColor = vec4(col,1.0);
}`;
const BASIC_VS = `attribute vec3 aVertexPosition;
void main(void) {
    gl_Position = vec4(aVertexPosition, 1.0);
}`;
const UNIFORM_TIME = 'iTime';
const UNIFORM_TIMEDELTA = 'iTimeDelta';
const UNIFORM_DATE = 'iDate';
const UNIFORM_FRAME = 'iFrame';
const UNIFORM_MOUSE = 'iMouse';
const UNIFORM_RESOLUTION = 'iResolution';

type Vector4<T = number> = [T, T, T, T];
type UniformType = keyof Uniforms;

function isMatrixType(t: string, v: number[] | number): v is number[] {
  return t.includes('Matrix') && Array.isArray(v);
}
function isVectorListType(t: string, v: number[] | number): v is number[] {
  return t.includes('v') && Array.isArray(v) && v.length > Number.parseInt(t.charAt(0));
}
function isVectorType(t: string, v: number[] | number): v is Vector4 {
  return !t.includes('v') && Array.isArray(v) && v.length > Number.parseInt(t.charAt(0));
}

const processUniform = <T extends UniformType>(
  gl: WebGLRenderingContext,
  location: WebGLUniformLocation,
  t: T,
  value: number | number[],
) => {
  if (isVectorType(t, value)) {
    switch (t) {
      case '2f':
        return gl.uniform2f(location, value[0], value[1]);
      case '3f':
        return gl.uniform3f(location, value[0], value[1], value[2]);
      case '4f':
        return gl.uniform4f(location, value[0], value[1], value[2], value[3]);
      case '2i':
        return gl.uniform2i(location, value[0], value[1]);
      case '3i':
        return gl.uniform3i(location, value[0], value[1], value[2]);
      case '4i':
        return gl.uniform4i(location, value[0], value[1], value[2], value[3]);
    }
  }
  if (typeof value === 'number') {
    switch (t) {
      case '1i':
        return gl.uniform1i(location, value);
      default:
        return gl.uniform1f(location, value);
    }
  }
  switch (t) {
    case '1iv':
      return gl.uniform1iv(location, value);
    case '2iv':
      return gl.uniform2iv(location, value);
    case '3iv':
      return gl.uniform3iv(location, value);
    case '4iv':
      return gl.uniform4iv(location, value);
    case '1fv':
      return gl.uniform1fv(location, value);
    case '2fv':
      return gl.uniform2fv(location, value);
    case '3fv':
      return gl.uniform3fv(location, value);
    case '4fv':
      return gl.uniform4fv(location, value);
    case 'Matrix2fv':
      return gl.uniformMatrix2fv(location, false, value);
    case 'Matrix3fv':
      return gl.uniformMatrix3fv(location, false, value);
    case 'Matrix4fv':
      return gl.uniformMatrix4fv(location, false, value);
  }
};

const uniformTypeToGLSLType = (t: string) => {
  switch (t) {
    case '1f':
      return 'float';
    case '2f':
      return 'vec2';
    case '3f':
      return 'vec3';
    case '4f':
      return 'vec4';
    case '1i':
      return 'int';
    case '2i':
      return 'ivec2';
    case '3i':
      return 'ivec3';
    case '4i':
      return 'ivec4';
    case '1iv':
      return 'int';
    case '2iv':
      return 'ivec2';
    case '3iv':
      return 'ivec3';
    case '4iv':
      return 'ivec4';
    case '1fv':
      return 'float';
    case '2fv':
      return 'vec2';
    case '3fv':
      return 'vec3';
    case '4fv':
      return 'vec4';
    case 'Matrix2fv':
      return 'mat2';
    case 'Matrix3fv':
      return 'mat3';
    case 'Matrix4fv':
      return 'mat4';
    default:
      return undefined;
  }
};

const insertStringAtIndex = (currentString: string, string: string, index: number) =>
  index > 0
    ? currentString.substring(0, index) +
      string +
      currentString.substring(index, currentString.length)
    : string + currentString;

type Uniform = { type: string; value: number[] | number };
type Uniforms = Record<string, Uniform>;

export interface ReactShaderToyProps {
  fs: string;
  vs?: string;
  uniforms?: Uniforms;
  clearColor?: Vector4;
  precision?: 'highp' | 'lowp' | 'mediump';
  style?: React.CSSProperties;
  contextAttributes?: Record<string, unknown>;
  devicePixelRatio?: number;
  onError?: (error: string) => void;
  onWarning?: (warning: string) => void;
  animateWhenNotVisible?: boolean;
}

export function ReactShaderToy({
  fs,
  vs = BASIC_VS,
  uniforms: propUniforms,
  clearColor = [0, 0, 0, 0],
  precision = 'highp',
  style,
  contextAttributes = { alpha: true, premultipliedAlpha: true },
  devicePixelRatio = 1,
  onError = console.error,
  onWarning = console.warn,
  animateWhenNotVisible = false,
  ...canvasProps
}: ReactShaderToyProps & ComponentPropsWithoutRef<'canvas'>) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glRef = useRef<WebGLRenderingContext | null>(null);
  const squareVerticesBufferRef = useRef<WebGLBuffer | null>(null);
  const shaderProgramRef = useRef<WebGLProgram | null>(null);
  const vertexPositionAttributeRef = useRef<number | undefined>(undefined);
  const animFrameIdRef = useRef<number | undefined>(undefined);
  const initFrameIdRef = useRef<number | undefined>(undefined);
  const isVisibleRef = useRef(true);
  const isDrawLoopRunningRef = useRef(false);
  const animateWhenNotVisibleRef = useRef(animateWhenNotVisible);
  const timerRef = useRef(0);
  const lastTimeRef = useRef(0);
  const resizeObserverRef = useRef<ResizeObserver | undefined>(undefined);
  const uniformsRef = useRef<
    Record<
      string,
      { type: string; isNeeded: boolean; value?: number[] | number; arraySize?: string }
    >
  >({
    [UNIFORM_TIME]: { type: 'float', isNeeded: false, value: 0 },
    [UNIFORM_TIMEDELTA]: { type: 'float', isNeeded: false, value: 0 },
    [UNIFORM_DATE]: { type: 'vec4', isNeeded: false, value: [0, 0, 0, 0] },
    [UNIFORM_MOUSE]: { type: 'vec4', isNeeded: false, value: [0, 0, 0, 0] },
    [UNIFORM_RESOLUTION]: { type: 'vec2', isNeeded: false, value: [0, 0] },
    [UNIFORM_FRAME]: { type: 'int', isNeeded: false, value: 0 },
  });
  const propsUniformsRef = useRef<Uniforms | undefined>(propUniforms);

  const onResize = () => {
    const gl = glRef.current;
    const canvas = canvasRef.current;
    if (!gl || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    const displayWidth = Math.max(1, Math.floor(rect.width * devicePixelRatio));
    const displayHeight = Math.max(1, Math.floor(rect.height * devicePixelRatio));
    gl.canvas.width = displayWidth;
    gl.canvas.height = displayHeight;
    if (uniformsRef.current.iResolution?.isNeeded && shaderProgramRef.current) {
      const rUniform = gl.getUniformLocation(shaderProgramRef.current, UNIFORM_RESOLUTION);
      gl.uniform2fv(rUniform, [gl.canvas.width, gl.canvas.height]);
    }
  };

  const setUniforms = (timestamp: number) => {
    const gl = glRef.current;
    if (!gl || !shaderProgramRef.current) return;
    const delta = lastTimeRef.current ? Math.min(0.1, (timestamp - lastTimeRef.current) / 1000) : 0;
    lastTimeRef.current = timestamp;
    const currentPropsUniforms = propsUniformsRef.current;
    if (currentPropsUniforms) {
      for (const name of Object.keys(currentPropsUniforms)) {
        const currentUniform = currentPropsUniforms[name];
        if (!currentUniform) continue;
        if (uniformsRef.current[name]?.isNeeded) {
          const customUniformLocation = gl.getUniformLocation(shaderProgramRef.current, name);
          if (!customUniformLocation) continue;
          processUniform(
            gl,
            customUniformLocation,
            currentUniform.type as UniformType,
            currentUniform.value,
          );
        }
      }
    }
    if (uniformsRef.current.iResolution?.isNeeded) {
      const rUniform = gl.getUniformLocation(shaderProgramRef.current, UNIFORM_RESOLUTION);
      gl.uniform2fv(rUniform, [gl.canvas.width, gl.canvas.height]);
    }
    if (uniformsRef.current.iTime?.isNeeded) {
      const timeUniform = gl.getUniformLocation(shaderProgramRef.current, UNIFORM_TIME);
      gl.uniform1f(timeUniform, (timerRef.current += delta));
    }
    if (uniformsRef.current.iTimeDelta?.isNeeded) {
      const timeDeltaUniform = gl.getUniformLocation(shaderProgramRef.current, UNIFORM_TIMEDELTA);
      gl.uniform1f(timeDeltaUniform, delta);
    }
    if (uniformsRef.current.iFrame?.isNeeded) {
      const frameUniform = gl.getUniformLocation(shaderProgramRef.current, UNIFORM_FRAME);
      const frame = uniformsRef.current.iFrame.value as number;
      gl.uniform1i(frameUniform, frame);
      uniformsRef.current.iFrame.value = frame + 1;
    }
  };

  const drawScene = (timestamp: number) => {
    const gl = glRef.current;
    if (!gl) {
      isDrawLoopRunningRef.current = false;
      return;
    }
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bindBuffer(gl.ARRAY_BUFFER, squareVerticesBufferRef.current);
    gl.vertexAttribPointer(vertexPositionAttributeRef.current ?? 0, 3, gl.FLOAT, false, 0, 0);
    setUniforms(timestamp);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (animateWhenNotVisibleRef.current || isVisibleRef.current) {
      animFrameIdRef.current = requestAnimationFrame(drawScene);
    } else {
      isDrawLoopRunningRef.current = false;
    }
  };

  useEffect(() => {
    propsUniformsRef.current = propUniforms;
  }, [propUniforms]);

  useEffect(() => {
    animateWhenNotVisibleRef.current = animateWhenNotVisible;
    if (animateWhenNotVisible) isVisibleRef.current = true;
  }, [animateWhenNotVisible]);

  useEffect(() => {
    if (animateWhenNotVisible || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isVisibleRef.current = entry.isIntersecting;
          if (entry.isIntersecting && !isDrawLoopRunningRef.current && glRef.current) {
            isDrawLoopRunningRef.current = true;
            animFrameIdRef.current = requestAnimationFrame(drawScene);
          }
        }
      },
      { threshold: 0 },
    );
    observer.observe(canvas);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animateWhenNotVisible]);

  useEffect(() => {
    const createShader = (gl: WebGLRenderingContext, type: number, code: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        const logMsg = gl.getShaderInfoLog(shader);
        gl.deleteShader(shader);
        onError?.(`Shader compiler log: ${logMsg}`);
        return null;
      }
      return shader;
    };

    const preProcessFragment = (fragment: string) => {
      const isValidPrecision = PRECISIONS.includes(precision ?? 'highp');
      const precisionString = `precision ${isValidPrecision ? precision : PRECISIONS[1]} float;\n`;
      if (!isValidPrecision) onWarning?.(`Invalid precision ${precision}`);
      let fragmentShader = precisionString
        .concat(`#define DPR ${devicePixelRatio.toFixed(1)}\n`)
        .concat(fragment.replace(/texture\(/g, 'texture2D('));
      for (const uniform of Object.keys(uniformsRef.current)) {
        if (fragment.includes(uniform)) {
          const u = uniformsRef.current[uniform];
          if (!u) continue;
          fragmentShader = insertStringAtIndex(
            fragmentShader,
            `uniform ${u.type} ${uniform}${u.arraySize || ''}; \n`,
            fragmentShader.lastIndexOf(precisionString) + precisionString.length,
          );
          u.isNeeded = true;
        }
      }
      if (fragment.includes('mainImage')) {
        fragmentShader = fragmentShader.concat(FS_MAIN_SHADER);
      }
      return fragmentShader;
    };

    function init() {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const gl = (canvas.getContext('webgl', contextAttributes) ||
        canvas.getContext('experimental-webgl', contextAttributes)) as WebGLRenderingContext | null;
      if (!gl) return;
      glRef.current = gl;

      if (propUniforms) {
        for (const name of Object.keys(propUniforms)) {
          const uniform = propUniforms[name];
          if (!uniform) continue;
          const { value, type } = uniform;
          const glslType = uniformTypeToGLSLType(type);
          if (!glslType) continue;
          const extra: { arraySize?: string } = {};
          if (isMatrixType(type, value)) {
            const val = Number.parseInt(type.charAt(type.length - 3));
            const count = Math.floor(value.length / (val * val));
            if (value.length > val * val) extra.arraySize = `[${count}]`;
          } else if (isVectorListType(type, value)) {
            extra.arraySize = `[${Math.floor(value.length / Number.parseInt(type.charAt(0)))}]`;
          }
          uniformsRef.current[name] = { type: glslType, isNeeded: false, value, ...extra };
        }
      }

      gl.clearColor(...clearColor);
      gl.clearDepth(1.0);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);

      const fragObj = createShader(gl, gl.FRAGMENT_SHADER, preProcessFragment(fs || BASIC_FS));
      const vertObj = createShader(gl, gl.VERTEX_SHADER, vs || BASIC_VS);
      const program = gl.createProgram();
      if (!program || !fragObj || !vertObj) return;
      gl.attachShader(program, vertObj);
      gl.attachShader(program, fragObj);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        onError?.(`Unable to link shader program: ${gl.getProgramInfoLog(program)}`);
        return;
      }
      shaderProgramRef.current = program;
      gl.useProgram(program);
      vertexPositionAttributeRef.current = gl.getAttribLocation(program, 'aVertexPosition');
      gl.enableVertexAttribArray(vertexPositionAttributeRef.current);

      squareVerticesBufferRef.current = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, squareVerticesBufferRef.current);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([1.0, 1.0, 0.0, -1.0, 1.0, 0.0, 1.0, -1.0, 0.0, -1.0, -1.0, 0.0]),
        gl.STATIC_DRAW,
      );

      resizeObserverRef.current = new ResizeObserver(onResize);
      resizeObserverRef.current.observe(canvas);
      onResize();

      if (!isDrawLoopRunningRef.current) {
        isDrawLoopRunningRef.current = true;
        animFrameIdRef.current = requestAnimationFrame(drawScene);
      }
    }

    initFrameIdRef.current = requestAnimationFrame(init);

    return () => {
      const gl = glRef.current;
      if (gl) {
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        gl.useProgram(null);
        gl.deleteProgram(shaderProgramRef.current ?? null);
        shaderProgramRef.current = null;
      }
      resizeObserverRef.current?.disconnect();
      cancelAnimationFrame(initFrameIdRef.current ?? 0);
      cancelAnimationFrame(animFrameIdRef.current ?? 0);
      isDrawLoopRunningRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <canvas ref={canvasRef} style={{ height: '100%', width: '100%', ...style }} {...canvasProps} />
  );
}
