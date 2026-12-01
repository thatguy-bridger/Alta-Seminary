import React from 'react';
import { createPortal } from 'react-dom';

// The full-screen "enlarged photo" view. It is drawn straight into <body>:
// carousels (and anything else that moves with a CSS transform) would otherwise
// trap a position:fixed element inside themselves and crop it to the slide.
export function ImageOverlay({ onClose, label, children }) {
  const closeRef = React.useRef(null);
  const onCloseRef = React.useRef(onClose);
  onCloseRef.current = onClose;

  React.useEffect(() => {
    const opener = document.activeElement;
    closeRef.current?.focus({ preventScroll: true });
    const onKeyDown = (e) => { if (e.key === 'Escape') onCloseRef.current(); };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      opener?.focus?.({ preventScroll: true });
    };
  }, []);

  // React still passes events from here up to the block that opened it, so they
  // stop here -- or a click would reopen the photo and a swipe would turn the slide.
  const stop = (e) => e.stopPropagation();

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label || 'Enlarged photo'}
      onClick={(e) => { e.stopPropagation(); onClose(); }}
      onTouchStart={stop}
      onTouchEnd={stop}
      onPointerDown={stop}
      style={{ position: 'fixed', inset: 0, background: 'rgba(20,20,22,0.9)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 1000, cursor: 'zoom-out', padding: 'var(--space-6)' }}
    >
      <button
        ref={closeRef}
        type="button"
        aria-label="Close"
        style={{ position: 'absolute', top: 'var(--space-4)', right: 'var(--space-4)', width: 40, height: 40, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.4)', background: 'rgba(20,20,22,0.6)', color: '#fff', fontSize: 24, lineHeight: 1, cursor: 'pointer' }}
      >
        ×
      </button>
      {children}
    </div>,
    document.body,
  );
}
