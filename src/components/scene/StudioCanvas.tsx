import React, { Suspense, useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { Canvas, useThree } from '@react-three/fiber';
import { ContactShadows, useTexture } from '@react-three/drei';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CATALOG } from '../../data/catalog';
import { selectIsOverlayOpen, useStore } from '../../store/useStore';
import {
  GarmentCarousel3D,
  normalizeIndex,
} from './GarmentCarousel3D';
import { CarouselMotionRef } from './GarmentMesh';

CATALOG.forEach((item) => {
  useTexture.preload(item.image);
});

interface StudioCanvasProps {
  onProgressShift?: (progress: number) => void;
}

const ResponsiveCameraRig: React.FC = () => {
  const { camera, size } = useThree();
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const isNarrow = size.width < 640;
    const isTablet = size.width >= 640 && size.width < 1024;
    cam.position.set(0, 0.14, isNarrow ? 11.2 : isTablet ? 9.8 : 8.75);
    cam.lookAt(0, -0.04, 0);
    cam.updateProjectionMatrix();
  }, [camera, size.width]);

  return null;
};

export const StudioCanvas: React.FC<StudioCanvasProps> = ({ onProgressShift }) => {
  const activeIndex = useStore((s) => s.activeIndex);
  const setActiveIndex = useStore((s) => s.setActiveIndex);
  const nextItem = useStore((s) => s.nextItem);
  const prevItem = useStore((s) => s.prevItem);
  const cursorMode = useStore((s) => s.cursorMode);
  const setCursorMode = useStore((s) => s.setCursorMode);
  const setStageHovered = useStore((s) => s.setStageHovered);
  const isOverlayOpen = useStore(selectIsOverlayOpen);
  const isCustomCursorActive =
    !isOverlayOpen && (cursorMode === 'drag' || cursorMode === 'view');

  const stageRef = useRef<HTMLDivElement>(null);
  const motionRef = useRef<CarouselMotionRef>({ progress: activeIndex });
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const isDraggingRef = useRef(false);
  const wasDragTimestampRef = useRef(0);

  const dragStateRef = useRef({
    startX: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
    startProgress: 0,
    moved: false,
  });

  const totalCount = CATALOG.length;

  useEffect(() => {
    return () => {
      tweenRef.current?.kill();
    };
  }, []);

  const handlePointerEnterStage = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isOverlayOpen || e.pointerType === 'touch') return;
    if ((e.target as HTMLElement).closest('button')) return;
    setStageHovered(true);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isOverlayOpen) return;
    if ((e.target as HTMLElement).closest('button')) return;

    tweenRef.current?.kill();
    isDraggingRef.current = true;
    dragStateRef.current = {
      startX: e.clientX,
      lastX: e.clientX,
      lastTime: performance.now(),
      velocity: 0,
      startProgress: motionRef.current.progress,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isOverlayOpen) return;
    if (!isDraggingRef.current) {
      if (e.pointerType !== 'touch' && !(e.target as HTMLElement).closest('button')) {
        if (!useStore.getState().isStageHovered) {
          setStageHovered(true);
        }
      }
      return;
    }
    const ds = dragStateRef.current;

    const dxTotal = e.clientX - ds.startX;
    if (!ds.moved && Math.abs(dxTotal) > 6) {
      ds.moved = true;
      if (e.pointerType !== 'touch') setCursorMode('drag');
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }
    }
    if (!ds.moved) return;

    const now = performance.now();
    const dt = Math.max(8, now - ds.lastTime);
    const dxStep = e.clientX - ds.lastX;
    const stageWidth = stageRef.current?.clientWidth || 1000;
    const sensitivity = 1 / Math.max(135, Math.min(265, stageWidth * 0.28));

    ds.velocity = (dxStep * sensitivity) / dt;
    ds.lastX = e.clientX;
    ds.lastTime = now;

    const nextProgress = ds.startProgress - dxTotal * sensitivity;
    motionRef.current.progress = nextProgress;
    onProgressShift?.(nextProgress);

    const liveNearest = normalizeIndex(Math.round(nextProgress), totalCount);
    if (liveNearest !== activeIndex) {
      setActiveIndex(liveNearest);
    }
  };

  const finishDrag = (e?: React.PointerEvent<HTMLDivElement>, leftStage = false) => {
    const stageRect = stageRef.current?.getBoundingClientRect();
    const pointerOutsideStage =
      leftStage ||
      Boolean(
        e &&
          stageRect &&
          (e.clientX < stageRect.left ||
            e.clientX > stageRect.right ||
            e.clientY < stageRect.top ||
            e.clientY > stageRect.bottom)
      );

    if (pointerOutsideStage) {
      setStageHovered(false);
    }
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    const ds = dragStateRef.current;
    if (e && e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }
    }

    if (ds.moved) {
      wasDragTimestampRef.current = performance.now();
      const momentumOffset = Math.max(-1.4, Math.min(1.4, ds.velocity * 190));
      const snappedProgress = Math.round(motionRef.current.progress - momentumOffset);
      const nextIndex = normalizeIndex(snappedProgress, totalCount);

      setActiveIndex(nextIndex);
      tweenRef.current?.kill();
      tweenRef.current = gsap.to(motionRef.current, {
        progress: snappedProgress,
        duration: 0.75,
        ease: 'power3.out',
        overwrite: 'auto',
        onUpdate: () => {
          onProgressShift?.(motionRef.current.progress);
        },
      });
    }
  };

  return (
    <div
      ref={stageRef}
      onPointerEnter={handlePointerEnterStage}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => finishDrag(e, false)}
      onPointerCancel={(e) => finishDrag(e, true)}
      onPointerLeave={(e) => finishDrag(e, true)}
      data-testid="garment-carousel-stage"
      className={`relative z-10 w-full flex-1 min-h-[300px] sm:min-h-[420px] select-none touch-none ${
        isCustomCursorActive ? 'md:cursor-none' : ''
      }`}
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ fov: 34, near: 0.1, far: 40, position: [0, 0.14, 8.75] }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.NoToneMapping,
        }}
        className="!w-full !h-full"
      >
        <ResponsiveCameraRig />

        {/* Soft wrap studio lighting so garment fabric textures stay true to studio color */}
        <ambientLight intensity={2.25} color="#ffffff" />
        <directionalLight position={[-3.5, 4.5, 5.5]} intensity={0.85} color="#fffcf8" />
        <directionalLight position={[4.0, 2.5, 3.0]} intensity={0.38} color="#f5f7fb" />

        <Suspense fallback={null}>
          <GarmentCarousel3D
            motionRef={motionRef}
            tweenRef={tweenRef}
            isDraggingRef={isDraggingRef}
            wasDragTimestampRef={wasDragTimestampRef}
            onProgressShift={onProgressShift}
          />

          <ContactShadows
            position={[0, -1.54, -0.8]}
            opacity={0.44}
            scale={15}
            blur={2.15}
            far={4.6}
            resolution={512}
            color="#111111"
            frames={Infinity}
          />
        </Suspense>
      </Canvas>

      {/* Side step navigation buttons */}
      <button
        type="button"
        onClick={prevItem}
        onMouseEnter={() => setStageHovered(false)}
        onMouseLeave={() => setStageHovered(true)}
        aria-label="Previous piece"
        className="hidden sm:flex absolute left-4 lg:left-10 top-1/2 -translate-y-1/2 z-20 h-10 w-10 items-center justify-center rounded-full border border-neutral-200/80 bg-white/80 text-neutral-700 backdrop-blur-sm transition-all hover:border-neutral-950 hover:text-neutral-950 hover:scale-105 cursor-pointer"
      >
        <ChevronLeft className="h-4 w-4 stroke-[1.75]" />
      </button>

      <button
        type="button"
        onClick={nextItem}
        onMouseEnter={() => setStageHovered(false)}
        onMouseLeave={() => setStageHovered(true)}
        aria-label="Next piece"
        className="hidden sm:flex absolute right-4 lg:right-10 top-1/2 -translate-y-1/2 z-20 h-10 w-10 items-center justify-center rounded-full border border-neutral-200/80 bg-white/80 text-neutral-700 backdrop-blur-sm transition-all hover:border-neutral-950 hover:text-neutral-950 hover:scale-105 cursor-pointer"
      >
        <ChevronRight className="h-4 w-4 stroke-[1.75]" />
      </button>
    </div>
  );
};
