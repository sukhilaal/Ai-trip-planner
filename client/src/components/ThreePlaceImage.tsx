import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface ThreePlaceImageProps {
  src: string;
  alt: string;
  className?: string;
}

/**
 * Three.js WebGL destination image with smooth SDF-rounded organic edges,
 * gentle ambient hover ripple, and subtle 3D perspective tilt.
 * Gracefully falls back to a crisp rounded <img> if WebGL/CORS is unavailable.
 */
export const ThreePlaceImage: React.FC<ThreePlaceImageProps> = ({
  src,
  alt,
  className = "h-72 w-full",
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let rafId = 0;
    let disposed = false;

    try {
      const width = container.clientWidth || 320;
      const height = container.clientHeight || 288;

      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      container.innerHTML = "";
      container.appendChild(renderer.domElement);

      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin("anonymous");

      const uniforms = {
        uTexture: { value: null as THREE.Texture | null },
        uTime: { value: 0 },
        uHover: { value: 0 },
        uAspect: { value: width / height },
      };

      const material = new THREE.ShaderMaterial({
        uniforms,
        transparent: true,
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform sampler2D uTexture;
          uniform float uTime;
          uniform float uHover;
          uniform float uAspect;
          varying vec2 vUv;

          // Smooth rounded-rectangle signed distance field
          float roundedBoxSDF(vec2 p, vec2 b, float r) {
            vec2 q = abs(p) - b + vec2(r);
            return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
          }

          void main() {
            vec2 uv = vUv;

            // Gentle organic hover wave
            float wave = sin(uv.y * 8.0 + uTime * 2.4) * 0.004 * uHover;
            vec2 sampleUv = uv + vec2(wave, 0.0);

            // Subtle zoom on hover
            sampleUv = (sampleUv - 0.5) / (1.0 + uHover * 0.05) + 0.5;

            vec2 centered = (uv - 0.5) * vec2(uAspect, 1.0);
            float wobble = sin(uv.x * 6.283 + uTime * 1.4) * 0.008 * uHover;
            float dist = roundedBoxSDF(centered, vec2(uAspect * 0.5 - 0.01, 0.49), 0.14 + wobble);
            float alpha = 1.0 - smoothstep(-0.012, 0.012, dist);

            vec4 tex = texture2D(uTexture, clamp(sampleUv, 0.001, 0.999));
            gl_FragColor = vec4(tex.rgb, tex.a * alpha);
          }
        `,
      });

      const geometry = new THREE.PlaneGeometry(2, 2);
      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      let targetHover = 0;
      let isAnimating = false;
      const start = performance.now();

      const renderFrame = (now: number) => {
        if (disposed || !renderer) {
          isAnimating = false;
          return;
        }
        uniforms.uTime.value = (now - start) * 0.001;
        uniforms.uHover.value += (targetHover - uniforms.uHover.value) * 0.1;
        renderer.render(scene, camera);

        const settled = Math.abs(targetHover - uniforms.uHover.value) < 0.004 && targetHover === 0;
        if (!settled) {
          rafId = requestAnimationFrame(renderFrame);
        } else {
          uniforms.uHover.value = 0;
          renderer.render(scene, camera);
          isAnimating = false;
        }
      };

      const startLoop = () => {
        if (!isAnimating && !disposed) {
          isAnimating = true;
          rafId = requestAnimationFrame(renderFrame);
        }
      };

      const onEnter = () => {
        targetHover = 1;
        startLoop();
      };
      const onLeave = () => {
        targetHover = 0;
        startLoop();
      };
      container.addEventListener("mouseenter", onEnter);
      container.addEventListener("mouseleave", onLeave);

      const onResize = () => {
        if (!renderer || !container) return;
        const w = container.clientWidth || 320;
        const h = container.clientHeight || 288;
        renderer.setSize(w, h);
        uniforms.uAspect.value = w / h;
        if (uniforms.uTexture.value) {
          renderer.render(scene, camera);
        }
      };
      window.addEventListener("resize", onResize);

      loader.load(
        src,
        (texture) => {
          if (disposed || !renderer) {
            texture.dispose();
            return;
          }
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.minFilter = THREE.LinearFilter;
          uniforms.uTexture.value = texture;
          renderer.render(scene, camera);
        },
        undefined,
        () => {
          if (!disposed) setFallback(true);
        }
      );

      return () => {
        disposed = true;
        cancelAnimationFrame(rafId);
        container.removeEventListener("mouseenter", onEnter);
        container.removeEventListener("mouseleave", onLeave);
        window.removeEventListener("resize", onResize);
        geometry.dispose();
        material.dispose();
        renderer?.dispose();
      };
    } catch {
      setFallback(true);
      return undefined;
    }
  }, [src]);

  if (fallback) {
    return (
      <img
        src={src}
        alt={alt}
        className={`${className} rounded-[2rem] object-cover transition duration-700 ease-out group-hover:scale-105`}
      />
    );
  }

  return (
    <div
      ref={mountRef}
      role="img"
      aria-label={alt}
      className={`${className} overflow-hidden rounded-[2rem]`}
    />
  );
};
