"use client";

import { useEffect, useRef } from "react";

/*
 * Strategy: Hanya canvas yang terlihat — img disembunyikan (visibility: hidden)
 * hanya untuk sizing container.
 *
 * - Saat idle: particles rapat di posisi asli → terlihat seperti foto utuh
 * - Saat hover: particles di sekitar kursor meledak keluar →
 *   celah antara particles = background (transparan/gelap dari parent)
 *   BUKAN gambar asli yang ada di bawahnya
 *
 * Tidak ada SpotifyCard overlay.
 */

const vertexShaderSrc = `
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

const fragmentShaderSrc = `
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

interface PhotoWithWebGLProps {
  src: string;
  alt: string;
  style?: React.CSSProperties;
  className?: string;
}

export default function PhotoWithWebGL({ src, alt, style, className }: PhotoWithWebGLProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // WebGL state stored in refs to avoid re-renders
  const glRef = useRef<WebGLRenderingContext | null>(null);
  const animationIdRef = useRef<number>(0);
  const particlesRef = useRef<{
    normX: number;
    normY: number;
    originalX: number;
    originalY: number;
    velocityX: number;
    velocityY: number;
  }[]>([]);
  const positionArrayRef = useRef<Float32Array>(new Float32Array(0));
  const positionBufferRef = useRef<WebGLBuffer | null>(null);
  const texCoordBufferRef = useRef<WebGLBuffer | null>(null);
  const textureRef = useRef<WebGLTexture | null>(null);
  const programRef = useRef<WebGLProgram | null>(null);
  const pointSizeRef = useRef(3.5);
  const mouseRef = useRef({ x: -9999, y: -9999 });
  const animationCountRef = useRef(0);

  const config = {
    distortionRadius: 120,
    forceStrength: 0.25,
    maxDisplacement: 70,
    returnForce: 0.035,
  };

  // sampleWidth lebih tinggi = particle lebih rapat = foto lebih detail saat idle
  const sampleWidth = 700;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      depth: false,
      stencil: false,
      antialias: true,
      premultipliedAlpha: false,
    });
    if (!gl) return;
    glRef.current = gl;

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    function compileShader(type: number, source: string) {
      const shader = gl!.createShader(type)!;
      gl!.shaderSource(shader, source);
      gl!.compileShader(shader);
      return shader;
    }

    const vs = compileShader(gl.VERTEX_SHADER, vertexShaderSrc);
    const fs = compileShader(gl.FRAGMENT_SHADER, fragmentShaderSrc);
    const program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    programRef.current = program;

    positionBufferRef.current = gl.createBuffer();
    texCoordBufferRef.current = gl.createBuffer();
    textureRef.current = gl.createTexture();

    const image = new window.Image();
    image.crossOrigin = "anonymous";
    image.src = src;
    image.onload = () => {
      if (!gl) return;

      gl.bindTexture(gl.TEXTURE_2D, textureRef.current);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      const tempCanvas = document.createElement("canvas");
      const ctx = tempCanvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;

      const aspect = image.naturalHeight / image.naturalWidth;
      const sampleHeight = Math.round(sampleWidth * aspect);
      tempCanvas.width = sampleWidth;
      tempCanvas.height = sampleHeight;
      ctx.drawImage(image, 0, 0, sampleWidth, sampleHeight);
      const imageData = ctx.getImageData(0, 0, sampleWidth, sampleHeight);
      const pixels = imageData.data;

      const positions: number[] = [];
      const texCoords: number[] = [];
      particlesRef.current = [];

      for (let y = 0; y < sampleHeight; y++) {
        for (let x = 0; x < sampleWidth; x++) {
          const index = (y * sampleWidth + x) * 4;
          const alpha = pixels[index + 3];
          if (alpha > 5) {
            const normX = (x + 0.5) / sampleWidth;
            const normY = (y + 0.5) / sampleHeight;
            particlesRef.current.push({
              normX, normY,
              originalX: 0, originalY: 0,
              velocityX: 0, velocityY: 0,
            });
            positions.push(0, 0);
            texCoords.push(normX, normY);
          }
        }
      }

      positionArrayRef.current = new Float32Array(positions);
      const texCoordArray = new Float32Array(texCoords);

      gl.bindBuffer(gl.ARRAY_BUFFER, texCoordBufferRef.current);
      gl.bufferData(gl.ARRAY_BUFFER, texCoordArray, gl.STATIC_DRAW);

      resize();
      animate();
    };

    function resize() {
      if (!canvas || !container || !gl) return;
      const dpr = window.devicePixelRatio || 1;
      const rect = container.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;

      // Point size sedikit overlap — coverage seamless saat idle
      const exactPointSize = canvas.width / sampleWidth;
      pointSizeRef.current = Math.max(1.0, Math.ceil(exactPointSize) + 0.5);

      const particles = particlesRef.current;
      const positionArray = positionArrayRef.current;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.originalX = p.normX * canvas.width;
        p.originalY = p.normY * canvas.height;
        positionArray[i * 2] = p.originalX;
        positionArray[i * 2 + 1] = p.originalY;
        p.velocityX = 0;
        p.velocityY = 0;
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, positionBufferRef.current);
      gl.bufferData(gl.ARRAY_BUFFER, positionArray, gl.DYNAMIC_DRAW);
    }

    window.addEventListener("resize", resize);

    function updatePhysics() {
      if (animationCountRef.current <= 0) return;
      animationCountRef.current--;

      const dpr = window.devicePixelRatio || 1;
      const radiusSquared = Math.pow(config.distortionRadius * dpr, 2);
      const maxDisp = config.maxDisplacement * dpr;
      const particles = particlesRef.current;
      const positionArray = positionArrayRef.current;
      const mouse = mouseRef.current;

      for (let i = 0; i < particles.length; i++) {
        const particle = particles[i];
        const currentX = positionArray[i * 2];
        const currentY = positionArray[i * 2 + 1];

        const deltaX = mouse.x - currentX;
        const deltaY = mouse.y - currentY;
        const distanceSquared = deltaX * deltaX + deltaY * deltaY;

        if (distanceSquared < radiusSquared && distanceSquared > 0) {
          const force = -radiusSquared / distanceSquared;
          const angle = Math.atan2(deltaY, deltaX);
          const distFromOrigin = Math.sqrt(
            Math.pow(currentX - particle.originalX, 2) +
            Math.pow(currentY - particle.originalY, 2)
          );
          const forceMultiplier = Math.max(0.1, 1 - distFromOrigin / (maxDisp * 2));
          particle.velocityX += force * Math.cos(angle) * config.forceStrength * forceMultiplier;
          particle.velocityY += force * Math.sin(angle) * config.forceStrength * forceMultiplier;
        }

        particle.velocityX *= 0.82;
        particle.velocityY *= 0.82;

        const targetX = currentX + particle.velocityX + (particle.originalX - currentX) * config.returnForce;
        const targetY = currentY + particle.velocityY + (particle.originalY - currentY) * config.returnForce;

        const offsetX = targetX - particle.originalX;
        const offsetY = targetY - particle.originalY;
        const distFromOrigin = Math.sqrt(offsetX * offsetX + offsetY * offsetY);

        if (distFromOrigin > maxDisp) {
          const excess = distFromOrigin - maxDisp;
          const scale = maxDisp / distFromOrigin;
          const dampedScale = scale + (1 - scale) * Math.exp(-excess * 0.02);
          positionArray[i * 2] = particle.originalX + offsetX * dampedScale;
          positionArray[i * 2 + 1] = particle.originalY + offsetY * dampedScale;
          particle.velocityX *= 0.7;
          particle.velocityY *= 0.7;
        } else {
          positionArray[i * 2] = targetX;
          positionArray[i * 2 + 1] = targetY;
        }
      }

      gl!.bindBuffer(gl!.ARRAY_BUFFER, positionBufferRef.current);
      gl!.bufferSubData(gl!.ARRAY_BUFFER, 0, positionArray);
    }

    function render() {
      if (!gl || !canvas) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      if (particlesRef.current.length === 0) return;

      const program = programRef.current!;
      gl.useProgram(program);

      const resolutionLoc = gl.getUniformLocation(program, "u_resolution");
      gl.uniform2f(resolutionLoc, canvas.width, canvas.height);

      const pointSizeLoc = gl.getUniformLocation(program, "u_pointSize");
      gl.uniform1f(pointSizeLoc, pointSizeRef.current);

      gl.bindBuffer(gl.ARRAY_BUFFER, positionBufferRef.current);
      const positionLoc = gl.getAttribLocation(program, "a_position");
      gl.enableVertexAttribArray(positionLoc);
      gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, texCoordBufferRef.current);
      const texCoordLoc = gl.getAttribLocation(program, "a_texCoord");
      gl.enableVertexAttribArray(texCoordLoc);
      gl.vertexAttribPointer(texCoordLoc, 2, gl.FLOAT, false, 0, 0);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, textureRef.current);
      const textureLoc = gl.getUniformLocation(program, "u_texture");
      gl.uniform1i(textureLoc, 0);

      gl.drawArrays(gl.POINTS, 0, particlesRef.current.length);
    }

    function animate() {
      updatePhysics();
      render();
      animationIdRef.current = requestAnimationFrame(animate);
    }

    const handleMouseMove = (event: MouseEvent) => {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      mouseRef.current.x = (event.clientX - rect.left) * dpr;
      mouseRef.current.y = (event.clientY - rect.top) * dpr;
      animationCountRef.current = 300;
    };

    const handleMouseLeave = () => {
      mouseRef.current = { x: -9999, y: -9999 };
      animationCountRef.current = 120; // biarkan spring-back selesai
    };

    container.addEventListener("mousemove", handleMouseMove);
    container.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("resize", resize);
      container.removeEventListener("mousemove", handleMouseMove);
      container.removeEventListener("mouseleave", handleMouseLeave);
      cancelAnimationFrame(animationIdRef.current);
      if (gl) {
        gl.deleteBuffer(positionBufferRef.current);
        gl.deleteBuffer(texCoordBufferRef.current);
        gl.deleteTexture(textureRef.current);
        gl.deleteProgram(programRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  return (
    <div
      ref={containerRef}
      style={{ width: "100%", height: "100%", position: "relative", ...style }}
      className={className}
    >
      {/*
       * img HANYA untuk menentukan dimensi container — tidak pernah terlihat.
       * Semua rendering dilakukan oleh canvas WebGL saja.
       * Saat hover: celah antar particle = background parent (gelap transparan),
       * BUKAN gambar ini — karena visibility: hidden.
       */}
      <img
        src={src}
        alt={alt}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: "block",
          visibility: "hidden", // ← kunci: tersembunyi, tidak menimpa canvas
        }}
      />

      {/*
       * Canvas selalu aktif dan menutupi seluruh area.
       * Saat idle: particles di posisi asli → tampak seperti foto penuh.
       * Saat hover: particles meledak → background gelap terlihat di celah.
       */}
      <canvas
        ref={canvasRef}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
        }}
      />
    </div>
  );
}