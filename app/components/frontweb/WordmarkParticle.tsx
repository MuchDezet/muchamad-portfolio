"use client";

import { useEffect, useRef } from "react";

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

export default function WordmarkParticle({ src }: { src: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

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

    const containerEl: HTMLDivElement = container;
    const canvasEl: HTMLCanvasElement = canvas;
    const webgl: WebGLRenderingContext = gl;

    webgl.enable(webgl.BLEND);
    webgl.blendFunc(webgl.SRC_ALPHA, webgl.ONE_MINUS_SRC_ALPHA);

    function compileShader(type: number, source: string) {
      const shader = webgl.createShader(type)!;
      webgl.shaderSource(shader, source);
      webgl.compileShader(shader);
      return shader;
    }

    const vs = compileShader(webgl.VERTEX_SHADER, vertexShaderSrc);
    const fs = compileShader(webgl.FRAGMENT_SHADER, fragmentShaderSrc);
    const program = webgl.createProgram()!;
    webgl.attachShader(program, vs);
    webgl.attachShader(program, fs);
    webgl.linkProgram(program);

    let animationId: number;
    let particles: {
      normX: number;
      normY: number;
      originalX: number;
      originalY: number;
      velocityX: number;
      velocityY: number;
    }[] = [];
    let positionArray: Float32Array;
    let texCoordArray: Float32Array;
    let positionBuffer: WebGLBuffer | null = webgl.createBuffer();
    let texCoordBuffer: WebGLBuffer | null = webgl.createBuffer();
    let texture: WebGLTexture | null = webgl.createTexture();

    const mouse = { x: -1000, y: -1000 };
    let animationCount = 0;

    const config = {
      distortionRadius: 130,   // was 80  — wider repulsion field
      forceStrength: 0.28,     // was 0.35 — slightly gentler per-frame but wider area
      maxDisplacement: 90,     // was 50  — particles fly further
      returnForce: 0.032,      // was 0.04 — slower, more elastic spring back
    };

    let pointSize = 3.5;
    const sampleWidth = 480; // was 250 — ~3.7x more particles, denser image

    const image = new Image();
    image.src = src;
    image.onload = () => {
      initParticles();
    };

    function initParticles() {
      webgl.bindTexture(webgl.TEXTURE_2D, texture);
      webgl.texImage2D(webgl.TEXTURE_2D, 0, webgl.RGBA, webgl.RGBA, webgl.UNSIGNED_BYTE, image);
      webgl.texParameteri(webgl.TEXTURE_2D, webgl.TEXTURE_WRAP_S, webgl.CLAMP_TO_EDGE);
      webgl.texParameteri(webgl.TEXTURE_2D, webgl.TEXTURE_WRAP_T, webgl.CLAMP_TO_EDGE);
      webgl.texParameteri(webgl.TEXTURE_2D, webgl.TEXTURE_MIN_FILTER, webgl.LINEAR);
      webgl.texParameteri(webgl.TEXTURE_2D, webgl.TEXTURE_MAG_FILTER, webgl.LINEAR);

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
      particles = [];

      for (let y = 0; y < sampleHeight; y++) {
        for (let x = 0; x < sampleWidth; x++) {
          const index = (y * sampleWidth + x) * 4;
          const alpha = pixels[index + 3];

          if (alpha > 5) {
            const normX = (x + 0.5) / sampleWidth;
            const normY = (y + 0.5) / sampleHeight;

            particles.push({
              normX,
              normY,
              originalX: 0,
              originalY: 0,
              velocityX: 0,
              velocityY: 0,
            });

            positions.push(0, 0);
            texCoords.push(normX, normY);
          }
        }
      }

      positionArray = new Float32Array(positions);
      texCoordArray = new Float32Array(texCoords);

      webgl.bindBuffer(webgl.ARRAY_BUFFER, texCoordBuffer);
      webgl.bufferData(webgl.ARRAY_BUFFER, texCoordArray, webgl.STATIC_DRAW);

      resize();
      animate();
    }

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      const rect = containerEl.getBoundingClientRect();

      canvasEl.width = rect.width * dpr;
      canvasEl.height = rect.height * dpr;

      const exactPointSize = canvasEl.width / sampleWidth;
      pointSize = Math.max(1.0, Math.ceil(exactPointSize));

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.originalX = p.normX * canvasEl.width;
        p.originalY = p.normY * canvasEl.height;
        positionArray[i * 2] = p.originalX;
        positionArray[i * 2 + 1] = p.originalY;
        p.velocityX = 0;
        p.velocityY = 0;
      }

      webgl.bindBuffer(webgl.ARRAY_BUFFER, positionBuffer);
      webgl.bufferData(webgl.ARRAY_BUFFER, positionArray, webgl.DYNAMIC_DRAW);
    }

    window.addEventListener("resize", resize);

    function updatePhysics() {
      if (animationCount <= 0) return;
      animationCount--;

      const dpr = window.devicePixelRatio || 1;
      const radiusSquared = Math.pow(config.distortionRadius * dpr, 2);
      const maxDisp = config.maxDisplacement * dpr;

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

      webgl.bindBuffer(webgl.ARRAY_BUFFER, positionBuffer);
      webgl.bufferSubData(webgl.ARRAY_BUFFER, 0, positionArray);
    }

    function render() {
      webgl.viewport(0, 0, canvasEl.width, canvasEl.height);
      webgl.clearColor(0, 0, 0, 0);
      webgl.clear(webgl.COLOR_BUFFER_BIT);

      if (particles.length === 0) return;

      webgl.useProgram(program);

      const resolutionLoc = webgl.getUniformLocation(program, "u_resolution");
      webgl.uniform2f(resolutionLoc, canvasEl.width, canvasEl.height);

      const pointSizeLoc = webgl.getUniformLocation(program, "u_pointSize");
      webgl.uniform1f(pointSizeLoc, pointSize);

      webgl.bindBuffer(webgl.ARRAY_BUFFER, positionBuffer);
      const positionLoc = webgl.getAttribLocation(program, "a_position");
      webgl.enableVertexAttribArray(positionLoc);
      webgl.vertexAttribPointer(positionLoc, 2, webgl.FLOAT, false, 0, 0);

      webgl.bindBuffer(webgl.ARRAY_BUFFER, texCoordBuffer);
      const texCoordLoc = webgl.getAttribLocation(program, "a_texCoord");
      webgl.enableVertexAttribArray(texCoordLoc);
      webgl.vertexAttribPointer(texCoordLoc, 2, webgl.FLOAT, false, 0, 0);

      webgl.activeTexture(webgl.TEXTURE0);
      webgl.bindTexture(webgl.TEXTURE_2D, texture);
      const textureLoc = webgl.getUniformLocation(program, "u_texture");
      webgl.uniform1i(textureLoc, 0);

      webgl.drawArrays(webgl.POINTS, 0, particles.length);
    }

    function animate() {
      updatePhysics();
      render();
      animationId = requestAnimationFrame(animate);
    }

    const handleMouseMove = (event: MouseEvent) => {
      const rect = canvasEl.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      mouse.x = (event.clientX - rect.left) * dpr;
      mouse.y = (event.clientY - rect.top) * dpr;
      animationCount = 300;
    };

    document.addEventListener("mousemove", handleMouseMove);

    return () => {
      window.removeEventListener("resize", resize);
      document.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(animationId);
      webgl.deleteBuffer(positionBuffer);
      webgl.deleteBuffer(texCoordBuffer);
      webgl.deleteTexture(texture);
      webgl.deleteProgram(program);
    };
  }, [src]);

  return (
    <div ref={containerRef} style={{ width: "100%", height: "100%", position: "relative" }}>
      <img
        src={src}
        alt=""
        className="wordmark-img"
        style={{ visibility: "hidden" }}
      />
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