import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Image as ImageIcon } from 'lucide-react';
import './AdminImageSlider.css';

/**
 * Reusable swipeable image slider for Admin Gallery & Product Preview pages.
 * Supports desktop mouse drag, mobile/tablet touch swipe, arrow controls,
 * keyboard left/right navigation, and thumbnail selection.
 */
export default function AdminImageSlider({
  images = [],
  alt = 'Product image',
  onIndexChange,
  initialIndex = 0,
}) {
  const safeImages = (Array.isArray(images) ? images : []).filter(Boolean);
  const [activeIndex, setActiveIndex] = useState(
    Math.min(initialIndex, Math.max(0, safeImages.length - 1))
  );
  const dragStartX = useRef(null);

  useEffect(() => {
    if (activeIndex >= safeImages.length && safeImages.length > 0) {
      setActiveIndex(safeImages.length - 1);
    }
  }, [safeImages.length, activeIndex]);

  const goTo = (next) => {
    if (safeImages.length === 0) return;
    const bounded = (next + safeImages.length) % safeImages.length;
    setActiveIndex(bounded);
    onIndexChange?.(bounded);
  };

  const handlePointerDown = (e) => {
    dragStartX.current = e.clientX ?? e.touches?.[0]?.clientX ?? null;
  };

  const handlePointerUp = (e) => {
    if (dragStartX.current === null) return;
    const endX = e.clientX ?? e.changedTouches?.[0]?.clientX ?? dragStartX.current;
    const delta = endX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(delta) > 45) {
      if (delta < 0) goTo(activeIndex + 1);
      else goTo(activeIndex - 1);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(activeIndex - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(activeIndex + 1);
    }
  };

  if (safeImages.length === 0) {
    return (
      <div className="adm-slider adm-slider--empty">
        <ImageIcon size={36} strokeWidth={1.4} aria-hidden="true" />
        <span>No images uploaded yet</span>
      </div>
    );
  }

  return (
    <div
      className="adm-slider"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label="Product image viewer"
    >
      <div
        className="adm-slider__stage"
        onMouseDown={handlePointerDown}
        onMouseUp={handlePointerUp}
        onMouseLeave={() => {
          dragStartX.current = null;
        }}
        onTouchStart={handlePointerDown}
        onTouchEnd={handlePointerUp}
      >
        <img
          key={safeImages[activeIndex]}
          src={safeImages[activeIndex]}
          alt={`${alt} — ${activeIndex + 1} of ${safeImages.length}`}
          className="adm-slider__img"
          draggable={false}
        />

        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              className="adm-slider__nav adm-slider__nav--prev"
              onClick={() => goTo(activeIndex - 1)}
              aria-label="Previous image"
            >
              <ChevronLeft size={19} strokeWidth={1.85} />
            </button>
            <button
              type="button"
              className="adm-slider__nav adm-slider__nav--next"
              onClick={() => goTo(activeIndex + 1)}
              aria-label="Next image"
            >
              <ChevronRight size={19} strokeWidth={1.85} />
            </button>
          </>
        )}

        <span className="adm-slider__counter tabular-nums" aria-live="polite">
          {activeIndex + 1} / {safeImages.length}
        </span>

        {activeIndex === 0 && (
          <span className="adm-slider__main-tag">Main Image</span>
        )}
      </div>

      {safeImages.length > 1 && (
        <div className="adm-slider__thumbs" role="tablist" aria-label="Product thumbnails">
          {safeImages.map((src, idx) => (
            <button
              key={`${idx}-${src.slice(0, 24)}`}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              className={`adm-slider__thumb ${idx === activeIndex ? 'is-active' : ''}`}
              onClick={() => goTo(idx)}
              aria-label={`View image ${idx + 1}`}
            >
              <img src={src} alt="" draggable={false} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
