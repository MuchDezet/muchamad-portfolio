'use client';

import { useRef, useEffect, useCallback, memo, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from '@studio-freight/lenis';
import { ZoomParallax } from "@/components/ui/zoom-parallax";

// ── DISSOLVE CANVAS (pure WebGL, tanpa THREE) ─────────────────────────────────
// Shader ini identik dengan shaders.js — FBM noise dissolve dari bawah ke atas.
const DISSOLVE_VERT = `
  attribute vec2 a_pos;
  varying vec2 vUv;
  void main() {
    vUv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const DISSOLVE_FRAG = `
  precision highp float;
  uniform float uProgress;
  uniform vec2 uResolution;
  uniform float uSpread;
  varying vec2 vUv;

  float Hash(vec2 p) {
    vec3 p2 = vec3(p.xy, 1.0);
    return fract(sin(dot(p2, vec3(37.1, 61.7, 12.4))) * 3758.5453123);
  }
  float noise(in vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p);
    f *= f * (3.0 - 2.0 * f);
    return mix(
      mix(Hash(i + vec2(0.0,0.0)), Hash(i + vec2(1.0,0.0)), f.x),
      mix(Hash(i + vec2(0.0,1.0)), Hash(i + vec2(1.0,1.0)), f.x),
      f.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0;
    v += noise(p * 1.0) * 0.5;
    v += noise(p * 2.0) * 0.25;
    v += noise(p * 4.0) * 0.125;
    return v;
  }
  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / uResolution.y;
    vec2 centeredUv = (uv - 0.5) * vec2(aspect, 1.0);
    float dissolveEdge = uv.y - uProgress * 1.2;
    float noiseValue = fbm(centeredUv * 15.0);
    float d = dissolveEdge + noiseValue * uSpread;
    float px = 1.0 / uResolution.y;
    float alpha = 1.0 - smoothstep(-px, px, d);
    gl_FragColor = vec4(1.0, 1.0, 1.0, alpha);
  }
`;

interface DissolveHandle {
  setProgress: (v: number) => void;
  destroy: () => void;
}

function createDissolveCanvas(
  canvas: HTMLCanvasElement
): DissolveHandle {
  const gl = canvas.getContext('webgl')!;

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };

  const prog = gl.createProgram()!;
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, DISSOLVE_VERT));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, DISSOLVE_FRAG));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const posLoc = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  const uProgress = gl.getUniformLocation(prog, 'uProgress');
  const uResolution = gl.getUniformLocation(prog, 'uResolution');
  const uSpread = gl.getUniformLocation(prog, 'uSpread');

  gl.uniform1f(uSpread!, 0.5);

  let progress = 0;
  let rafId = 0;

  // Gunakan canvas.clientWidth / clientHeight agar ukuran presisi 100vh
  const resize = () => {
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uResolution!, canvas.width, canvas.height);
  };
  resize();
  window.addEventListener('resize', resize);

  const render = () => {
    gl.uniform1f(uProgress!, progress);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    rafId = requestAnimationFrame(render);
  };
  render();

  return {
    setProgress: (v: number) => { progress = v; },
    destroy: () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      gl.deleteProgram(prog);
      gl.deleteBuffer(buf);
    },
  };
}

// ── HELPERS ───────────────────────────────────────────────────────────────────
function WordSplit({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className}>
      {text.split(' ').map((word, i, arr) => (
        <span key={i} style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom', paddingBottom: '0.1em' }}>
          <span className="w-inner" style={{ display: 'inline-block', transformOrigin: 'top left' }}>
            {word}{i < arr.length - 1 ? '\u00A0' : ''}
          </span>
        </span>
      ))}
    </span>
  );
}

function CharSplit({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className}>
      {text.split('').map((char, i) =>
        char === ' ' ? <span key={i}>&nbsp;</span> : (
          <span key={i} className="c-inner" style={{ display: 'inline-block', transformOrigin: 'bottom center' }}>
            {char}
          </span>
        )
      )}
    </span>
  );
}

// ── LOGO PARTICLE (WebGL particle hover — sama seperti WordmarkParticle) ──────
const LOGO_VERT = `
precision highp float;
uniform vec2 u_resolution;
uniform float u_pointSize;
attribute vec2 a_position;
attribute vec2 a_texCoord;
varying vec2 v_texCoord;
void main() {
  vec2 zeroToOne = a_position / u_resolution;
  vec2 clipSpace = (zeroToOne * 2.0 - 1.0);
  v_texCoord = a_texCoord;
  gl_Position = vec4(clipSpace * vec2(1.0, -1.0), 0.0, 1.0);
  gl_PointSize = u_pointSize;
}
`;

const LOGO_FRAG = `
precision highp float;
uniform sampler2D u_texture;
uniform vec2 u_resolution;
uniform float u_pointSize;
varying vec2 v_texCoord;
void main() {
  vec2 offset = (gl_PointCoord - vec2(0.5)) * (u_pointSize / u_resolution);
  vec2 finalUV = v_texCoord + offset;
  vec4 color = texture2D(u_texture, finalUV);
  if (color.a < 0.01) discard;
  gl_FragColor = color;
}
`;

const LogoParticle = memo(function LogoParticle({ src, alt }: { src: string; alt: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const LOGO_H = 80;

  // Step 1: Trim transparent padding from the logo and create a clean data URL
  const [trimmedSrc, setTrimmedSrc] = useState<string | null>(null);
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = src;
    img.onload = () => {
      const c = document.createElement('canvas');
      const ctx = c.getContext('2d', { willReadFrequently: true })!;
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      ctx.drawImage(img, 0, 0);
      const px = ctx.getImageData(0, 0, c.width, c.height).data;
      let x1 = c.width, y1 = c.height, x2 = 0, y2 = 0;
      for (let y = 0; y < c.height; y++) {
        for (let x = 0; x < c.width; x++) {
          if (px[(y * c.width + x) * 4 + 3] > 5) {
            if (x < x1) x1 = x; if (x > x2) x2 = x;
            if (y < y1) y1 = y; if (y > y2) y2 = y;
          }
        }
      }
      if (x2 < x1 || y2 < y1) { setTrimmedSrc(src); return; }
      const tw = x2 - x1 + 1, th = y2 - y1 + 1;
      const tc = document.createElement('canvas');
      tc.width = tw; tc.height = th;
      tc.getContext('2d')!.drawImage(c, x1, y1, tw, th, 0, 0, tw, th);
      setTrimmedSrc(tc.toDataURL());
    };
  }, [src]);

  // Step 2: WebGL particle effect (runs after trimmed image is ready)
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!container || !canvas || !img) return;

    const gl = canvas.getContext('webgl', {
      alpha: true, depth: false, stencil: false,
      antialias: true, premultipliedAlpha: false,
    });
    if (!gl) return;

    const containerEl: HTMLDivElement = container;
    const canvasEl: HTMLCanvasElement = canvas;
    const imgEl: HTMLImageElement = img;
    const webgl: WebGLRenderingContext = gl;

    webgl.enable(webgl.BLEND);
    webgl.blendFunc(webgl.SRC_ALPHA, webgl.ONE_MINUS_SRC_ALPHA);

    const compile = (type: number, src: string) => {
      const s = webgl.createShader(type)!;
      webgl.shaderSource(s, src); webgl.compileShader(s); return s;
    };
    const program = webgl.createProgram()!;
    webgl.attachShader(program, compile(webgl.VERTEX_SHADER, LOGO_VERT));
    webgl.attachShader(program, compile(webgl.FRAGMENT_SHADER, LOGO_FRAG));
    webgl.linkProgram(program);

    const cfg = {
      distortionRadius: 55,
      forceStrength: 0.22,
      maxDisplacement: 40,
      returnForce: 0.045,
    };
    const SAMPLE_W = 160;

    let animId = 0;
    let particles: { normX: number; normY: number; origX: number; origY: number; vx: number; vy: number }[] = [];
    let posArr: Float32Array;
    let texArr: Float32Array;
    const posBuf = webgl.createBuffer();
    const texBuf = webgl.createBuffer();
    const texture = webgl.createTexture();
    const mouse = { x: -9999, y: -9999 };
    let animCnt = 0;
    let ptSize = 2;

    // Canvas extend SCATTER_PAD keluar dari container via negative offset
    // — tidak mempengaruhi layout sama sekali, partikel tidak terpotong
    const SCATTER_PAD = 60;
    function syncCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = containerEl.clientWidth + SCATTER_PAD * 2;
      const h = containerEl.clientHeight + SCATTER_PAD * 2;
      canvasEl.style.width = `${w}px`;
      canvasEl.style.height = `${h}px`;
      canvasEl.style.left = `-${SCATTER_PAD}px`;
      canvasEl.style.top = `-${SCATTER_PAD}px`;
      canvasEl.width = w * dpr;
      canvasEl.height = h * dpr;
    }

    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.src = src;
    image.onload = () => {
      webgl.bindTexture(webgl.TEXTURE_2D, texture);
      webgl.texImage2D(webgl.TEXTURE_2D, 0, webgl.RGBA, webgl.RGBA, webgl.UNSIGNED_BYTE, image);
      webgl.texParameteri(webgl.TEXTURE_2D, webgl.TEXTURE_WRAP_S, webgl.CLAMP_TO_EDGE);
      webgl.texParameteri(webgl.TEXTURE_2D, webgl.TEXTURE_WRAP_T, webgl.CLAMP_TO_EDGE);
      webgl.texParameteri(webgl.TEXTURE_2D, webgl.TEXTURE_MIN_FILTER, webgl.LINEAR);
      webgl.texParameteri(webgl.TEXTURE_2D, webgl.TEXTURE_MAG_FILTER, webgl.LINEAR);

      const tmp = document.createElement('canvas');
      const ctx = tmp.getContext('2d', { willReadFrequently: true })!;
      const sh = Math.round(SAMPLE_W * image.naturalHeight / image.naturalWidth);
      tmp.width = SAMPLE_W; tmp.height = sh;
      ctx.drawImage(image, 0, 0, SAMPLE_W, sh);
      const { data } = ctx.getImageData(0, 0, SAMPLE_W, sh);

      const pos: number[] = [], tex: number[] = [];
      particles = [];
      for (let y = 0; y < sh; y++) {
        for (let x = 0; x < SAMPLE_W; x++) {
          if (data[(y * SAMPLE_W + x) * 4 + 3] > 5) {
            const nx = (x + 0.5) / SAMPLE_W;
            const ny = (y + 0.5) / sh;
            particles.push({ normX: nx, normY: ny, origX: 0, origY: 0, vx: 0, vy: 0 });
            pos.push(0, 0); tex.push(nx, ny);
          }
        }
      }
      posArr = new Float32Array(pos);
      texArr = new Float32Array(tex);
      webgl.bindBuffer(webgl.ARRAY_BUFFER, texBuf);
      webgl.bufferData(webgl.ARRAY_BUFFER, texArr, webgl.STATIC_DRAW);
      // Tunggu satu frame agar img sudah punya ukuran render
      requestAnimationFrame(() => { resize(); animate(); });
    };

    function resize() {
      syncCanvas();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const ir = imgEl.getBoundingClientRect();
      const cr = containerEl.getBoundingClientRect();

      const imgW = ir.width * dpr;
      const imgH = ir.height * dpr;
      // SCATTER_PAD offset: canvas extends beyond container
      const offsetX = SCATTER_PAD * dpr + (ir.left - cr.left) * dpr;
      const offsetY = SCATTER_PAD * dpr + (ir.top - cr.top) * dpr;
      ptSize = Math.max(1.0, Math.ceil(imgW / SAMPLE_W));
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.origX = offsetX + p.normX * imgW;
        p.origY = offsetY + p.normY * imgH;
        posArr[i * 2] = p.origX;
        posArr[i * 2 + 1] = p.origY;
        p.vx = p.vy = 0;
      }
      webgl.bindBuffer(webgl.ARRAY_BUFFER, posBuf);
      webgl.bufferData(webgl.ARRAY_BUFFER, posArr, webgl.DYNAMIC_DRAW);
    }

    function physics() {
      if (animCnt <= 0) return;
      animCnt--;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r2 = Math.pow(cfg.distortionRadius * dpr, 2);
      const maxD = cfg.maxDisplacement * dpr;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const cx = posArr[i * 2], cy = posArr[i * 2 + 1];
        const dx = mouse.x - cx, dy = mouse.y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 < r2 && d2 > 0) {
          const force = -r2 / d2;
          const angle = Math.atan2(dy, dx);
          const dist0 = Math.hypot(cx - p.origX, cy - p.origY);
          const fmult = Math.max(0.1, 1 - dist0 / (maxD * 2));
          p.vx += force * Math.cos(angle) * cfg.forceStrength * fmult;
          p.vy += force * Math.sin(angle) * cfg.forceStrength * fmult;
        }
        p.vx *= 0.82; p.vy *= 0.82;
        const tx = cx + p.vx + (p.origX - cx) * cfg.returnForce;
        const ty = cy + p.vy + (p.origY - cy) * cfg.returnForce;
        const ox = tx - p.origX, oy = ty - p.origY;
        const od = Math.hypot(ox, oy);
        if (od > maxD) {
          const s = maxD / od + (1 - maxD / od) * Math.exp(-(od - maxD) * 0.02);
          posArr[i * 2] = p.origX + ox * s;
          posArr[i * 2 + 1] = p.origY + oy * s;
          p.vx *= 0.7; p.vy *= 0.7;
        } else {
          posArr[i * 2] = tx; posArr[i * 2 + 1] = ty;
        }
      }
      webgl.bindBuffer(webgl.ARRAY_BUFFER, posBuf);
      webgl.bufferSubData(webgl.ARRAY_BUFFER, 0, posArr);
    }

    function render() {
      webgl.viewport(0, 0, canvasEl.width, canvasEl.height);
      webgl.clearColor(0, 0, 0, 0);
      webgl.clear(webgl.COLOR_BUFFER_BIT);
      if (!particles.length) return;
      webgl.useProgram(program);
      webgl.uniform2f(webgl.getUniformLocation(program, 'u_resolution'), canvasEl.width, canvasEl.height);
      webgl.uniform1f(webgl.getUniformLocation(program, 'u_pointSize'), ptSize);
      webgl.bindBuffer(webgl.ARRAY_BUFFER, posBuf);
      const posLoc = webgl.getAttribLocation(program, 'a_position');
      webgl.enableVertexAttribArray(posLoc);
      webgl.vertexAttribPointer(posLoc, 2, webgl.FLOAT, false, 0, 0);
      webgl.bindBuffer(webgl.ARRAY_BUFFER, texBuf);
      const texLoc = webgl.getAttribLocation(program, 'a_texCoord');
      webgl.enableVertexAttribArray(texLoc);
      webgl.vertexAttribPointer(texLoc, 2, webgl.FLOAT, false, 0, 0);
      webgl.activeTexture(webgl.TEXTURE0);
      webgl.bindTexture(webgl.TEXTURE_2D, texture);
      webgl.uniform1i(webgl.getUniformLocation(program, 'u_texture'), 0);
      webgl.drawArrays(webgl.POINTS, 0, particles.length);
    }

    function animate() { physics(); render(); animId = requestAnimationFrame(animate); }

    const onMove = (e: MouseEvent) => {
      // koordinat relatif terhadap canvas (bukan container)
      const rect = canvasEl.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      mouse.x = (e.clientX - rect.left) * dpr;
      mouse.y = (e.clientY - rect.top) * dpr;
      animCnt = 300;
    };
    const onLeave = () => { mouse.x = -9999; mouse.y = -9999; };

    window.addEventListener('resize', resize);
    containerEl.addEventListener('mousemove', onMove);
    containerEl.addEventListener('mouseleave', onLeave);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      containerEl.removeEventListener('mousemove', onMove);
      containerEl.removeEventListener('mouseleave', onLeave);
      webgl.deleteBuffer(posBuf);
      webgl.deleteBuffer(texBuf);
      webgl.deleteTexture(texture);
      webgl.deleteProgram(program);
    };
  }, [src]);

  return (
    // Tidak ada padding — canvas extend keluar via negative offset, layout tidak terpengaruh
    <div ref={containerRef} style={{
      position: 'relative',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      {/* img anchor — fixed height, width auto from aspect ratio */}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        style={{
          height: `${LOGO_H}px`,
          width: 'auto',
          display: 'block',
          visibility: 'hidden',
        }}
      />
      {/* canvas extend 60px ke semua sisi — overflow visible, tidak mempengaruhi layout */}
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
});

// ── MAIN COMPONENT ────────────────────────────────────────────────────────────
export default function Creation() {
  const sectionRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLHeadingElement>(null);
  const m1Ref = useRef<HTMLDivElement>(null);
  const m2Ref = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLDivElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
  const dividerRef = useRef<HTMLDivElement>(null);
  const clientHdRef = useRef<HTMLHeadingElement>(null);
  const logoRefs = useRef<HTMLDivElement[]>([]);

  // ZoomParallax wrapper + dissolve canvas di atasnya
  const videoWrapperRef = useRef<HTMLDivElement>(null);
  const dissolveCanvasRef = useRef<HTMLCanvasElement>(null);

  const addLogo = (el: HTMLDivElement | null) => {
    if (el && !logoRefs.current.includes(el)) logoRefs.current.push(el);
  };

  // ── LENIS ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const lenis = new Lenis();
    lenis.on('scroll', ScrollTrigger.update);
    function raf(time: number) { lenis.raf(time); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
    return () => { lenis.destroy(); };
  }, []);

  // ── GSAP ANIMATIONS ───────────────────────────────────────────────────────
  useEffect(() => {
    if (typeof window === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    const tweens: gsap.core.Tween[] = [];
    const cleanupHover: (() => void)[] = [];

    if (glowRef.current) {
      tweens.push(gsap.to(glowRef.current, {
        y: -250, scale: 1.2, ease: 'none',
        scrollTrigger: { trigger: sectionRef.current, start: 'top bottom', end: 'bottom top', scrub: 1.2 },
      }) as gsap.core.Tween);
    }
    if (counterRef.current) {
      gsap.set(counterRef.current, { scale: 0.4, opacity: 0, rotationX: 45, filter: 'blur(10px)' });
      const obj = { val: 0 };
      const counterTL = gsap.timeline({
        scrollTrigger: {
          trigger: counterRef.current, start: 'top 85%',
          toggleActions: 'play none none reset',
          onToggle: (self) => { if (!self.isActive) { obj.val = 0; if (counterRef.current) counterRef.current.textContent = '0'; } },
        },
      });
      counterTL
        .to(counterRef.current, {
          scale: 1, opacity: 1, rotationX: 0, filter: 'blur(0px)', duration: 2.2, ease: 'elastic.out(1.2,0.4)',
        })
        .to(obj, {
          val: 3, duration: 2.5, ease: 'expo.out',
          onUpdate() { if (counterRef.current) counterRef.current.textContent = `${Math.round(obj.val)}`; },
        }, 0); // start counting at same time as scale animation
      tweens.push(counterTL as unknown as gsap.core.Tween);
    }
    if (m1Ref.current) {
      const words = m1Ref.current.querySelectorAll<HTMLElement>('.w-inner');
      gsap.set(words, { y: '160%', opacity: 0, rotationX: -80, rotationZ: 3, scale: 0.8, filter: 'blur(12px)' });
      tweens.push(gsap.to(words, {
        y: '0%', opacity: 1, rotationX: 0, rotationZ: 0, scale: 1, filter: 'blur(0px)', duration: 1.6, stagger: 0.04, ease: 'expo.out',
        scrollTrigger: { trigger: m1Ref.current, start: 'top 85%', toggleActions: 'play none none reverse' },
      }) as gsap.core.Tween);
    }
    if (m2Ref.current) {
      const words2 = m2Ref.current.querySelectorAll<HTMLElement>('.w-inner');
      gsap.set(words2, { y: '130%', opacity: 0, rotationX: -50, filter: 'blur(8px)' });
      tweens.push(gsap.to(words2, {
        y: '0%', opacity: 1, rotationX: 0, filter: 'blur(0px)', duration: 1.4, stagger: 0.03, ease: 'power4.out',
        scrollTrigger: { trigger: m2Ref.current, start: 'top 88%', toggleActions: 'play none none reverse' },
      }) as gsap.core.Tween);
    }
    if (avatarRef.current) {
      gsap.set(avatarRef.current, { scale: 0, opacity: 0, rotation: -45 });
      tweens.push(gsap.to(avatarRef.current, {
        scale: 1, opacity: 1, rotation: 0, duration: 1.6, ease: 'elastic.out(1,0.3)',
        scrollTrigger: { trigger: avatarRef.current, start: 'top 90%', toggleActions: 'play none none reverse' },
      }) as gsap.core.Tween);
    }
    if (metaRef.current) {
      gsap.set(metaRef.current, { x: 40, opacity: 0, filter: 'blur(5px)' });
      tweens.push(gsap.to(metaRef.current, {
        x: 0, opacity: 1, filter: 'blur(0px)', duration: 1.4, delay: 0.15, ease: 'expo.out',
        scrollTrigger: { trigger: metaRef.current, start: 'top 90%', toggleActions: 'play none none reverse' },
      }) as gsap.core.Tween);
    }
    if (dividerRef.current) {
      gsap.set(dividerRef.current, { scaleX: 0, transformOrigin: 'center center', filter: 'blur(4px)' });
      const tl = gsap.timeline({ scrollTrigger: { trigger: dividerRef.current, start: 'top 92%', toggleActions: 'play none none reverse' } });
      tl.to(dividerRef.current, { scaleX: 1, filter: 'blur(0px)', duration: 2, ease: 'expo.inOut' })
        .to(dividerRef.current, { boxShadow: '0 0 30px 4px rgba(255,255,255,0.25)', duration: 0.6, ease: 'power2.out', yoyo: true, repeat: 1 }, "-=1");
    }
    if (clientHdRef.current) {
      const chars = clientHdRef.current.querySelectorAll<HTMLElement>('.c-inner');
      gsap.set(chars, { y: 60, opacity: 0, rotationX: 90, scaleY: 2, filter: 'blur(15px)' });
      tweens.push(gsap.to(chars, {
        y: 0, opacity: 1, rotationX: 0, scaleY: 1, filter: 'blur(0px)', duration: 1.4, stagger: 0.02, ease: 'back.out(2)',
        scrollTrigger: { trigger: clientHdRef.current, start: 'top 88%', toggleActions: 'play none none reverse' },
      }) as gsap.core.Tween);
    }
    const logos = logoRefs.current;
    if (logos.length > 0) {
      gsap.set(logos, { y: 100, z: -200, opacity: 0, rotationX: 60, rotationY: -15, transformPerspective: 800, transformOrigin: 'center center', filter: 'blur(10px)' });
      tweens.push(gsap.to(logos, {
        y: 0, z: 0, opacity: 1, rotationX: 0, rotationY: 0, filter: 'blur(0px)', duration: 1.6, stagger: { amount: 0.6, from: 'random' }, ease: 'expo.out',
        scrollTrigger: { trigger: logos[0], start: 'top 85%', toggleActions: 'play none none reverse' },
      }) as gsap.core.Tween);
      // hover kini dihandle oleh LogoParticle WebGL — tidak perlu GSAP hover di sini
    }

    return () => {
      tweens.forEach((t) => t.kill());
      cleanupHover.forEach((fn) => fn());
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  // ── DISSOLVE SHADER ───────────────────────────────────────────────────────
  // ZoomParallax = h-[300vh]. Gambar zoom penuh di akhir 300vh.
  // Trigger dissolve di 80% terakhir dari wrapper (= setelah 240vh terscroll).
  useEffect(() => {
    if (typeof window === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    if (!dissolveCanvasRef.current || !videoWrapperRef.current) return;

    // Hapus parameter kedua
    const handle = createDissolveCanvas(dissolveCanvasRef.current);

    const st = ScrollTrigger.create({
      trigger: videoWrapperRef.current,
      start: 'bottom bottom', // Trigger aktif saat ZoomParallax selesai (video layar penuh)
      end: '+=150%',          // Scroll tambahan sejauh 150% layar khusus untuk efek dissolve
      pin: true,              // KUNCI: Membuat video menempel (sticky) di layar
      scrub: 1,
      onUpdate: (self) => {
        handle.setProgress(self.progress);
      },
    });

    return () => {
      st.kill();
      handle.destroy();
    };
  }, []);

  const clients = [
    { name: 'Buana', logo: '/img/logo/buana.png', scale: 1.1, offsetX: 0 },
    { name: 'Getall', logo: '/img/logo/getall.png', scale: 1.1, offsetX: 0 },
    { name: 'Google', logo: '/img/logo/google.png', scale: 1, offsetX: 0 },
    { name: 'Ines', logo: '/img/logo/ines.png', scale: 1.3, offsetX: 0 },
    { name: 'Lumena', logo: '/img/logo/lumena.png', scale: 1.1, offsetX: 0 },
    { name: 'Sunset', logo: '/img/logo/sunset.png', scale: 1, offsetX: 0 },
    { name: 'Danone', logo: '/img/logo/danone.png', scale: 1, offsetX: 0 },
    { name: 'Sampoerna', logo: '/img/logo/sampoerna.png', scale: 1.3, offsetX: -2 },
  ];
  const m1 = "The best web developers, software engineers, and AI builders don't just ship products — they dominate search results too.";
  const m2 = "Most won't. They'll keep building in silence, letting competitors capture the audience you've already proven you can capture.";

  const images = [
    { src: '/videos/1.mp4', alt: 'Modern architecture building', isVideo: true },
    { src: '/videos/2.mp4', alt: 'Urban cityscape at sunset', isVideo: true },
    { src: '/videos/3.mp4', alt: 'Abstract geometric pattern', isVideo: true },
    { src: '/videos/4.mp4', alt: 'Mountain landscape', isVideo: true },
    { src: '/videos/5.mp4', alt: 'Minimalist design elements', isVideo: true },
    { src: '/videos/6.mp4', alt: 'Ocean waves and beach', isVideo: true },
    { src: '/videos/7.mp4', alt: 'Forest trees and sunlight', isVideo: true },
  ];

  return (
    <main className="min-h-screen w-full" style={{ background: '#0e100f', colorScheme: 'dark' }}>

      {/* ── GRAIN OVERLAY ── */}
      <div aria-hidden="true" style={{
        position: 'fixed', inset: 0, zIndex: 2, pointerEvents: 'none', opacity: 0.32,
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23g)' opacity='1'/%3E%3C/svg%3E")`,
        backgroundSize: '220px 220px', mixBlendMode: 'screen',
      }} />

      {/* ── TEXT SECTION ── */}
      <section
        ref={sectionRef}
        style={{ paddingTop: '320px', paddingBottom: '120px' }}
        className="text-white px-6 md:px-16 lg:px-24 font-sans overflow-hidden relative z-10"
      >
        <div ref={glowRef} aria-hidden="true" style={{
          position: 'absolute', top: '-100px', left: '50%', transform: 'translateX(-50%)',
          width: '1100px', height: '340px',
          background: 'radial-gradient(ellipse 70% 60% at 50% 0%, #3a3a3a 0%, #1e1e1e 30%, #111111 55%, transparent 80%)',
          opacity: 0.80, filter: 'blur(80px)', pointerEvents: 'none', zIndex: 0,
        }} />
        <div aria-hidden="true" style={{
          position: 'absolute', top: '10%', left: '50%', transform: 'translateX(-50%)',
          width: '700px', height: '380px',
          background: 'radial-gradient(ellipse 55% 50% at 50% 40%, #222222 0%, transparent 65%)',
          opacity: 0.30, filter: 'blur(80px)', pointerEvents: 'none', zIndex: 0,
        }} />
        <div aria-hidden="true" style={{
          position: 'absolute', top: 0, left: 0, width: '100%', height: '280px',
          background: 'linear-gradient(to bottom, #0e100f 0%, transparent 100%)',
          zIndex: 6, pointerEvents: 'none',
        }} />

        <div style={{ position: 'relative', zIndex: 5 }}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-8 mb-32">
            <div className="lg:col-span-4 flex flex-col justify-start" style={{ paddingLeft: '80px' }}>
              <div>
                <h2 ref={counterRef} className="text-7xl md:text-[120px] font-medium tracking-tighter leading-none mb-6">0</h2>
                <p className="text-[#888] text-sm md:text-base leading-relaxed max-w-[200px]">
                  Globally recognized awards<br />
                  <span className="text-[#555]">(Awwwards, FWA, CSSDA)</span>
                </p>
              </div>
            </div>
            <div className="lg:col-span-8 flex flex-col gap-16">
              <div ref={m1Ref} className="text-4xl md:text-6xl lg:text-[72px] font-medium tracking-tight leading-[1.15] text-[#eee]" style={{ perspective: '1000px' }}>
                <WordSplit text={m1} />
              </div>
              <div ref={m2Ref} className="text-2xl md:text-4xl lg:text-[48px] font-medium tracking-tight leading-[1.2] text-[#eee]" style={{ perspective: '1000px' }}>
                <WordSplit text={m2} />{' '}
                <span style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom' }}>
                  <span className="w-inner text-transparent bg-clip-text bg-gradient-to-r from-[#eee] via-[#888] to-[#222]" style={{ display: 'inline-block' }}>
                    understood.
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-5 mt-4">
                <div ref={avatarRef} className="w-14 h-14 rounded-full overflow-hidden border border-[#333] flex-shrink-0">
                  <img
                    src="/img/photo/anjas.png"
                    alt="Dzaki"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                </div>
                <div ref={metaRef} className="flex flex-col gap-1">
                  <span className="text-[#eee] text-sm font-semibold tracking-wide">Dzaki (By Muchamad) Jack</span>
                  <span className="text-[#666] text-xs uppercase tracking-widest font-medium">Founder, GETALL & LUMENA</span>
                </div>
              </div>
            </div>
          </div>

          <div ref={dividerRef} className="w-full h-[1px] bg-[#222]" style={{ marginTop: '160px', marginBottom: '160px' }} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 pt-8">
            <div className="lg:col-span-4" style={{ paddingLeft: '80px' }}>
              <h3 ref={clientHdRef} className="text-[#eee] text-xl font-medium leading-snug tracking-tight">
                <CharSplit text="Clients whose realities" /><br />
                <CharSplit text="we've changed" />
              </h3>
            </div>
            <div className="lg:col-span-8 grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-12 grayscale opacity-80">
              {clients.map((client, i) => (
                <div key={i} ref={addLogo} className="flex items-center justify-center group">
                  {/*
                    Uniform height: 80px fixed — semua logo sama tingginya.
                    Width auto dari aspect ratio, particles map ke area rendered.
                  */}
                  <div style={{
                    height: '80px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'visible',
                    flexShrink: 0,
                    transform: `scale(${client.scale})`,
                    marginLeft: `${client.offsetX}px`,
                  }}>
                    <LogoParticle src={client.logo} alt={client.name} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── ZOOM PARALLAX + DISSOLVE SHADER ── */}
      {/*
        videoWrapperRef = container relatif.
        Canvas dissolve duduk di atasnya (absolute, inset 0, pointer-events none).
        ScrollTrigger: start="bottom bottom" (video baru fullscreen) →
        end="bottom top" (wrapper keluar viewport) — dissolve putih menyapu ke atas.
      */}
      {/* ── ZOOM PARALLAX + DISSOLVE SHADER ── */}
      <div
        ref={videoWrapperRef}
        style={{ position: 'relative', zIndex: 10, width: '100%' }}
      >
        {/* Masukkan Canvas dan Label sebagai children dari ZoomParallax */}
        <ZoomParallax images={images}>

          {/* Label diletakkan di dalam agar ikut menempel (sticky) bersama video */}
          <div className="absolute top-16 left-0 w-full px-6 md:px-16 lg:px-24 flex justify-between items-start z-20 pointer-events-none">
            <div className="max-w-[240px]" style={{ paddingLeft: '40px' }}>
              <span className="text-[#555] tracking-widest uppercase leading-relaxed block select-none" style={{ fontSize: '20px' }}>
                Tell me if they're better then me, i'll learn from it
              </span>
            </div>
            <div className="max-w-[260px] text-right" style={{ paddingRight: '50px' }}>
              <span className="text-[#555] tracking-widest uppercase leading-relaxed block select-none" style={{ fontSize: '20px' }}>
                but remember! <span className="font-bold text-[#880808]">just if!</span>
              </span>
            </div>
          </div>

          {/* Canvas Dissolve selalu sinkron dengan viewport */}
          <canvas
            ref={dissolveCanvasRef}
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none',
              zIndex: 50,
            }}
          />
        </ZoomParallax>
      </div>

    </main>
  );
}