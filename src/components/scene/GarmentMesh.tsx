import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { Product } from '../../data/catalog';
import {
  GARMENT_CANVAS_ASPECT,
  GARMENT_GRID_COLS,
  GARMENT_GRID_ROWS,
  GARMENT_MASKS,
} from '../../data/garmentMasks';
import { selectIsOverlayOpen, useStore } from '../../store/useStore';

export interface CarouselMotionRef {
  progress: number;
}

interface GarmentMeshProps {
  product: Product;
  index: number;
  totalCount: number;
  motionRef: React.MutableRefObject<CarouselMotionRef>;
  wasDragTimestampRef: React.MutableRefObject<number>;
}

const GARMENT_HEIGHT = 2.86;
const GARMENT_WIDTH = GARMENT_HEIGHT * GARMENT_CANVAS_ASPECT;

function buildSculptedGarmentGeometry(maskStr: string): THREE.BufferGeometry {
  const cols = GARMENT_GRID_COLS;
  const rows = GARMENT_GRID_ROWS;
  const geom = new THREE.PlaneGeometry(GARMENT_WIDTH, GARMENT_HEIGHT, cols, rows);

  const maskAt = (gx: number, gy: number): number => {
    if (gx < 0 || gx >= cols || gy < 0 || gy >= rows) return 0;
    const ch = maskStr[gy * cols + gx];
    return ch ? Number(ch) : 0;
  };

  // Sculpt subtle 3D torso/drape Z-depth across vertices using the interior distance field
  const pos = geom.attributes.position as THREE.BufferAttribute;
  for (let iy = 0; iy <= rows; iy++) {
    for (let ix = 0; ix <= cols; ix++) {
      const vIdx = iy * (cols + 1) + ix;
      const d0 = maskAt(ix - 1, iy - 1);
      const d1 = maskAt(ix, iy - 1);
      const d2 = maskAt(ix - 1, iy);
      const d3 = maskAt(ix, iy);
      const avgDepth = (d0 + d1 + d2 + d3) / 4;
      const u = ix / cols;
      const v = iy / rows;
      const silhouetteBulge = (avgDepth / 9) * 0.13;
      const softWrap = Math.sin(u * Math.PI) * 0.025 * (avgDepth > 0 ? 1 : 0);
      const hemCurve = Math.sin(v * Math.PI) * 0.018 * (avgDepth > 0 ? 1 : 0);
      pos.setZ(vIdx, silhouetteBulge + softWrap + hemCurve);
    }
  }
  pos.needsUpdate = true;

  // Keep only triangles that intersect the garment silhouette (+1-cell margin for smooth edges)
  const srcIndex = geom.getIndex();
  if (srcIndex) {
    const filtered: number[] = [];
    for (let gy = 0; gy < rows; gy++) {
      for (let gx = 0; gx < cols; gx++) {
        let active = false;
        for (let oy = -1; oy <= 1 && !active; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            if (maskAt(gx + ox, gy + oy) > 0) {
              active = true;
              break;
            }
          }
        }
        if (!active) continue;

        const a = gy * (cols + 1) + gx;
        const b = a + 1;
        const c = (gy + 1) * (cols + 1) + gx;
        const d = c + 1;
        filtered.push(a, c, b, b, c, d);
      }
    }
    geom.setIndex(filtered);
  }

  geom.computeVertexNormals();
  return geom;
}

function wrappedSlotDelta(index: number, progress: number, total: number): number {
  const half = total / 2;
  return ((((index - progress) % total) + total + half) % total) - half;
}

export const GarmentMesh: React.FC<GarmentMeshProps> = ({
  product,
  index,
  totalCount,
  motionRef,
  wasDragTimestampRef,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);
  const [hovered, setHovered] = useState(false);

  const gl = useThree((s) => s.gl);
  const isOverlayOpen = useStore(selectIsOverlayOpen);
  const setActiveIndex = useStore((s) => s.setActiveIndex);
  const openQuickView = useStore((s) => s.openQuickView);

  const texture = useTexture(product.image);
  useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.needsUpdate = true;
  }, [texture]);

  const geometry = useMemo(() => {
    const maskStr = GARMENT_MASKS[product.id] ?? '';
    return buildSculptedGarmentGeometry(maskStr);
  }, [product.id]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useEffect(() => {
    if (isOverlayOpen && hovered) {
      setHovered(false);
      gl.domElement.style.cursor = '';
    }
  }, [isOverlayOpen, hovered, gl]);

  useEffect(() => {
    return () => {
      if (gl.domElement.style.cursor === 'pointer') {
        gl.domElement.style.cursor = '';
      }
    };
  }, [gl]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    const mat = materialRef.current;
    if (!group || !mat) return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const offset = wrappedSlotDelta(index, motionRef.current.progress, totalCount);
    const absOffset = Math.abs(offset);

    // Smooth curved 3D arc coordinates: active center at z=0 & scale=1.15,
    // neighbors curve backward in depth (z = -1.2, -2.5) and scale down gently
    const theta = offset * 0.54;
    const x = Math.sin(theta) * 5.25;
    const z = -1.15 * absOffset - 0.05 * absOffset * absOffset;

    const centerFocus = Math.max(0, 1 - absOffset);
    const easedCenter = centerFocus * centerFocus * (3 - 2 * centerFocus);

    // Gentle procedural cloth-like floating (sine-wave Y bobbing + micro-rotation)
    const bobPhase = t * 1.38 + index * 0.9;
    const bobY = Math.sin(bobPhase) * (0.014 + 0.036 * easedCenter);
    const hoverLiftY = hovered && !isOverlayOpen ? 0.05 : 0;
    const y = 0.04 + easedCenter * 0.06 + bobY + hoverLiftY;

    group.position.set(x, y, z);

    // Full scale (1.15) at center, smoothly scaling down along the curved arc
    const arcScale = Math.max(0.56, 1.15 - 0.355 * absOffset + 0.065 * absOffset * absOffset);
    const breathScale = 1 + Math.sin(bobPhase) * 0.008 * easedCenter;
    const hoverScale = hovered && !isOverlayOpen ? 1.028 : 1.0;
    group.scale.setScalar(arcScale * breathScale * hoverScale);

    // Neighbors angle gently inward; hovered garment receives crisp pointer-reactive 3D tilt
    const inwardYaw = -offset * 0.24;
    const microSwayY = Math.sin(t * 0.85 + index) * 0.028 * easedCenter;
    const microRollZ = Math.sin(t * 0.65 + index * 0.5) * 0.014 * easedCenter;

    const hoverTiltFactor = isOverlayOpen ? 0 : hovered ? 1.0 : 0.22 * easedCenter;
    const targetRotX = -state.pointer.y * 0.2 * hoverTiltFactor;
    const targetRotY = inwardYaw + microSwayY + state.pointer.x * 0.32 * hoverTiltFactor;
    const targetRotZ = microRollZ - state.pointer.x * 0.03 * hoverTiltFactor;

    group.rotation.x = THREE.MathUtils.damp(group.rotation.x, targetRotX, 8, dt);
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetRotY, 8, dt);
    group.rotation.z = THREE.MathUtils.damp(group.rotation.z, targetRotZ, 8, dt);

    // Crisp opaque garments on front arc, fading smoothly beyond ±2.15
    const targetOpacity =
      absOffset <= 2.15
        ? 1.0
        : Math.max(0.0, 1.0 - (absOffset - 2.15) * 2.5);
    mat.opacity = THREE.MathUtils.damp(mat.opacity, targetOpacity, 12, dt);

    const hazeFactor = Math.min(0.24, Math.max(0, absOffset - 0.35) * 0.11);
    const shade = 1.0 - hazeFactor * 0.12;
    mat.color.setRGB(shade, shade, shade);

    group.visible = absOffset < 2.6;
  });

  return (
    <group ref={groupRef}>
      <mesh
        geometry={geometry}
        onPointerOver={(e) => {
          if (isOverlayOpen) return;
          e.stopPropagation();
          setHovered(true);
          gl.domElement.style.cursor = 'pointer';
        }}
        onPointerMove={(e) => {
          if (isOverlayOpen) return;
          e.stopPropagation();
          if (!hovered) setHovered(true);
          if (gl.domElement.style.cursor !== 'pointer') {
            gl.domElement.style.cursor = 'pointer';
          }
        }}
        onPointerOut={() => {
          setHovered(false);
          gl.domElement.style.cursor = '';
        }}
        onClick={(e) => {
          if (isOverlayOpen) return;
          e.stopPropagation();
          if (performance.now() - wasDragTimestampRef.current < 180) return;

          const currentOffset = wrappedSlotDelta(index, motionRef.current.progress, totalCount);
          if (Math.abs(currentOffset) < 0.35) {
            openQuickView(product);
          } else {
            setActiveIndex(index);
          }
        }}
      >
        <meshStandardMaterial
          ref={materialRef}
          map={texture}
          transparent
          alphaTest={0.03}
          depthWrite
          side={THREE.DoubleSide}
          roughness={0.92}
          metalness={0.02}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
};
