import React, { useRef, useMemo, useCallback, useState, useEffect, Suspense, Component } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

const DEFAULT_DEPTH_RANGE = 50;
const MAX_HORIZONTAL_OFFSET = 8;
const MAX_VERTICAL_OFFSET = 8;

// ── Cloth shader material factory (WebGL1 & WebGL2 compatible) ─────────────────
function createClothMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      map:         { value: null },
      texelSize:   { value: new THREE.Vector2(1 / 512, 1 / 512) },
      opacity:     { value: 1.0 },
      blurAmount:  { value: 0.0 },
      scrollForce: { value: 0.0 },
      time:        { value: 0.0 },
      isHovered:   { value: 0.0 },
    },
    vertexShader: `
      uniform float scrollForce;
      uniform float time;
      uniform float isHovered;
      varying vec2 vUv;

      void main() {
        vUv = uv;
        vec3 pos = position;

        float curveIntensity = scrollForce * 0.3;
        float distFromCenter = length(pos.xy);
        float curve = distFromCenter * distFromCenter * curveIntensity;

        float ripple1 = sin(pos.x * 2.0 + scrollForce * 3.0) * 0.02;
        float ripple2 = sin(pos.y * 2.5 + scrollForce * 2.0) * 0.015;
        float clothEffect = (ripple1 + ripple2) * abs(curveIntensity) * 2.0;

        float flagWave = 0.0;
        if (isHovered > 0.5) {
          float wavePhase = pos.x * 3.0 + time * 8.0;
          float dampening = smoothstep(-0.5, 0.5, pos.x);
          flagWave = sin(wavePhase) * 0.1 * dampening;
          flagWave += sin(pos.x * 5.0 + time * 12.0) * 0.03 * dampening;
        }

        pos.z -= (curve + clothEffect + flagWave);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D map;
      uniform vec2 texelSize;
      uniform float opacity;
      uniform float blurAmount;
      uniform float scrollForce;
      varying vec2 vUv;

      void main() {
        vec4 color = texture2D(map, vUv);

        if (blurAmount > 0.01) {
          // 3x3 weighted blur kernel (fast & WebGL1-safe — no textureSize())
          vec4 blurred = vec4(0.0);
          float total = 0.0;
          for (float x = -1.0; x <= 1.0; x += 1.0) {
            for (float y = -1.0; y <= 1.0; y += 1.0) {
              vec2 offset = vec2(x, y) * texelSize * blurAmount * 1.5;
              float weight = 1.0 / (1.0 + length(vec2(x, y)));
              blurred += texture2D(map, vUv + offset) * weight;
              total += weight;
            }
          }
          color = blurred / total;
        }

        float curveHighlight = abs(scrollForce) * 0.05;
        color.rgb += vec3(curveHighlight * 0.1);
        gl_FragColor = vec4(color.rgb, color.a * opacity);
      }
    `,
  });
}

// ── Error boundary so broken images/shaders fall back gracefully ───────────────
class GalleryErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function getTextureAspect(texture) {
  const img = texture?.image;
  if (img && img.width > 0 && img.height > 0) {
    return img.width / img.height;
  }
  return 1;
}

function updateMaterialTexture(material, texture) {
  if (!material?.uniforms || !texture) return;
  if (material.uniforms.map.value !== texture) {
    material.uniforms.map.value = texture;
    const img = texture.image;
    if (img && img.width > 0 && img.height > 0) {
      material.uniforms.texelSize.value.set(1 / img.width, 1 / img.height);
    }
  }
}

// ── 3-D scene (mutates refs/meshes in useFrame — 0 React re-renders/frame) ────
function GalleryScene({
  images,
  containerRef,
  speed = 1,
  visibleCount = 8,
  fadeSettings = {
    fadeIn:  { start: 0.05, end: 0.15 },
    fadeOut: { start: 0.85, end: 0.95 },
  },
  blurSettings = {
    blurIn:  { start: 0.0,  end: 0.1  },
    blurOut: { start: 0.9,  end: 1.0  },
    maxBlur: 3.0,
  },
}) {
  const scrollVelocityRef = useRef(0);
  const autoPlayRef = useRef(true);
  const lastInteractionRef = useRef(Date.now());
  const meshRefs = useRef([]);

  const normalizedImages = useMemo(
    () => images.map((img) => (typeof img === 'string' ? { src: img, alt: '' } : img)),
    [images]
  );

  const imageUrls = useMemo(
    () => normalizedImages.map((img) => img.src),
    [normalizedImages]
  );

  const textures = useTexture(imageUrls);

  const materials = useMemo(
    () => Array.from({ length: visibleCount }, () => createClothMaterial()),
    [visibleCount]
  );

  // Dispose ShaderMaterials on unmount or count change to avoid GPU memory leaks
  useEffect(() => {
    return () => {
      materials.forEach((mat) => mat.dispose());
    };
  }, [materials]);

  const spatialPositions = useMemo(() => {
    return Array.from({ length: visibleCount }, (_, i) => {
      const hAngle = (i * 2.618) % (Math.PI * 2);
      const vAngle = (i * 1.618 + Math.PI / 3) % (Math.PI * 2);
      const hRadius = (i % 3) * 1.2;
      const vRadius = ((i + 1) % 4) * 0.8;
      return {
        x: (Math.sin(hAngle) * hRadius * MAX_HORIZONTAL_OFFSET) / 3,
        y: (Math.cos(vAngle) * vRadius * MAX_VERTICAL_OFFSET) / 4,
      };
    });
  }, [visibleCount]);

  const totalImages = normalizedImages.length;
  const depthRange = DEFAULT_DEPTH_RANGE;

  const planesData = useRef(
    Array.from({ length: visibleCount }, (_, i) => ({
      index: i,
      z: visibleCount > 0 ? ((depthRange / visibleCount) * i) % depthRange : 0,
      imageIndex: totalImages > 0 ? i % totalImages : 0,
      x: spatialPositions[i]?.x ?? 0,
      y: spatialPositions[i]?.y ?? 0,
    }))
  );

  useEffect(() => {
    planesData.current = Array.from({ length: visibleCount }, (_, i) => ({
      index: i,
      z: ((depthRange / Math.max(visibleCount, 1)) * i) % depthRange,
      imageIndex: totalImages > 0 ? i % totalImages : 0,
      x: spatialPositions[i]?.x ?? 0,
      y: spatialPositions[i]?.y ?? 0,
    }));
  }, [depthRange, spatialPositions, totalImages, visibleCount]);

  const handleWheel = useCallback((e) => {
    scrollVelocityRef.current = Math.max(-25, Math.min(25, scrollVelocityRef.current + e.deltaY * 0.01 * speed));
    autoPlayRef.current = false;
    lastInteractionRef.current = Date.now();
  }, [speed]);

  const handleKeyDown = useCallback((e) => {
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    // Only react while the gallery hero is visible in the viewport
    const el = containerRef?.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= window.innerHeight) return;

    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      scrollVelocityRef.current = Math.max(-25, scrollVelocityRef.current - 2 * speed);
      autoPlayRef.current = false;
      lastInteractionRef.current = Date.now();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      scrollVelocityRef.current = Math.min(25, scrollVelocityRef.current + 2 * speed);
      autoPlayRef.current = false;
      lastInteractionRef.current = Date.now();
    }
  }, [containerRef, speed]);

  useEffect(() => {
    const container = containerRef?.current;
    if (container) {
      container.addEventListener('wheel', handleWheel, { passive: true });
    }
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      if (container) {
        container.removeEventListener('wheel', handleWheel);
      }
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [containerRef, handleWheel, handleKeyDown]);

  useFrame((state, rawDelta) => {
    // Clamp delta so backgrounding a browser tab never causes a massive jump
    const delta = Math.min(rawDelta, 0.05);

    if (!autoPlayRef.current && Date.now() - lastInteractionRef.current > 3000) {
      autoPlayRef.current = true;
    }

    if (autoPlayRef.current) {
      scrollVelocityRef.current += 0.3 * delta;
    }
    // Frame-rate-independent damping
    scrollVelocityRef.current *= Math.pow(0.95, delta * 60);

    const velocity = scrollVelocityRef.current;
    const time = state.clock.getElapsedTime();
    const imageAdvance = totalImages > 0 ? visibleCount % totalImages || totalImages : 0;

    planesData.current.forEach((plane, i) => {
      let newZ = plane.z + velocity * delta * 10;
      let wrapsForward = 0;
      let wrapsBackward = 0;

      if (newZ >= depthRange) {
        wrapsForward = Math.floor(newZ / depthRange);
        newZ -= depthRange * wrapsForward;
      } else if (newZ < 0) {
        wrapsBackward = Math.ceil(-newZ / depthRange);
        newZ += depthRange * wrapsBackward;
      }

      if (wrapsForward > 0 && imageAdvance > 0 && totalImages > 0) {
        plane.imageIndex = (plane.imageIndex + wrapsForward * imageAdvance) % totalImages;
      }
      if (wrapsBackward > 0 && imageAdvance > 0 && totalImages > 0) {
        const step = plane.imageIndex - wrapsBackward * imageAdvance;
        plane.imageIndex = ((step % totalImages) + totalImages) % totalImages;
      }

      plane.z = ((newZ % depthRange) + depthRange) % depthRange;
      plane.x = spatialPositions[i]?.x ?? 0;
      plane.y = spatialPositions[i]?.y ?? 0;

      const normalizedPos = plane.z / depthRange;

      // Opacity
      let opacity = 1;
      if (normalizedPos < fadeSettings.fadeIn.start) {
        opacity = 0;
      } else if (normalizedPos <= fadeSettings.fadeIn.end) {
        opacity = (normalizedPos - fadeSettings.fadeIn.start) / (fadeSettings.fadeIn.end - fadeSettings.fadeIn.start);
      } else if (normalizedPos >= fadeSettings.fadeOut.end) {
        opacity = 0;
      } else if (normalizedPos >= fadeSettings.fadeOut.start) {
        opacity = 1 - (normalizedPos - fadeSettings.fadeOut.start) / (fadeSettings.fadeOut.end - fadeSettings.fadeOut.start);
      }
      opacity = Math.max(0, Math.min(1, opacity));

      // Blur
      let blur = 0;
      if (normalizedPos < blurSettings.blurIn.start) {
        blur = blurSettings.maxBlur;
      } else if (normalizedPos <= blurSettings.blurIn.end) {
        blur = blurSettings.maxBlur * (1 - (normalizedPos - blurSettings.blurIn.start) / (blurSettings.blurIn.end - blurSettings.blurIn.start));
      } else if (normalizedPos > blurSettings.blurOut.end) {
        blur = blurSettings.maxBlur;
      } else if (normalizedPos >= blurSettings.blurOut.start) {
        blur = blurSettings.maxBlur * ((normalizedPos - blurSettings.blurOut.start) / (blurSettings.blurOut.end - blurSettings.blurOut.start));
      }
      blur = Math.max(0, Math.min(blurSettings.maxBlur, blur));

      const mat = materials[i];
      const tex = textures[plane.imageIndex];
      if (mat?.uniforms) {
        updateMaterialTexture(mat, tex);
        mat.uniforms.time.value = time;
        mat.uniforms.scrollForce.value = velocity;
        mat.uniforms.opacity.value = opacity;
        mat.uniforms.blurAmount.value = blur;
      }

      const mesh = meshRefs.current[i];
      if (mesh) {
        const worldZ = plane.z - depthRange / 2;
        mesh.position.set(plane.x, plane.y, worldZ);
        const aspect = getTextureAspect(tex);
        if (aspect > 1) {
          mesh.scale.set(2 * aspect, 2, 1);
        } else {
          mesh.scale.set(2, 2 / aspect, 1);
        }
      }
    });
  });

  if (normalizedImages.length === 0) return null;

  return (
    <>
      {Array.from({ length: visibleCount }, (_, i) => {
        const material = materials[i];
        if (!material) return null;
        return (
          <mesh
            key={i}
            ref={(el) => { meshRefs.current[i] = el; }}
            material={material}
            onPointerEnter={() => { material.uniforms.isHovered.value = 1.0; }}
            onPointerLeave={() => { material.uniforms.isHovered.value = 0.0; }}
          >
            <planeGeometry args={[1, 1, 24, 24]} />
          </mesh>
        );
      })}
    </>
  );
}

// ── Fallback (no WebGL or load error) ──────────────────────────────────────────
function FallbackGallery({ images }) {
  const normalized = useMemo(
    () => images.map((img) => (typeof img === 'string' ? { src: img, alt: '' } : img)),
    [images]
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', background: '#1E1B4B', padding: '2rem' }}>
      <p style={{ color: 'rgba(255,255,255,.6)', marginBottom: '1rem' }}>Showing gallery preview:</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(120px,1fr))', gap: '1rem', width: '100%', maxHeight: '360px', overflowY: 'auto' }}>
        {normalized.map((img, i) => (
          <img key={img.src || i} src={img.src} alt={img.alt} loading="lazy" style={{ width: '100%', height: '100px', objectFit: 'cover', borderRadius: '8px' }} />
        ))}
      </div>
    </div>
  );
}

// ── Public export ──────────────────────────────────────────────────────────────
export default function InfiniteGallery({
  images,
  style,
  speed = 1,
  visibleCount = 8,
  fadeSettings = {
    fadeIn:  { start: 0.05, end: 0.25 },
    fadeOut: { start: 0.4,  end: 0.43 },
  },
  blurSettings = {
    blurIn:  { start: 0.0, end: 0.1  },
    blurOut: { start: 0.4, end: 0.43 },
    maxBlur: 8.0,
  },
}) {
  const containerRef = useRef(null);
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        setWebglSupported(false);
      } else {
        // Release the probe context immediately
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    } catch {
      setWebglSupported(false);
    }
  }, []);

  const containerStyle = {
    width: '100%',
    height: '70vh',
    minHeight: '480px',
    position: 'relative',
    overflow: 'hidden',
    background: '#0D1B18',
    ...style,
  };

  const fallback = <FallbackGallery images={images} />;

  if (!webglSupported) {
    return (
      <div ref={containerRef} style={containerStyle}>
        {fallback}
      </div>
    );
  }

  return (
    <div ref={containerRef} style={containerStyle}>
      <GalleryErrorBoundary fallback={fallback}>
        <Canvas
          camera={{ position: [0, 0, 0], fov: 55 }}
          gl={{ antialias: true, alpha: true }}
        >
          <Suspense fallback={null}>
            <GalleryScene
              images={images}
              containerRef={containerRef}
              speed={speed}
              visibleCount={visibleCount}
              fadeSettings={fadeSettings}
              blurSettings={blurSettings}
            />
          </Suspense>
        </Canvas>
      </GalleryErrorBoundary>
    </div>
  );
}
