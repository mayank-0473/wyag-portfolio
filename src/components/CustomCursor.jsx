import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function CustomCursor() {
  const cursorRef = useRef(null);
  const dotRef = useRef(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const dot = dotRef.current;
    if (!cursor || window.matchMedia('(hover: none)').matches) return;

    document.body.classList.add('has-custom-cursor');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const xTo = gsap.quickTo(cursor, 'x', { duration: reducedMotion ? 0 : 0.24, ease: 'power3.out' });
    const yTo = gsap.quickTo(cursor, 'y', { duration: reducedMotion ? 0 : 0.24, ease: 'power3.out' });
    const dotXTo = gsap.quickTo(dot, 'x', { duration: reducedMotion ? 0 : 0.035, ease: 'power2.out' });
    const dotYTo = gsap.quickTo(dot, 'y', { duration: reducedMotion ? 0 : 0.035, ease: 'power2.out' });
    let lastPosition = null;

    const onMove = (e) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const speed = lastPosition
        ? Math.min(1, Math.hypot(e.clientX - lastPosition.x, e.clientY - lastPosition.y) / 48)
        : 0;
      lastPosition = { x: e.clientX, y: e.clientY };
      xTo(e.clientX);
      yTo(e.clientY);
      dotXTo(e.clientX);
      dotYTo(e.clientY);
      cursor.classList.add('is-visible');
      dot.classList.add('is-visible');
      if (!reducedMotion) gsap.to(cursor, { scale: 1 + speed * 0.12, duration: 0.18, overwrite: 'auto', ease: 'power2.out' });
    };

    const onOver = (e) => {
      if (e.target.closest('a, button, input, .task-card, .stat-card, .layer-card')) {
        cursor.classList.add('is-hovering');
      } else {
        cursor.classList.remove('is-hovering');
      }
    };
    const onDown = () => {
      if (!reducedMotion) {
        gsap.fromTo(cursor, { scale: 1 }, { scale: 0.72, duration: 0.12, yoyo: true, repeat: 1, ease: 'power2.out' });
      }
    };
    const onLeave = () => {
      cursor.classList.remove('is-visible', 'is-hovering');
      dot.classList.remove('is-visible');
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerover', onOver);
    window.addEventListener('mousedown', onDown);
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerover', onOver);
      window.removeEventListener('mousedown', onDown);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.body.classList.remove('has-custom-cursor');
      gsap.killTweensOf([cursor, dot]);
    };
  }, []);

  return (
    <>
      <div ref={cursorRef} className="custom-cursor" aria-hidden="true" />
      <span ref={dotRef} className="custom-cursor-dot" aria-hidden="true" />
    </>
  );
}
