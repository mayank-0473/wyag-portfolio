import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function SplitText({
  text,
  className = '',
  delay = 0,
  stagger = 0.03,
  as: Tag = 'div',
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const words = containerRef.current?.querySelectorAll('.split-word');
      if (!words?.length) return;
      gsap.fromTo(
        words,
        { y: 28, opacity: 0, rotateX: -20 },
        {
          y: 0,
          opacity: 1,
          rotateX: 0,
          duration: 0.75,
          stagger,
          delay,
          ease: 'power3.out',
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [text, delay, stagger]);

  const words = text.split(' ');

  return (
    <Tag ref={containerRef} className={className} style={{ perspective: '600px' }}>
      {words.map((word, idx) => (
        <span
          key={idx}
          className="split-word"
          style={{ display: 'inline-block', marginRight: '0.28em', willChange: 'transform, opacity' }}
        >
          {word}
        </span>
      ))}
    </Tag>
  );
}
