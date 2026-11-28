import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function CustomCursor() {
  const cursorRef = useRef(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor || window.matchMedia('(hover: none)').matches) return;

    const xTo = gsap.quickTo(cursor, 'x', { duration: 0.28, ease: 'power3.out' });
    const yTo = gsap.quickTo(cursor, 'y', { duration: 0.28, ease: 'power3.out' });

    const onMove = (e) => {
      xTo(e.clientX);
      yTo(e.clientY);
    };

    const onOver = (e) => {
      if (e.target.closest('a, button, input, .task-card, .stat-card')) {
        cursor.classList.add('big');
      } else {
        cursor.classList.remove('big');
      }
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseover', onOver);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseover', onOver);
    };
  }, []);

  return <div ref={cursorRef} className="custom-cursor" aria-hidden="true" />;
}
