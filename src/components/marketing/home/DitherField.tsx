"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

/**
 * Animated ordered-dither noise field matching the m01-hero.png backdrop:
 * pale blue paper, cobalt blobs rendered as a 4×4 Bayer dot screen.
 * Rendered as one full-viewport shader quad.
 */
const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const fragment = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform vec2 uRes;      // drawing-buffer px
  uniform vec2 uMouse;    // 0..1
  uniform float uCell;    // dither cell size in buffer px
  uniform vec3 uLight;
  uniform vec3 uDark;
  varying vec2 vUv;

  vec3 mod289(vec3 x){ return x - floor(x * (1.0/289.0)) * 289.0; }
  vec2 mod289(vec2 x){ return x - floor(x * (1.0/289.0)) * 289.0; }
  vec3 permute(vec3 x){ return mod289(((x*34.0)+1.0)*x); }
  float snoise(vec2 v){
    const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
    vec2 i = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz; x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
    m = m*m; m = m*m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  float bayer4(vec2 p){
    int x = int(mod(p.x, 4.0)); int y = int(mod(p.y, 4.0));
    int i = x + y * 4;
    float m[16];
    m[0]=0.0; m[1]=8.0; m[2]=2.0; m[3]=10.0;
    m[4]=12.0; m[5]=4.0; m[6]=14.0; m[7]=6.0;
    m[8]=3.0; m[9]=11.0; m[10]=1.0; m[11]=9.0;
    m[12]=15.0; m[13]=7.0; m[14]=13.0; m[15]=5.0;
    float v = 0.0;
    for (int k = 0; k < 16; k++) { if (k == i) v = m[k]; }
    return (v + 0.5) / 16.0;
  }

  void main(){
    vec2 cell = floor(gl_FragCoord.xy / uCell);
    vec2 local = fract(gl_FragCoord.xy / uCell);
    vec2 uv = (cell * uCell) / uRes.y;           // aspect-correct, cell-quantised
    float t = uTime * 0.045;

    vec2 m = (uMouse - 0.5) * vec2(uRes.x / uRes.y, 1.0);
    vec2 p = uv * 2.2 + vec2(t, -t * 0.6) + m * 0.25;
    float n = snoise(p) * 0.6 + snoise(p * 2.1 + 7.3 - t) * 0.3 + snoise(p * 4.3 - 3.1) * 0.12;
    float d = smoothstep(-0.25, 0.75, n);         // density 0..1

    // brighten a soft halo around the pointer
    float halo = 1.0 - smoothstep(0.0, 0.45, distance(uv, vec2(uMouse.x * uRes.x / uRes.y, uMouse.y)));
    d = clamp(d - halo * 0.18, 0.0, 1.0);

    float on = step(bayer4(cell), d);
    // square dots that don't fill the whole cell, like the PNG
    float dot = step(0.18, local.x) * step(local.x, 0.92) * step(0.18, local.y) * step(local.y, 0.92);
    vec3 col = mix(uLight, uDark, on * mix(1.0, dot, smoothstep(0.85, 0.35, d)));
    gl_FragColor = vec4(col, 1.0);
  }
`;

function Field() {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const { size, gl } = useThree();
  const mouse = useRef(new THREE.Vector2(0.5, 0.5));
  const target = useRef(new THREE.Vector2(0.5, 0.5));

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uRes: { value: new THREE.Vector2(1, 1) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uCell: { value: 6 },
      uLight: { value: new THREE.Color("#C5DAFB") },
      uDark: { value: new THREE.Color("#2B3FBE") },
    }),
    [],
  );

  useEffect(() => {
    const el = gl.domElement;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      target.current.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [gl]);

  useFrame((_, delta) => {
    if (!mat.current) return;
    const dpr = gl.getPixelRatio();
    const u = mat.current.uniforms;
    u.uTime.value += Math.min(delta, 0.05);
    u.uRes.value.set(size.width * dpr, size.height * dpr);
    u.uCell.value = 6 * dpr;
    mouse.current.lerp(target.current, 0.05);
    u.uMouse.value.copy(mouse.current);
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={mat} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} depthWrite={false} depthTest={false} />
    </mesh>
  );
}

export default function DitherField({ active = true }: { active?: boolean }) {
  return (
    <Canvas
      className="!absolute inset-0"
      dpr={[1, 1.5]}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: false, alpha: false, powerPreference: "low-power" }}
      orthographic
      aria-hidden
    >
      <Field />
    </Canvas>
  );
}
