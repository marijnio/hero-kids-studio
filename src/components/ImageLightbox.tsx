'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Pencil, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';

export interface ImageLightboxProps {
  src: string;
  alt: string;
  title?: string;
  subtitle?: string;
  editHref?: string;
  onClose: () => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.5;

function clampZoom(value: number) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(value * 100) / 100));
}

export function ImageLightbox({
  src,
  alt,
  title,
  subtitle,
  editHref,
  onClose,
}: ImageLightboxProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    panX: number;
    panY: number;
    moved: boolean;
  } | null>(null);

  const resetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const zoomIn = useCallback(() => {
    setZoom((z) => clampZoom(z + ZOOM_STEP));
  }, []);

  const zoomOut = useCallback(() => {
    setZoom((z) => {
      const next = clampZoom(z - ZOOM_STEP);
      if (next <= 1) setPan({ x: 0, y: 0 });
      return next;
    });
  }, []);

  const toggleZoom = useCallback(() => {
    setZoom((z) => {
      if (z > 1) {
        setPan({ x: 0, y: 0 });
        return 1;
      }
      return 2;
    });
  }, []);

  // Lock body scroll while open
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        zoomIn();
      } else if (e.key === '-') {
        e.preventDefault();
        zoomOut();
      } else if (e.key === '0') {
        e.preventDefault();
        resetView();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, zoomIn, zoomOut, resetView]);

  // Wheel zoom with passive: false so page does not scroll behind the modal
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.25 : -0.25;
      setZoom((z) => {
        const next = clampZoom(z + delta);
        if (next <= 1) setPan({ x: 0, y: 0 });
        return next;
      });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLImageElement>) => {
    if (zoom <= 1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      panX: pan.x,
      panY: pan.y,
      moved: false,
    };
    setDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLImageElement>) => {
    const start = dragStartRef.current;
    if (!start) return;
    const dx = e.clientX - start.pointerX;
    const dy = e.clientY - start.pointerY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      start.moved = true;
    }
    setPan({ x: start.panX + dx, y: start.panY + dy });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLImageElement>) => {
    const start = dragStartRef.current;
    dragStartRef.current = null;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (start && !start.moved) {
      // Short click without dragging: toggle zoom
      toggleZoom();
    }
  };

  const handleImageClick = (e: React.MouseEvent<HTMLImageElement>) => {
    e.stopPropagation();
    // When zoomed out, pointer handlers skip capture so handle click here
    if (zoom <= 1) {
      toggleZoom();
    }
  };

  const zoomPercent = Math.round(zoom * 100);

  return (
    <div
      className="no-print fixed inset-0 z-[80] flex items-center justify-center bg-ink/80 backdrop-blur-xs p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title ? `Afbeelding: ${title}` : `Afbeelding: ${alt}`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[92vh] rounded-2xl border border-sand-strong/40 bg-cream shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-sand bg-linen/75 shrink-0">
          <div className="min-w-0">
            {subtitle && (
              <div className="text-[10px] font-bold uppercase tracking-widest text-amber-brand leading-none mb-0.5">
                {subtitle}
              </div>
            )}
            <h2 className="font-display text-lg font-semibold text-ink truncate leading-tight">
              {title || alt}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Zoom Controls */}
            <div className="inline-flex items-center rounded-xl border border-sand bg-cream p-0.5">
              <button
                type="button"
                onClick={zoomOut}
                disabled={zoom <= MIN_ZOOM}
                className="rounded-lg p-1.5 text-ink hover:bg-linen disabled:opacity-40 disabled:hover:bg-transparent transition-colors"
                aria-label="Uitzoomen"
                title="Uitzoomen (-)"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="w-12 text-center text-xs font-mono font-semibold text-ink tabular-nums">
                {zoomPercent}%
              </span>
              <button
                type="button"
                onClick={zoomIn}
                disabled={zoom >= MAX_ZOOM}
                className="rounded-lg p-1.5 text-ink hover:bg-linen disabled:opacity-40 disabled:hover:bg-transparent transition-colors"
                aria-label="Inzoomen"
                title="Inzoomen (+)"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={resetView}
                disabled={zoom === 1 && pan.x === 0 && pan.y === 0}
                className="rounded-lg p-1.5 text-ink hover:bg-linen disabled:opacity-40 disabled:hover:bg-transparent transition-colors border-l border-sand ml-0.5"
                aria-label="Herstel zoom"
                title="Herstel weergave (0)"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 text-ink-muted hover:bg-sand/50 hover:text-ink transition-colors"
              aria-label="Sluit venster"
              title="Sluiten (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Image Stage */}
        <div
          ref={stageRef}
          className="relative flex-1 min-h-[320px] max-h-[calc(92vh-120px)] bg-white overflow-hidden flex items-center justify-center select-none touch-none"
          onClick={() => {
            if (zoom > 1) resetView();
          }}
        >
          <img
            src={src}
            alt={alt}
            draggable={false}
            onClick={handleImageClick}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
              transition: dragging ? 'none' : 'transform 150ms ease-out',
            }}
            className={`max-h-[calc(92vh-140px)] max-w-[calc(100%-2rem)] object-contain will-change-transform ${
              zoom > 1
                ? dragging
                  ? 'cursor-grabbing'
                  : 'cursor-grab'
                : 'cursor-zoom-in'
            }`}
          />
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-t border-sand bg-parchment/80 shrink-0 text-xs">
          <span className="text-ink-muted">
            {zoom > 1
              ? 'Sleep om te verplaatsen · Scroll of klik om uit te zoomen · Esc om te sluiten'
              : 'Klik of scroll om in te zoomen · Esc om te sluiten'}
          </span>

          <div className="flex items-center gap-2">
            <a
              href={src}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-sand bg-cream px-2.5 py-1.5 font-medium text-ink hover:bg-linen transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Origineel openen
            </a>
            {editHref && (
              <Link
                href={editHref}
                onClick={onClose}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-brand px-3 py-1.5 font-semibold text-white hover:bg-amber-deep transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />
                Bewerken
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
